import { getSegmentBudget } from './context-budget.mjs';
/**
 * Palimpsest 多源聊天记录导入与超长对话智能分段引擎（零外部依赖）
 *
 * 支持来源：
 * 1. DeepSeek 网页版官方导出 .zip 压缩包（conversations.json 树形 mapping + fragments）
 * 2. ChatGPT 官方导出 .zip / conversations.json
 * 3. DeepSeek Harness 本机已有历史会话（ctx.sessionQuery / ctx.sessionPersistence）
 * 4. 通用 JSON / Markdown / 纯文本聊天记录
 *
 * 处理管线：
 * - L0 清洗与时间锚定：剥离 THINK/搜索冗余噪声，按真实时间排序，打上 [YYYY-MM-DD HH:mm]
 * - L1 智能分段：按时间断层（>4h）与完整问答轮次切分超长对话，段间保留 2 轮重叠上下文
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

const MAX_ZIP_ENTRY_BYTES = 80 * 1024 * 1024; // 单文件解压上限 80MB
const TIME_GAP_MS = 4 * 60 * 60 * 1000; // 4 小时视作自然时间断层

function parseZip64Extra(extraBuf, needUncomp, needComp, needOffset) {
  let pos = 0;
  const out = {};
  while (pos + 4 <= extraBuf.length) {
    const headerId = extraBuf.readUInt16LE(pos);
    const dataSize = extraBuf.readUInt16LE(pos + 2);
    pos += 4;
    if (pos + dataSize > extraBuf.length) break;
    if (headerId === 0x0001) {
      let p = pos;
      if (needUncomp && p + 8 <= pos + dataSize) {
        out.uncompSize = Number(extraBuf.readBigUInt64LE(p));
        p += 8;
      }
      if (needComp && p + 8 <= pos + dataSize) {
        out.compSize = Number(extraBuf.readBigUInt64LE(p));
        p += 8;
      }
      if (needOffset && p + 8 <= pos + dataSize) {
        out.localHeaderOffset = Number(extraBuf.readBigUInt64LE(p));
        p += 8;
      }
      break;
    }
    pos += dataSize;
  }
  return out;
}

/**
 * 基于磁盘随机读取的零依赖 ZIP 阅读器（支持标准 ZIP 与 ZIP64）
 * 仅读取末尾中央目录，按需解压单个条目，170MB+ 官方导出包可毫秒级建索引且不爆内存
 */
export class ZipArchiveReader {
  constructor(filePath) {
    this.filePath = filePath;
    this.fd = fs.openSync(filePath, 'r');
    this.fileSize = fs.fstatSync(this.fd).size;
    this.entries = new Map();
    this._indexCentralDirectory();
  }

  _readAt(offset, length) {
    const len = Math.max(0, Math.min(length, this.fileSize - offset));
    const buf = Buffer.allocUnsafe(len);
    let total = 0;
    while (total < len) {
      const n = fs.readSync(this.fd, buf, total, len - total, offset + total);
      if (n <= 0) break;
      total += n;
    }
    return total === len ? buf : buf.subarray(0, total);
  }

  _indexCentralDirectory() {
    if (this.fileSize < 22) throw new Error('无效的压缩包文件');
    const tailLen = Math.min(this.fileSize, 65557);
    const tailOffset = this.fileSize - tailLen;
    const tail = this._readAt(tailOffset, tailLen);

    let eocdRel = -1;
    for (let i = tail.length - 22; i >= 0; i -= 1) {
      if (tail.readUInt32LE(i) === 0x06054b50) {
        eocdRel = i;
        break;
      }
    }
    if (eocdRel === -1) throw new Error('未能识别 ZIP 压缩包目录结构');

    let entryCount = tail.readUInt16LE(eocdRel + 10);
    let cdSize = tail.readUInt32LE(eocdRel + 12);
    let cdOffset = tail.readUInt32LE(eocdRel + 16);

    // 兼容 ZIP64 EOCD
    if (entryCount === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) {
      const locOffset = tailOffset + eocdRel - 20;
      if (locOffset >= 0) {
        const loc = this._readAt(locOffset, 20);
        if (loc.length === 20 && loc.readUInt32LE(0) === 0x07064b50) {
          const z64Offset = Number(loc.readBigUInt64LE(8));
          const z64 = this._readAt(z64Offset, 56);
          if (z64.length >= 56 && z64.readUInt32LE(0) === 0x06064b50) {
            entryCount = Number(z64.readBigUInt64LE(32));
            cdSize = Number(z64.readBigUInt64LE(40));
            cdOffset = Number(z64.readBigUInt64LE(48));
          }
        }
      }
    }

    const cdBuf = this._readAt(cdOffset, cdSize);
    let cursor = 0;
    for (let i = 0; i < entryCount; i += 1) {
      if (cursor + 46 > cdBuf.length || cdBuf.readUInt32LE(cursor) !== 0x02014b50) break;
      const method = cdBuf.readUInt16LE(cursor + 10);
      let compSize = cdBuf.readUInt32LE(cursor + 20);
      let uncompSize = cdBuf.readUInt32LE(cursor + 24);
      const nameLen = cdBuf.readUInt16LE(cursor + 28);
      const extraLen = cdBuf.readUInt16LE(cursor + 30);
      const commentLen = cdBuf.readUInt16LE(cursor + 32);
      let localHeaderOffset = cdBuf.readUInt32LE(cursor + 42);

      const name = cdBuf.toString('utf8', cursor + 46, cursor + 46 + nameLen);
      if (extraLen > 0 && (uncompSize === 0xffffffff || compSize === 0xffffffff || localHeaderOffset === 0xffffffff)) {
        const extra = cdBuf.subarray(cursor + 46 + nameLen, cursor + 46 + nameLen + extraLen);
        const z64 = parseZip64Extra(extra, uncompSize === 0xffffffff, compSize === 0xffffffff, localHeaderOffset === 0xffffffff);
        if (z64.uncompSize !== undefined) uncompSize = z64.uncompSize;
        if (z64.compSize !== undefined) compSize = z64.compSize;
        if (z64.localHeaderOffset !== undefined) localHeaderOffset = z64.localHeaderOffset;
      }
      cursor += 46 + nameLen + extraLen + commentLen;
      if (name.endsWith('/')) continue;
      this.entries.set(name, { name, method, compSize, uncompSize, localHeaderOffset });
    }
  }

  has(name) {
    return this.entries.has(name);
  }

  listNames() {
    return [...this.entries.keys()];
  }

  readEntry(name, { maxBytes = MAX_ZIP_ENTRY_BYTES } = {}) {
    const meta = this.entries.get(name);
    if (!meta) return null;
    if (meta.uncompSize > maxBytes) {
      throw new Error(`压缩包条目 ${name} 超过大小上限 (${Math.round(maxBytes / 1024 / 1024)}MB)`);
    }
    const lh = this._readAt(meta.localHeaderOffset, 30);
    if (lh.length < 30 || lh.readUInt32LE(0) !== 0x04034b50) return null;
    const lhNameLen = lh.readUInt16LE(26);
    const lhExtraLen = lh.readUInt16LE(28);
    const dataStart = meta.localHeaderOffset + 30 + lhNameLen + lhExtraLen;
    const compressed = this._readAt(dataStart, meta.compSize);
    if (meta.method === 0) return compressed;
    if (meta.method === 8) {
      return zlib.inflateRawSync(compressed, { maxOutputLength: maxBytes });
    }
    throw new Error(`不支持的 ZIP 压缩算法: ${meta.method}`);
  }

  close() {
    if (this.fd !== null) {
      try {
        fs.closeSync(this.fd);
      } catch {
        // ignore
      }
      this.fd = null;
    }
  }
}

/**
 * 纯 Node 零依赖内存 ZIP 解压器（支持 Store=0 与 Deflate=8）
 */
export function extractZipEntries(buf, { filter = null } = {}) {
  const buffer = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
  if (buffer.length < 22) throw new Error('无效的压缩包文件');

  // 查找 End of Central Directory (0x06054b50)
  const searchStart = Math.max(0, buffer.length - 65557);
  let eocdOffset = -1;
  for (let i = buffer.length - 22; i >= searchStart; i -= 1) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) throw new Error('未能识别 ZIP 压缩包目录结构');

  const entryCount = buffer.readUInt16LE(eocdOffset + 10);
  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
  const entries = new Map();

  let cursor = cdOffset;
  for (let i = 0; i < entryCount; i += 1) {
    if (cursor + 46 > buffer.length || buffer.readUInt32LE(cursor) !== 0x02014b50) break;
    const method = buffer.readUInt16LE(cursor + 10);
    const compSize = buffer.readUInt32LE(cursor + 20);
    const uncompSize = buffer.readUInt32LE(cursor + 24);
    const nameLen = buffer.readUInt16LE(cursor + 28);
    const extraLen = buffer.readUInt16LE(cursor + 30);
    const commentLen = buffer.readUInt16LE(cursor + 32);
    const localHeaderOffset = buffer.readUInt32LE(cursor + 42);

    const name = buffer.toString('utf8', cursor + 46, cursor + 46 + nameLen);
    cursor += 46 + nameLen + extraLen + commentLen;

    if (name.endsWith('/') || uncompSize > MAX_ZIP_ENTRY_BYTES) continue;
    if (typeof filter === 'function' && !filter(name)) continue;
    if (localHeaderOffset + 30 > buffer.length) continue;
    if (buffer.readUInt32LE(localHeaderOffset) !== 0x04034b50) continue;

    const lhNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
    const lhExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
    const compressed = buffer.subarray(dataStart, dataStart + compSize);

    let data = null;
    if (method === 0) {
      data = Buffer.from(compressed);
    } else if (method === 8) {
      try {
        data = zlib.inflateRawSync(compressed, { maxOutputLength: MAX_ZIP_ENTRY_BYTES });
      } catch {
        continue;
      }
    }
    if (data) entries.set(name, data);
  }
  return entries;
}

function toIsoTime(val) {
  if (!val) return '';
  if (typeof val === 'number') {
    const ms = val > 1e12 ? val : val * 1000;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? '' : d.toISOString();
  }
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
}

function formatStamp(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * 清洗单条消息文本：去除 <system-reminder>、过长粘贴报错刷屏，保留真实语义
 */
export function cleanMessageText(raw = '') {
  let text = String(raw || '')
    .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/gi, '')
    .replace(/\r\n/g, '\n')
    .trim();
  if (!text) return '';
  return text;
}

/**
 * 解析 DeepSeek 网页版官方导出 v3 单会话（chat_sessions/<id>.json: messages 数组 + parent_id + current_message_id + fragments）
 */
export function parseDeepSeekV3Session(session) {
  if (!session || typeof session !== 'object' || !Array.isArray(session.messages)) return null;
  const rawNodes = session.messages.filter((m) => m && typeof m === 'object' && m.id !== undefined && m.id !== null);
  if (rawNodes.length === 0) return null;

  const byId = new Map();
  const childrenMap = new Map();
  const roots = [];
  for (const node of rawNodes) {
    byId.set(node.id, node);
    const pid = node.parent_id;
    if (pid === null || pid === undefined) {
      roots.push(node);
    } else {
      if (!childrenMap.has(pid)) childrenMap.set(pid, []);
      childrenMap.get(pid).push(node);
    }
  }

  // 优先沿着 current_message_id 回溯主分支（精确还原用户在 DeepSeek 网页端看到的当前分支）
  let branch = [];
  if (session.current_message_id !== null && session.current_message_id !== undefined && byId.has(session.current_message_id)) {
    const visited = new Set();
    let cur = byId.get(session.current_message_id);
    while (cur && !visited.has(cur.id)) {
      visited.add(cur.id);
      branch.push(cur);
      cur = cur.parent_id !== null && cur.parent_id !== undefined ? byId.get(cur.parent_id) : null;
    }
    branch.reverse();
  } else {
    // 回退：从根节点沿最后一个子节点遍历最新分支
    const visited = new Set();
    let cur = roots[roots.length - 1] || rawNodes[0];
    while (cur && !visited.has(cur.id)) {
      visited.add(cur.id);
      branch.push(cur);
      const kids = childrenMap.get(cur.id) || [];
      cur = kids.length > 0 ? kids[kids.length - 1] : null;
    }
  }

  const messages = [];
  let attachmentCount = 0;

  for (const node of branch) {
    const rawRole = String(node.role || '').toUpperCase();
    const role = rawRole === 'USER' || rawRole === 'HUMAN' ? 'user' : rawRole === 'ASSISTANT' || rawRole === 'MODEL' ? 'assistant' : null;
    if (!role) continue;
    const ts = toIsoTime(node.inserted_at || node.created_at || node.timestamp);
    const textParts = [];
    const fileLabels = [];

    for (const frag of Array.isArray(node.fragments) ? node.fragments : []) {
      const ftype = String(frag?.type || '').toUpperCase();
      if (ftype === 'REQUEST' || ftype === 'RESPONSE' || ftype === 'TEXT') {
        const c = String(frag.content || '').trim();
        if (c) textParts.push(c);
      } else if (ftype === 'FILE' && Array.isArray(frag.files)) {
        for (const f of frag.files) {
          attachmentCount += 1;
          const fname = String(f?.file_name || '附件').trim();
          fileLabels.push(f?.is_image ? `[图片: ${fname}]` : `[附件: ${fname}]`);
        }
      }
      // 刻意过滤 THINK / TOOL_SEARCH / TOOL_OPEN / CONTENT_RISK 等内部过程噪声
    }

    if (fileLabels.length > 0) {
      textParts.push(fileLabels.join(' '));
    }

    const cleaned = cleanMessageText(textParts.join('\n\n'));
    if (cleaned) {
      messages.push({ id: node.id, role, text: cleaned, timestamp: ts });
    }
  }

  if (messages.length === 0) return null;
  const createdAt = toIsoTime(session.inserted_at || session.created_at) || messages[0]?.timestamp || '';
  const updatedAt = toIsoTime(session.updated_at || session.update_time) || messages[messages.length - 1]?.timestamp || createdAt;
  const fallbackTitle = (messages.find((m) => m.role === 'user')?.text || messages[0].text || '').replace(/\s+/g, ' ').slice(0, 36);

  return {
    id: String(session.id || crypto.createHash('sha1').update(`${fallbackTitle}:${createdAt}:${messages.length}`).digest('hex').slice(0, 12)),
    title: String(session.title || '').trim() || fallbackTitle || '未命名对话',
    pinned: Boolean(session.pinned),
    archived: Boolean(session.archived || session.is_archived),
    source: 'deepseek-v3',
    createdAt,
    updatedAt,
    attachmentCount,
    messages,
  };
}

/**
 * 解析 DeepSeek 网页版官方导出单条会话（v1/v2 树形 mapping + fragments）
 */
function parseDeepSeekConversation(conv) {
  const mapping = conv?.mapping;
  if (!mapping || typeof mapping !== 'object') return null;

  // 找到根节点（无 parent 或 parent === 'root' 或 key === 'root'）
  const nodes = Object.entries(mapping);
  if (nodes.length === 0) return null;

  let rootId = mapping.root ? 'root' : null;
  if (!rootId) {
    const found = nodes.find(([, n]) => !n?.parent || !mapping[n.parent]);
    rootId = found ? found[0] : nodes[0][0];
  }

  // 沿主分支（默认取最后一个子节点，代表最终重生/最新分支）遍历
  const messages = [];
  const visited = new Set();
  let curId = rootId;
  while (curId && !visited.has(curId)) {
    visited.add(curId);
    const node = mapping[curId];
    const msg = node?.message;
    if (msg) {
      const ts = toIsoTime(msg.inserted_at || msg.created_at || msg.timestamp);
      if (Array.isArray(msg.fragments) && msg.fragments.length > 0) {
        // DeepSeek 格式：fragments 包含 REQUEST / RESPONSE / THINK / SEARCH 等
        const reqParts = [];
        const resParts = [];
        for (const frag of msg.fragments) {
          const type = String(frag?.type || '').toUpperCase();
          const content = String(frag?.content || '').trim();
          if (!content) continue;
          if (type === 'REQUEST' || type === 'USER') {
            reqParts.push(content);
          } else if (type === 'RESPONSE' || type === 'ASSISTANT' || type === 'TEXT') {
            resParts.push(content);
          }
          // 刻意跳过 THINK / SEARCH / TOOL 内部噪声
        }
        if (reqParts.length > 0) {
          const cleaned = cleanMessageText(reqParts.join('\n\n'));
          if (cleaned) messages.push({ id: `${msg.id || curId}:user`, role: 'user', text: cleaned, timestamp: ts });
        }
        if (resParts.length > 0) {
          const cleaned = cleanMessageText(resParts.join('\n\n'));
          if (cleaned) messages.push({ id: `${msg.id || curId}:assistant`, role: 'assistant', text: cleaned, timestamp: ts });
        }
      } else if (msg.content || msg.text) {
        const rawRole = String(msg.role || msg.author?.role || '').toLowerCase();
        const role = rawRole === 'user' || rawRole === 'human' ? 'user' : rawRole === 'assistant' || rawRole === 'model' ? 'assistant' : null;
        if (role) {
          let rawText = '';
          if (typeof msg.content === 'string') rawText = msg.content;
          else if (Array.isArray(msg.content?.parts)) rawText = msg.content.parts.filter((p) => typeof p === 'string').join('\n');
          else if (Array.isArray(msg.content)) rawText = msg.content.filter((b) => b?.type === 'text').map((b) => b.text).join('\n');
          else if (typeof msg.text === 'string') rawText = msg.text;
          const cleaned = cleanMessageText(rawText);
          if (cleaned) messages.push({ id: msg.id || curId, role, text: cleaned, timestamp: ts || toIsoTime(msg.create_time) });
        }
      }
    }
    const children = Array.isArray(node?.children) ? node.children : [];
    curId = children.length > 0 ? children[children.length - 1] : null;
  }

  if (messages.length === 0) return null;
  const createdAt = toIsoTime(conv.inserted_at || conv.create_time || conv.created_at) || messages[0]?.timestamp || '';
  const updatedAt = toIsoTime(conv.updated_at || conv.update_time) || messages[messages.length - 1]?.timestamp || createdAt;

  return {
    id: String(conv.id || conv.conversation_id || crypto.createHash('sha1').update(`${conv.title || ''}:${createdAt}:${messages.length}`).digest('hex').slice(0, 12)),
    title: String(conv.title || '').trim() || messages[0].text.slice(0, 32),
    source: 'archive',
    createdAt,
    updatedAt,
    messages,
  };
}

/**
 * 解析通用数组/对象 JSON 聊天记录
 */
function parseGenericJsonConversations(parsed, filename = 'import.json') {
  const list = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.conversations)
      ? parsed.conversations
      : Array.isArray(parsed?.chats)
        ? parsed.chats
        : Array.isArray(parsed?.messages)
          ? [parsed]
          : [];

  const out = [];
  for (let i = 0; i < list.length; i += 1) {
    const item = list[i];
    if (!item || typeof item !== 'object') continue;
    if (item.mapping && typeof item.mapping === 'object') {
      const ds = parseDeepSeekConversation(item);
      if (ds) out.push(ds);
      continue;
    }
    const rawMsgs = Array.isArray(item.messages) ? item.messages : Array.isArray(item.chat_messages) ? item.chat_messages : null;
    if (rawMsgs) {
      const messages = [];
      for (const m of rawMsgs) {
        const rawRole = String(m?.role || m?.sender || '').toLowerCase();
        const role = rawRole === 'user' || rawRole === 'human' ? 'user' : rawRole === 'assistant' || rawRole === 'ai' || rawRole === 'model' ? 'assistant' : null;
        if (!role) continue;
        const txt = typeof m.content === 'string'
          ? m.content
          : typeof m.text === 'string'
            ? m.text
            : Array.isArray(m.content)
              ? m.content.filter((b) => b?.type === 'text').map((b) => b.text).join('\n')
              : '';
        const cleaned = cleanMessageText(txt);
        if (cleaned) {
          messages.push({ id: m.id || m.uuid, role, text: cleaned, timestamp: toIsoTime(m.timestamp || m.created_at || m.inserted_at) });
        }
      }
      if (messages.length > 0) {
        const createdAt = toIsoTime(item.created_at || item.inserted_at || item.create_time) || messages[0].timestamp || '';
        const updatedAt = toIsoTime(item.updated_at || item.update_time) || messages[messages.length - 1].timestamp || createdAt;
        out.push({
          id: String(item.id || item.uuid || `json-${i + 1}`),
          title: String(item.title || item.name || '').trim() || messages[0].text.slice(0, 32),
          source: 'archive',
          createdAt,
          updatedAt,
          messages,
        });
      }
    }
  }

  // 如果顶层本身就是单条对话的 messages 数组 [{ role, content }]
  if (out.length === 0 && Array.isArray(parsed) && parsed.some((m) => m && typeof m.role === 'string')) {
    const messages = [];
    for (const m of parsed) {
      const rawRole = String(m?.role || '').toLowerCase();
      const role = rawRole === 'user' || rawRole === 'human' ? 'user' : rawRole === 'assistant' || rawRole === 'model' ? 'assistant' : null;
      if (!role) continue;
      const cleaned = cleanMessageText(typeof m.content === 'string' ? m.content : m.text || '');
      if (cleaned) messages.push({ id: m.id || m.uuid, role, text: cleaned, timestamp: toIsoTime(m.timestamp || m.created_at) });
    }
    if (messages.length > 0) {
      out.push({
        id: crypto.createHash('sha1').update(filename + messages.length).digest('hex').slice(0, 12),
        title: path.basename(filename, path.extname(filename)),
        source: 'archive',
        createdAt: messages[0].timestamp || '',
        updatedAt: messages[messages.length - 1].timestamp || '',
        messages,
      });
    }
  }
  return out;
}

/**
 * 解析 Markdown / TXT 聊天记录
 */
function parseTextConversation(text, filename = 'chat.txt') {
  const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
  const messages = [];
  let curRole = null;
  let buf = [];
  const roleRe = /^(?:#{1,4}\s*)?(?:\*\*)?(User|Human|Me|用户|我|Assistant|AI|DeepSeek|ChatGPT|Claude|助手)(?:\*\*)?\s*[:：]\s*(.*)$/i;

  const flush = () => {
    const cleaned = cleanMessageText(buf.join('\n'));
    if (cleaned) messages.push({ role: curRole || 'user', text: cleaned, timestamp: '' });
    buf = [];
  };

  for (const line of lines) {
    const m = line.match(roleRe);
    if (m) {
      if (buf.length > 0) flush();
      const who = m[1].toLowerCase();
      curRole = ['user', 'human', 'me', '用户', '我'].includes(who) ? 'user' : 'assistant';
      if (m[2]?.trim()) buf.push(m[2].trim());
    } else {
      buf.push(line);
    }
  }
  flush();

  if (messages.length === 0) return [];
  const baseTitle = path.basename(filename, path.extname(filename));
  const totalChars = messages.reduce((sum, m) => sum + (m.text?.length || 0), 0);
  // 超大纯文本/Markdown 单文件（> 250,000 字符）自动按 ~80,000 字符自然轮次拆分为多条逻辑对话，避免单条巨型会话卡顿
  const MAX_SINGLE_TEXT_CONV_CHARS = 250000;
  const TARGET_SPLIT_CONV_CHARS = 80000;
  if (totalChars <= MAX_SINGLE_TEXT_CONV_CHARS) {
    return [
      {
        id: crypto.createHash('sha1').update(filename + text).digest('hex').slice(0, 12),
        title: baseTitle,
        source: 'file',
        createdAt: '',
        updatedAt: '',
        messages,
      },
    ];
  }
  const chunks = [];
  let bucket = [];
  let bucketChars = 0;
  for (const msg of messages) {
    const len = msg.text?.length || 0;
    if (bucket.length > 0 && msg.role === 'user' && bucketChars >= TARGET_SPLIT_CONV_CHARS) {
      chunks.push(bucket);
      bucket = [];
      bucketChars = 0;
    }
    bucket.push(msg);
    bucketChars += len;
  }
  if (bucket.length > 0) chunks.push(bucket);
  const baseHash = crypto.createHash('sha1').update(filename + text.slice(0, 4096) + text.length).digest('hex').slice(0, 10);
  return chunks.map((msgs, idx) => ({
    id: `${baseHash}-p${idx + 1}`,
    title: `${baseTitle}（第 ${idx + 1}/${chunks.length} 部分）`,
    source: 'file',
    createdAt: '',
    updatedAt: '',
    messages: msgs,
  }));
}

/**
 * 统一解析上传的文件 Buffer（支持 DeepSeek v3/v2/v1 .zip、ChatGPT .zip/.json、Markdown/TXT）
 */
export function parseUploadedExport(filename, buffer) {
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  const lower = String(filename || '').toLowerCase();
  const isZip = lower.endsWith('.zip') || (buf.length >= 4 && buf.readUInt32LE(0) === 0x04034b50);

  let conversations = [];
  if (isZip) {
    // 跳过媒体附件与 __MACOSX 目录，避免解压无用图片
    const entries = extractZipEntries(buf, {
      filter: (name) => !name.startsWith('__MACOSX/') && !/_files\//.test(name) && /\.(json|md|txt)$/i.test(name),
    });

    // 优先检测 DeepSeek 官方导出 v3（chat_sessions/<id>.json）
    const v3SessionEntries = [...entries.entries()].filter(([name]) => /^chat_sessions\/[^/]+\.json$/i.test(name));
    if (v3SessionEntries.length > 0) {
      for (const [, data] of v3SessionEntries) {
        try {
          const parsed = JSON.parse(data.toString('utf8'));
          const conv = parseDeepSeekV3Session(parsed);
          if (conv) conversations.push(conv);
        } catch {
          // skip malformed session json
        }
      }
    }

    if (conversations.length === 0) {
      // 查找 conversations.json 或其他 JSON
      const jsonEntries = [...entries.entries()].filter(([name]) => /\.json$/i.test(name) && !/^(manifest|user|chat_session_index)\.json$/i.test(path.posix.basename(name)));
      jsonEntries.sort((a, b) => {
        const aConv = /conversations\.json$/i.test(a[0]) ? 0 : 1;
        const bConv = /conversations\.json$/i.test(b[0]) ? 0 : 1;
        return aConv - bConv;
      });
      for (const [entryName, data] of jsonEntries) {
        try {
          const parsed = JSON.parse(data.toString('utf8'));
          if (parsed && !Array.isArray(parsed) && Array.isArray(parsed.messages) && parsed.messages.some((m) => Array.isArray(m?.fragments))) {
            const v3 = parseDeepSeekV3Session(parsed);
            if (v3) conversations.push(v3);
            continue;
          }
          const list = parseGenericJsonConversations(parsed, entryName);
          if (list.length > 0) {
            conversations.push(...list);
            if (/conversations\.json$/i.test(entryName)) break;
          }
        } catch {
          // skip unrelated json
        }
      }
    }

    if (conversations.length === 0) {
      for (const [entryName, data] of entries.entries()) {
        if (/\.(md|txt)$/i.test(entryName)) {
          conversations.push(...parseTextConversation(data.toString('utf8'), entryName));
        }
      }
    }
  } else if (lower.endsWith('.json')) {
    const parsed = JSON.parse(buf.toString('utf8'));
    if (parsed && !Array.isArray(parsed) && Array.isArray(parsed.messages) && parsed.messages.some((m) => Array.isArray(m?.fragments))) {
      const v3 = parseDeepSeekV3Session(parsed);
      conversations = v3 ? [v3] : [];
    } else {
      conversations = parseGenericJsonConversations(parsed, filename);
    }
  } else {
    conversations = parseTextConversation(buf.toString('utf8'), filename);
  }

  // 按最新时间倒序排列方便用户挑选
  conversations.sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
  return conversations;
}

/**
 * 打开磁盘上的导出压缩包或单文件（DeepSeek v3 支持零解压全量建索引 + 按需加载单条会话）
 * 返回统一句柄：{ filename, format, totalCount, listSummaries(importedSet), loadConversation(id), close() }
 */
export function openExportArchive(filePath, filename = path.basename(filePath)) {
  const lower = String(filename || filePath || '').toLowerCase();
  const fdProbe = fs.openSync(filePath, 'r');
  let isZip = lower.endsWith('.zip');
  try {
    const magic = Buffer.allocUnsafe(4);
    const n = fs.readSync(fdProbe, magic, 0, 4, 0);
    if (n === 4 && magic.readUInt32LE(0) === 0x04034b50) isZip = true;
  } finally {
    fs.closeSync(fdProbe);
  }

  if (isZip) {
    const reader = new ZipArchiveReader(filePath);
    const names = reader.listNames();
    const indexEntryName = names.find((n) => /(^|\/)chat_session_index\.json$/i.test(n) && !n.startsWith('__MACOSX/'));
    const v3JsonNames = names.filter((n) => /(^|\/)chat_sessions\/[^/]+\.json$/i.test(n) && !n.startsWith('__MACOSX/'));

    if (indexEntryName || v3JsonNames.length > 0) {
      // DeepSeek 官方导出 v3：毫秒级建索引，完全不解压 1000+ 附件与未勾选会话
      const prefix = indexEntryName ? indexEntryName.slice(0, indexEntryName.length - 'chat_session_index.json'.length) : '';
      const entryById = new Map();
      for (const n of v3JsonNames) {
        const base = path.posix.basename(n, '.json');
        entryById.set(base, n);
      }

      const indexRows = [];
      if (indexEntryName) {
        try {
          const rawIdx = JSON.parse(reader.readEntry(indexEntryName).toString('utf8'));
          if (Array.isArray(rawIdx)) {
            for (const item of rawIdx) {
              const id = String(item?.id || '').trim();
              if (!id) continue;
              const entryName = entryById.get(id) || `${prefix}chat_sessions/${id}.json`;
              if (!reader.has(entryName)) continue;
              const msgCount = Number(item.message_count || 0);
              indexRows.push({
                id,
                title: String(item.title || '').trim() || `对话 ${id.slice(0, 8)}`,
                pinned: Boolean(item.pinned),
                archived: Boolean(item.archived || item.is_archived),
                source: 'deepseek-v3',
                createdAt: toIsoTime(item.inserted_at || item.created_at),
                updatedAt: toIsoTime(item.updated_at || item.inserted_at),
                messageCount: msgCount > 0 ? msgCount : null,
                entryName,
              });
            }
          }
        } catch {
          // fallback to scanning v3JsonNames below
        }
      }

      if (indexRows.length === 0) {
        for (const [id, entryName] of entryById.entries()) {
          indexRows.push({
            id,
            title: `对话 ${id.slice(0, 8)}`,
            pinned: false,
            source: 'deepseek-v3',
            createdAt: '',
            updatedAt: '',
            messageCount: 0,
            entryName,
          });
        }
      }

      indexRows.sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt));
      });

      const rowMap = new Map(indexRows.map((r) => [r.id, r]));
      const loadedCache = new Map(); // id -> parsed conversation

      const loadConversation = (id) => {
        const key = String(id);
        if (loadedCache.has(key)) return loadedCache.get(key);
        const row = rowMap.get(key);
        if (!row) return null;
        const buf = reader.readEntry(row.entryName);
        if (!buf) return null;
        const parsed = JSON.parse(buf.toString('utf8'));
        const conv = parseDeepSeekV3Session(parsed);
        if (conv) {
          loadedCache.set(key, conv);
          // 缓存上限控制，防止内存膨胀
          if (loadedCache.size > 32) {
            const oldest = loadedCache.keys().next().value;
            loadedCache.delete(oldest);
          }
        }
        return conv;
      };

      return {
        filename,
        format: 'deepseek-v3-zip',
        totalCount: indexRows.length,
        listSummaries(importedSet = new Set()) {
          return indexRows.map((r) => {
            const cached = loadedCache.get(r.id);
            if (cached) return summarizeConversation(cached, importedSet);
            // 基于消息条数给出轻量估算，若无法识别消息数则置为 null（不显示虚假数字），点击预览后精确回填
            const knownCount = Number(r.messageCount) > 0 ? Number(r.messageCount) : null;
            const estChunks = knownCount ? Math.max(1, Math.ceil(knownCount / 18)) : null;
            return {
              id: r.id,
              title: r.title,
              pinned: r.pinned,
              archived: Boolean(r.archived),
              source: r.source,
              createdAt: r.createdAt,
              updatedAt: r.updatedAt,
              messageCount: knownCount,
              totalChars: 0,
              estimatedChunks: estChunks,
              isLong: Boolean(knownCount && knownCount >= 40),
              alreadyImported: importedSet.has(r.id),
              preview: '',
              lazy: true,
            };
          });
        },
        loadConversation,
        close() {
          loadedCache.clear();
          reader.close();
        },
      };
    }

    // 非 v3 ZIP（DeepSeek v1/v2 conversations.json、ChatGPT zip、或 MD/TXT zip）：仅解压文本/JSON，跳过媒体
    let conversations = [];
    try {
      const jsonNames = names.filter((n) => /\.json$/i.test(n) && !n.startsWith('__MACOSX/') && !/_files\//.test(n));
      jsonNames.sort((a, b) => (/conversations\.json$/i.test(a) ? 0 : 1) - (/conversations\.json$/i.test(b) ? 0 : 1));
      for (const entryName of jsonNames) {
        try {
          const data = reader.readEntry(entryName);
          if (!data) continue;
          const parsed = JSON.parse(data.toString('utf8'));
          const list = parseGenericJsonConversations(parsed, entryName);
          if (list.length > 0) {
            conversations.push(...list);
            if (/conversations\.json$/i.test(entryName)) break;
          }
        } catch {
          // skip
        }
      }
      if (conversations.length === 0) {
        for (const entryName of names) {
          if (/\.(md|txt)$/i.test(entryName) && !entryName.startsWith('__MACOSX/')) {
            const data = reader.readEntry(entryName);
            if (data) conversations.push(...parseTextConversation(data.toString('utf8'), entryName));
          }
        }
      }
    } finally {
      reader.close();
    }

    conversations.sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
    const convMap = new Map(conversations.map((c) => [c.id, c]));
    return {
      filename,
      format: 'archive-zip',
      totalCount: conversations.length,
      listSummaries(importedSet = new Set()) {
        return conversations.map((c) => summarizeConversation(c, importedSet));
      },
      loadConversation(id) {
        return convMap.get(String(id)) || null;
      },
      close() {
        convMap.clear();
      },
    };
  }

  // 非 ZIP 单文件（.json / .md / .txt）
  const buf = fs.readFileSync(filePath);
  const conversations = parseUploadedExport(filename, buf);
  const convMap = new Map(conversations.map((c) => [c.id, c]));
  return {
    filename,
    format: lower.endsWith('.json') ? 'json' : 'text',
    totalCount: conversations.length,
    listSummaries(importedSet = new Set()) {
      return conversations.map((c) => summarizeConversation(c, importedSet));
    },
    loadConversation(id) {
      return convMap.get(String(id)) || null;
    },
    close() {
      convMap.clear();
    },
  };
}

/**
 * 生成会话轻量摘要（供前端第 2 步筛选勾选列表展示）
 */
export function summarizeConversation(conv, importedSet = new Set()) {
  const totalChars = (conv.messages || []).reduce((acc, m) => acc + (m.text?.length || 0), 0);
  // 列表预览阶段使用 O(1) 轻量预算估算分段数，避免超大导出文件在首屏枚举时全量切分卡顿
  const estTarget = Math.max(1000, estimateSegmentBudget().targetChars || 12000);
  const estimatedChunks = Math.max(1, Math.ceil(totalChars / estTarget));
  const firstUser = (conv.messages || []).find((m) => m.role === 'user')?.text || '';
  return {
    id: conv.id,
    title: conv.title || '未命名对话',
    pinned: Boolean(conv.pinned),
    source: conv.source || 'archive',
    createdAt: conv.createdAt || '',
    updatedAt: conv.updatedAt || conv.createdAt || '',
    messageCount: conv.messages?.length || 0,
    totalChars,
    attachmentCount: conv.attachmentCount || 0,
    estimatedChunks,
    isLong: totalChars > 10000 || estimatedChunks > 1,
    alreadyImported: importedSet.has(conv.id),
    preview: firstUser.slice(0, 120),
    lazy: false,
  };
}

/**
 * 根据目标模型上下文窗口计算安全分段预算（小上下文窗口自动收紧，防止截断丢失细节）
 */
export function estimateSegmentBudget(modelInfo = null) {
  return getSegmentBudget(modelInfo);
}

const TRIVIAL_SEGMENT_RE =
  /^(嗯+|哦+|好(的|吧|呀|哒)?|行|可以|明白|收到|知道(了)?|谢谢|感谢|多谢|继续|ok|okay|yes|no|thanks|thx|你好|hi|hello|在吗|测试|test)+[!！。.,，?？~～\s]*$/i;

/**
 * 判断分段是否仅包含极短无意义寒暄，可直接跳过模型调用以节省耗时
 */
export function isTrivialSegment(seg) {
  if (!seg) return true;
  if ((seg.messageCount || 0) > 2) return false;
  const userText = String(seg.userText || '').trim();
  if (!userText) return seg.chars < 40;
  const meaningful = userText.replace(/[\s\p{P}\p{S}]+/gu, '');
  if (meaningful.length < 6 && TRIVIAL_SEGMENT_RE.test(userText)) return true;
  return false;
}

/**
 * 语义边界切分：优先按 Markdown 标题 -> 空行段落 -> 句末标点 -> 普通换行切分，避免拦腰截断完整语义
 */
export function findSemanticSplitIndex(text, start, capacity) {
  let end = Math.min(text.length, start + capacity);
  if (end >= text.length) return end;
  const minCut = start + Math.floor(capacity * 0.5);
  const slice = text.slice(minCut, end);

  // 1. Markdown 标题边界（\n# / \n## / \n###）
  const headingMatches = [...slice.matchAll(/\n#{1,3}\s+/g)];
  if (headingMatches.length > 0) {
    const last = headingMatches[headingMatches.length - 1];
    end = minCut + last.index + 1;
  } else {
    // 2. 空行段落边界（\n\n）
    const paraIdx = text.lastIndexOf('\n\n', end);
    if (paraIdx >= minCut) {
      end = paraIdx + 2;
    } else {
      // 3. 句末标点边界（中文句号/感叹/问号无需空格，英文标点后跟空白或行尾）
      const sentMatches = [...slice.matchAll(/[。！？](?!["'”’）\)])|[!?](?=\s|$)|(?:\.\s+)/g)];
      if (sentMatches.length > 0) {
        const last = sentMatches[sentMatches.length - 1];
        end = minCut + last.index + last[0].length;
      } else {
        // 4. 普通换行兜底
        const nlIdx = text.lastIndexOf('\n', end);
        if (nlIdx >= minCut) end = nlIdx + 1;
      }
    }
  }
  if (end > start && /[\uD800-\uDBFF]/.test(text[end - 1])) end -= 1;
  return Math.max(start + 1, end);
}

/**
 * 温和折叠送给提取模型的超长纯代码块（不改变原始消息偏移，仅用于降低提取阶段无效 Token 消耗）
 */
export function compactPromptWindowText(text = '') {
  return String(text || '').replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (full, lang, body) => {
    if (body.length <= 1600) return full;
    const head = body.slice(0, 480).trimEnd();
    const tail = body.slice(-260).trimStart();
    const omitted = body.length - head.length - tail.length;
    return `\`\`\`${lang}\n${head}\n...（中间约 ${omitted} 字符代码块已折叠以节省提取 Token）...\n${tail}\n\`\`\``;
  });
}

/**
 * L1 · 智能分段算法：按时间断层（>4h）与完整问答轮次切分超长对话，段间保留 2 轮上下文重叠
 */
export function segmentSingleConversation(conv, options = {}) {
  const { targetChars: requestedTarget, hardMaxChars: requestedMax, overlapMessages = 2 } = { ...estimateSegmentBudget(), ...options };
  const hardMaxChars = Math.max(400, requestedMax);
  const targetChars = Math.min(hardMaxChars, Math.max(200, requestedTarget));
  const namespace = String(conv?.source || 'archive');
  const conversationId = String(conv?.id || crypto.createHash('sha256').update(JSON.stringify(conv?.messages || [])).digest('hex'));
  const messages = (conv?.messages || []).map((m, index) => {
    const text = String(m.text || '');
    const sourceId = String(m.id ?? m.messageId ?? crypto.createHash('sha256').update(JSON.stringify([namespace, conversationId, index, m.role, m.timestamp || '', text])).digest('hex').slice(0, 24));
    const messageId = `msg-${crypto.createHash('sha256').update(JSON.stringify([namespace, conversationId, sourceId, m.role])).digest('hex').slice(0, 24)}`;
    return { ...m, text, sourceId, messageId, messageIndex: index, namespace, conversationId };
  });
  const units = [];
  let turn = 0;
  for (const m of messages) {
    if (m.role === 'user' || turn === 0) turn += 1;
    const capacity = Math.max(100, hardMaxChars - 240);
    let start = 0;
    do {
      const end = findSemanticSplitIndex(m.text, start, capacity);
      units.push({ ...m, turnId: `${conversationId}:turn-${turn}`, rangeStart: start, rangeEnd: end, text: m.text.slice(start, end), ownership: 'primary' });
      start = end;
    } while (start < m.text.length);
  }
  const groups = [];
  let group = [], chars = 0;
  for (const unit of units) {
    const length = unit.text.length + 180;
    const previous = group.at(-1);
    const gap = previous?.timestamp && unit.timestamp ? new Date(unit.timestamp) - new Date(previous.timestamp) : 0;
    const boundary = unit.role === 'user' && unit.rangeStart === 0;
    if (group.length && (chars + length > hardMaxChars || (boundary && chars >= targetChars) || (gap >= TIME_GAP_MS && chars >= 1200))) {
      groups.push(group); group = []; chars = 0;
    }
    group.push(unit); chars += length;
  }
  if (group.length) groups.push(group);
  return groups.map((primary, index) => {
    const previous = groups[index - 1] || [];
    const first = primary[0];
    const timeGap = previous.at(-1)?.timestamp && first.timestamp ? new Date(first.timestamp) - new Date(previous.at(-1).timestamp) : 0;
    let context = timeGap >= TIME_GAP_MS ? [] : previous.slice(-overlapMessages).map((m) => ({ ...m, ownership: 'context' }));
    let length = primary.reduce((n, m) => n + m.text.length + 180, 0);
    while (context.length && length + context.reduce((n, m) => n + m.text.length + 180, 0) > hardMaxChars) context.shift();
    const combined = [...context, ...primary];
    const text = combined.map((m) => `[${m.timestamp || '未知时间'} | ${m.role} | ${m.messageId} ${m.rangeStart}:${m.rangeEnd} ${m.ownership === 'primary' ? '主分析' : '仅语境'}]\n${m.text}`).join('\n\n---\n\n');
    const inputHash = crypto.createHash('sha256').update(JSON.stringify(combined)).digest('hex');
    return {
      conversationId, namespace, title: conv.title || '未命名对话',
      windowId: `window-${inputHash.slice(0, 24)}`, inputHash,
      segmentIndex: index + 1, totalSegments: groups.length,
      startTime: primary.find((m) => m.timestamp)?.timestamp || '',
      endTime: [...primary].reverse().find((m) => m.timestamp)?.timestamp || '',
      messageCount: primary.length, userMessageCount: primary.filter((m) => m.role === 'user').length,
      userText: primary.filter((m) => m.role === 'user').map((m) => m.text).join('\n'),
      chars: text.length, text, messages: combined,
      primaryRanges: primary.map((m) => ({ messageId: m.messageId, start: m.rangeStart, end: m.rangeEnd })),
      sourceQuality: 'raw',
    };
  });
}

/**
 * 将用户选中的多条对话按真实时间先后排序并切分为统一的时间线分段列表
 */
export function buildOrderedSegments(conversations, options = {}) {
  const ordered = [...(conversations || [])].sort((a, b) =>
    String(a.createdAt || a.updatedAt || '').localeCompare(String(b.createdAt || b.updatedAt || ''))
  );
  const allSegments = [];
  for (const conv of ordered) {
    allSegments.push(...segmentSingleConversation(conv, options));
  }
  return { orderedConversations: ordered, segments: allSegments };
}

/**
 * 从 DeepSeek Harness 宿主读取已有历史会话（原生支持 sessionQuery / sessionPersistence）
 */
function extractMessagesFromDshEvents(events = []) {
  const messages = [];
  for (const ev of events) {
    if (!ev || typeof ev !== 'object') continue;
    const type = String(ev.type || '');
    const ts = toIsoTime(ev.timestamp || ev.createdAt || ev.time || ev.data?.timestamp);
    if (type === 'user/message') {
      // 仅提取真实用户发言，过滤 DSH 内部注入的 user-approval / time-context / runtime-context / skill-catalog
      const srcKind = ev.data?.source?.kind;
      if (srcKind && srcKind !== 'user') continue;
      const blocks = ev.data?.content || ev.data?.message?.content || [];
      const raw = Array.isArray(blocks)
        ? blocks.filter((b) => b?.type === 'text').map((b) => b.text).join('\n')
        : String(blocks || '');
      const cleaned = cleanMessageText(raw);
      if (cleaned) messages.push({ id: ev.id, role: 'user', text: cleaned, timestamp: ts });
    } else if (type === 'assistant/message' || type === 'assistant/turn' || type === 'model/response') {
      // DSH v4 真实结构为 ev.data.message.content（同时兼容旧结构 ev.data.content / ev.data.blocks）
      const blocks = ev.data?.message?.content || ev.data?.content || ev.data?.blocks || [];
      const raw = Array.isArray(blocks)
        ? blocks.filter((b) => b?.type === 'text').map((b) => b.text).join('\n')
        : typeof ev.data?.text === 'string'
          ? ev.data.text
          : '';
      const cleaned = cleanMessageText(raw);
      if (cleaned) messages.push({ id: ev.id, role: 'assistant', text: cleaned, timestamp: ts });
    }
  }
  return messages;
}

/**
 * 读取 DeepSeek Harness 宿主的已归档会话 ID 集合（优先通过 workspaceRegistry API，回退读取 ~/.dsh/storages/workspace.json）
 */
export function getDshArchivedSessionIds(hostServices = {}) {
  const archived = new Set();
  const ws = hostServices?.workspaceRegistry;
  let resolvedFromRegistry = false;

  if (ws) {
    try {
      const candidates = [
        typeof ws.getArchivedSessionIds === 'function' ? ws.getArchivedSessionIds() : null,
        typeof ws.listArchivedSessionIds === 'function' ? ws.listArchivedSessionIds() : null,
        typeof ws.getSnapshot === 'function' ? ws.getSnapshot()?.archivedSessionIds : null,
        Array.isArray(ws.archivedSessionIds) ? ws.archivedSessionIds : null,
      ];
      for (const arr of candidates) {
        if (Array.isArray(arr)) {
          resolvedFromRegistry = true;
          for (const id of arr) if (id) archived.add(String(id));
        }
      }
    } catch {
      // ignore
    }
  }

  if (!resolvedFromRegistry) {
    try {
      const wsFile = path.join(os.homedir(), '.dsh', 'storages', 'workspace.json');
      if (fs.existsSync(wsFile)) {
        const parsed = JSON.parse(fs.readFileSync(wsFile, 'utf8'));
        const ids = parsed?.global?.archivedSessionIds;
        if (Array.isArray(ids)) {
          for (const id of ids) if (id) archived.add(String(id));
        }
      }
    } catch {
      // ignore disk fallback failure
    }
  }

  return archived;
}

export async function listDshHostSessions(hostServices = {}, importedSet = new Set(), { excludeArchived = true } = {}) {
  const { sessionQuery, sessionPersistence } = hostServices;
  const archivedSet = excludeArchived ? getDshArchivedSessionIds(hostServices) : new Set();
  const rows = [];

  if (sessionQuery && typeof sessionQuery.listSessions === 'function') {
    const records = (await sessionQuery.listSessions()) || [];
    // 批量读取 DSH log-backed 会话真实标题（SessionHeader 本身不含 title）
    const titleMap = new Map();
    const allIds = records.map((r) => String(r.id || r.sessionId || r.header?.id || '')).filter(Boolean);
    if (allIds.length > 0 && typeof sessionQuery.readTitleSnapshots === 'function') {
      try {
        const obsList = await sessionQuery.readTitleSnapshots(allIds);
        for (const item of obsList || []) {
          if (item?.status === 'fulfilled' && item.value?.title?.title) {
            titleMap.set(String(item.sessionId), {
              title: String(item.value.title.title).trim(),
              updatedAt: toIsoTime(item.value.title.updatedAt),
            });
          }
        }
      } catch {
        // 标题批量读取失败时安全回退
      }
    }

    for (const r of records) {
      const id = String(r.id || r.sessionId || r.header?.id || '');
      if (!id) continue;
      const isArchived = Boolean(r.archived || r.isArchived || r.header?.archived || archivedSet.has(id));
      if (excludeArchived && isArchived) continue;
      const titleInfo = titleMap.get(id);
      const title =
        titleInfo?.title ||
        String(r.title || r.header?.title || '').trim() ||
        `会话 ${id.slice(0, 8)}`;
      const createdAt = toIsoTime(r.createdAt || r.header?.createdAt);
      const updatedAt = toIsoTime(r.updatedAt || r.lastEventAt || r.header?.updatedAt) || titleInfo?.updatedAt || createdAt;
      const rawCount = Number(r.eventCount || r.turnCount || 0);
      rows.push({
        id,
        title,
        archived: isArchived,
        source: 'dsh',
        createdAt,
        updatedAt,
        messageCount: rawCount > 0 ? rawCount : null,
        estimatedChunks: rawCount > 0 ? Math.max(1, Math.ceil(rawCount / 18)) : null,
        lazy: rawCount <= 0,
        alreadyImported: importedSet.has(id),
      });
    }
  } else if (sessionPersistence && typeof sessionPersistence.list === 'function') {
    const snaps = await sessionPersistence.list();
    for (const s of snaps || []) {
      const id = String(s.header?.id || '');
      if (!id) continue;
      const isArchived = Boolean(s.archived || s.header?.archived || archivedSet.has(id));
      if (excludeArchived && isArchived) continue;
      const rawCount = Number(s.eventCount || 0);
      rows.push({
        id,
        title: String(s.header?.title || '').trim() || `会话 ${id.slice(0, 8)}`,
        archived: isArchived,
        source: 'dsh',
        createdAt: toIsoTime(s.header?.createdAt),
        updatedAt: toIsoTime(s.header?.updatedAt || s.header?.createdAt),
        messageCount: rawCount > 0 ? rawCount : null,
        estimatedChunks: rawCount > 0 ? Math.max(1, Math.ceil(rawCount / 18)) : null,
        lazy: rawCount <= 0,
        alreadyImported: importedSet.has(id),
      });
    }
  }

  rows.sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
  return rows;
}

export async function readDshHostSession(hostServices = {}, sessionId) {
  const { sessionQuery, sessionPersistence } = hostServices;
  let header = null;
  let events = [];

  if (sessionQuery && typeof sessionQuery.readSession === 'function') {
    const snap = await sessionQuery.readSession(sessionId);
    // DSH SessionLogSnapshot 的 header 字段名为 snap.session（兼容 snap.header / snap.meta）
    header = snap?.session || snap?.header || snap?.meta || null;
    events = snap?.events || [];
  } else if (sessionPersistence && typeof sessionPersistence.inspect === 'function') {
    const snap = await sessionPersistence.inspect(sessionId);
    header = snap?.meta || snap?.session || null;
    events = snap?.events || [];
  } else {
    throw new Error('当前宿主环境未提供历史会话读取服务');
  }

  // 从 session/title 事件折叠最新标题
  let foldedTitle = '';
  for (const ev of events) {
    if (ev?.type === 'session/title' && typeof ev.data?.title === 'string' && ev.data.title.trim()) {
      foldedTitle = ev.data.title.trim();
    }
  }

  const messages = extractMessagesFromDshEvents(events);
  const createdAt = toIsoTime(header?.createdAt) || messages[0]?.timestamp || '';
  const updatedAt = toIsoTime(header?.updatedAt) || messages[messages.length - 1]?.timestamp || createdAt;
  return {
    id: String(sessionId),
    title: foldedTitle || String(header?.title || '').trim() || messages[0]?.text?.slice(0, 32) || `会话 ${String(sessionId).slice(0, 8)}`,
    source: 'dsh',
    createdAt,
    updatedAt,
    messages,
  };
}

/**
 * 持久化每个记忆体已导入过的会话 ID（防重复提取）
 */
export function loadImportedIds(stateFile) {
  if (!stateFile || !fs.existsSync(stateFile)) return new Set();
  try {
    const arr = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function markImportedIds(stateFile, ids = []) {
  const set = loadImportedIds(stateFile);
  for (const id of ids) if (id) set.add(String(id));
  fs.mkdirSync(path.dirname(stateFile), { recursive: true });
  fs.writeFileSync(stateFile, JSON.stringify([...set], null, 2), 'utf8');
  return set;
}

/**
 * 兼容解析工作区主目录与多目录列表：
 * - DSH 0.4.0-alpha.1+（Workspace v3）：通过 workspaceRegistry.environments 读取 defaultEnvironmentId
 * - DSH 0.2.x / 0.3.x：直接读取 workspace.path
 */
export function resolveWorkspaceDirectories(workspaceRegistry, workspace) {
  if (!workspace || typeof workspace !== 'object') {
    return { mainDir: '', paths: [], directoryCount: 0 };
  }
  const envs = workspaceRegistry?.environments;
  if (workspace.defaultEnvironmentId && envs) {
    let paths = [];
    try {
      const env = typeof envs.get === 'function' ? envs.get(workspace.defaultEnvironmentId) : null;
      if (Array.isArray(env?.resources)) {
        paths = env.resources
          .filter((r) => r && r.kind === 'dir' && typeof r.path === 'string' && r.path)
          .map((r) => r.path);
      }
    } catch {
      // ignore
    }
    let mainDir = '';
    try {
      if (typeof envs.mainDirectory === 'function') {
        mainDir = String(envs.mainDirectory(workspace.defaultEnvironmentId) || '');
      }
    } catch {
      mainDir = '';
    }
    if (!mainDir && paths.length > 0) mainDir = paths[0];
    if (mainDir && !paths.includes(mainDir)) paths = [mainDir, ...paths];
    return { mainDir, paths, directoryCount: paths.length || (mainDir ? 1 : 0) };
  }
  const legacyPath = String(workspace.path || '');
  return {
    mainDir: legacyPath,
    paths: legacyPath ? [legacyPath] : [],
    directoryCount: legacyPath ? 1 : 0,
  };
}

/**
 * 列出 DeepSeek Harness 当前注册的所有工作区（用于“同时导入为左侧历史对话”，兼容 0.2/0.3/0.4）
 */
export function listDshWorkspaces(hostServices = {}) {
  const { workspaceRegistry } = hostServices;
  if (!workspaceRegistry || typeof workspaceRegistry.list !== 'function') return [];
  try {
    const list = workspaceRegistry.list() || [];
    return list
      .map((w) => {
        const { mainDir: p, paths, directoryCount } = resolveWorkspaceDirectories(workspaceRegistry, w);
        let exists = false;
        try {
          exists = Boolean(p && fs.existsSync(p) && fs.statSync(p).isDirectory());
        } catch {
          exists = false;
        }
        return {
          id: String(w.id || ''),
          title: String(w.title || path.basename(p) || '默认工作区'),
          path: p,
          paths,
          directoryCount,
          exists,
        };
      })
      .filter((w) => w.path);
  } catch {
    return [];
  }
}

/**
 * 将选中的单条对话写入 DeepSeek Harness 本地会话持久化（完整整合官方导入为对话功能）
 */
export async function writeConversationToDshSession(hostServices = {}, conv, cwd, { stateFile = '', workspaceId = '' } = {}) {
  const { sessionPersistence, workspaceRegistry } = hostServices;
  if (!sessionPersistence || typeof sessionPersistence.create !== 'function') {
    throw new Error('当前宿主环境未提供会话写入服务');
  }
  const requestedWorkspaceId = String(workspaceId || '').trim();
  let rawCwd = String(cwd || '').trim();
  if (!rawCwd && requestedWorkspaceId && typeof workspaceRegistry?.get === 'function') {
    const ws = workspaceRegistry.get(requestedWorkspaceId);
    rawCwd = resolveWorkspaceDirectories(workspaceRegistry, ws).mainDir;
  }
  if (!rawCwd) throw new Error('请选择或输入要导入到的目标文件夹');

  // 展开 ~ 并确保目标文件夹真实存在，再用 realpath 对齐 DSH Workspace.path 规范
  const expandedCwd = rawCwd.startsWith('~') ? path.join(os.homedir(), rawCwd.slice(1)) : rawCwd;
  const absCwd = path.resolve(expandedCwd);
  if (fs.existsSync(absCwd)) {
    if (!fs.statSync(absCwd).isDirectory()) {
      throw new Error(`目标路径不是文件夹：${absCwd}`);
    }
  } else {
    fs.mkdirSync(absCwd, { recursive: true });
  }
  const canonicalCwd = fs.realpathSync(absCwd);

  const msgs = (conv?.messages || []).filter((m) => m.role === 'user' || m.role === 'assistant');
  if (msgs.length === 0) return null;

  const rawBase = conv.createdAt ? new Date(conv.createdAt).getTime() : NaN;
  const baseTime = Number.isFinite(rawBase) && rawBase >= 0 ? Math.trunc(rawBase) : Date.now();
  let curTime = baseTime;
  const events = [];
  const pushEv = (ev) => {
    const seq = events.length;
    events.push({ ...ev, seq, time: curTime });
    return seq;
  };
  const advanceTo = (iso) => {
    const ms = iso ? new Date(iso).getTime() : NaN;
    if (Number.isFinite(ms) && ms >= 0) curTime = Math.max(curTime, Math.trunc(ms));
    else curTime += 1000;
  };

  // 将连续消息按 user -> assistant 配对为标准 DSH Turn（合并连续同角色发言，避免丢失消息）
  const pairs = [];
  let i = 0;
  while (i < msgs.length) {
    if (msgs[i].role === 'user') {
      const userTexts = [msgs[i].text];
      const userTs = msgs[i].timestamp;
      i += 1;
      while (i < msgs.length && msgs[i].role === 'user') {
        userTexts.push(msgs[i].text);
        i += 1;
      }
      const assistantTexts = [];
      let assistantTs = '';
      while (i < msgs.length && msgs[i].role === 'assistant') {
        assistantTexts.push(msgs[i].text);
        if (!assistantTs && msgs[i].timestamp) assistantTs = msgs[i].timestamp;
        i += 1;
      }
      pairs.push({
        user: { text: userTexts.join('\n\n'), timestamp: userTs },
        assistant: assistantTexts.length > 0 ? { text: assistantTexts.join('\n\n'), timestamp: assistantTs } : null,
      });
    } else {
      // 罕见情况：开场直接是 assistant 消息，跳过至第一条 user 发言
      i += 1;
    }
  }
  if (pairs.length === 0) return null;

  for (let idx = 0; idx < pairs.length; idx += 1) {
    const turn = idx + 1;
    const step = 1;
    const { user, assistant } = pairs[idx];
    advanceTo(user.timestamp);
    pushEv({ type: 'turn/start', data: { turn } });
    pushEv({ type: 'step/start', data: { turn, step } });

    if (turn === 1) {
      pushEv({
        type: 'system/message',
        data: {
          turn,
          step,
          message: {
            id: crypto.randomUUID(),
            role: 'system',
            content: [],
            source: { kind: 'system-prompt' },
          },
        },
        surfaceOp: 'append',
      });
    }

    pushEv({
      type: 'user/message',
      data: {
        id: crypto.randomUUID(),
        role: 'user',
        content: [{ type: 'text', text: user.text }],
        source: { kind: 'user' },
      },
      surfaceOp: 'append',
    });

    if (assistant) {
      advanceTo(assistant.timestamp);
      pushEv({
        type: 'assistant/message',
        data: {
          turn,
          step,
          message: {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: [{ type: 'text', text: assistant.text }],
            source: { kind: 'model', provider: 'deepseek-import', model: 'imported' },
          },
          stream: [],
        },
        surfaceOp: 'append',
      });
      pushEv({ type: 'step/end', data: { turn, step } });
      pushEv({ type: 'turn/end', data: { turn, reason: { kind: 'completed' } } });
    } else {
      pushEv({ type: 'step/end', data: { turn, step } });
      pushEv({
        type: 'turn/end',
        data: { turn, reason: { kind: 'completed' } },
      });
    }
  }

  if (conv.title) {
    // Preserve source timestamps on message events, but date the title/update
    // event at import time so recency-based host sidebars surface the new row.
    // DSH v4 铁律：source.kind === 'user' 时 messageSeqs 必须为空数组 []
    curTime = Math.max(curTime, Date.now());
    pushEv({
      type: 'session/title',
      data: {
        title: String(conv.title).slice(0, 120),
        messageSeqs: [],
        source: { kind: 'user' },
      },
    });
  }

  const header = {
    version: 4,
    createdAt: baseTime,
    cwd: canonicalCwd,
    isSeeded: false,
    delegationDepth: 0,
  };
  const { persistImportedSession } = await import('./import-session-store.mjs');
  const archivedIds = getDshArchivedSessionIds(hostServices);
  const { sessionId, reused } = await persistImportedSession(hostServices, { conv, cwd: canonicalCwd, events, header, stateFile, archivedIds });

  // A persisted session is not necessarily visible in the sidebar until the
  // workspace registry accounts for it. Fail visibly so a retry can reuse the
  // durable session receipt and finish this attachment instead of reporting a
  // successful import that appears to have vanished.
  if (!workspaceRegistry || typeof workspaceRegistry.list !== 'function') {
    throw new Error(`会话 ${sessionId} 已保存，但当前宿主未提供工作区挂载服务；请重试以完成显示`);
  }
  let targetWs;
  try {
    // 1. 优先按显式 workspaceId 精确查找（DSH 0.4.0+ 允许多个工作区共用同一主目录）
    if (requestedWorkspaceId && typeof workspaceRegistry.get === 'function') {
      targetWs = workspaceRegistry.get(requestedWorkspaceId);
    }
    // 2. 其次使用 DSH 0.4.0+ 官方 resolveByPath
    if (!targetWs && typeof workspaceRegistry.resolveByPath === 'function') {
      targetWs = await workspaceRegistry.resolveByPath(canonicalCwd);
    }
    // 3. 回退遍历工作区列表，兼容 Workspace v3（environments.mainDirectory）与旧版 w.path
    if (!targetWs) {
      const workspaces = workspaceRegistry.list() || [];
      targetWs = workspaces.find((w) => {
        const dir = resolveWorkspaceDirectories(workspaceRegistry, w).mainDir;
        if (!dir) return false;
        const wPath = fs.existsSync(dir) ? fs.realpathSync(dir) : path.resolve(dir);
        return wPath === canonicalCwd;
      });
    }
    if (!targetWs && typeof workspaceRegistry.create === 'function') {
      targetWs = await workspaceRegistry.create(canonicalCwd);
    }
    if (!targetWs || typeof targetWs.attachSession !== 'function') {
      throw new Error('目标工作区不可用或不支持会话挂载');
    }
    // 若复用已有会话且该会话已归属某个工作区，则无需再次 attach 触发跨工作区拥有权冲突
    const existingOwner = reused && typeof workspaceRegistry.resolveBySession === 'function'
      ? workspaceRegistry.resolveBySession(sessionId)
      : null;
    if (!existingOwner || existingOwner.id === targetWs.id) {
      await targetWs.attachSession(sessionId);
    }
  } catch (err) {
    throw new Error(`会话 ${sessionId} 已保存，但未能挂载到目标工作区，因此尚未显示；请重试。${err?.message || ''}`, { cause: err });
  }

  return { sessionId, title: conv.title, cwd: canonicalCwd, workspaceId: targetWs?.id || requestedWorkspaceId || '', attached: true, reused };
}
