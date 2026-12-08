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
import path from 'node:path';
import zlib from 'node:zlib';

const MAX_ZIP_ENTRY_BYTES = 80 * 1024 * 1024; // 单文件解压上限 80MB
const TIME_GAP_MS = 4 * 60 * 60 * 1000; // 4 小时视作自然时间断层

/**
 * 纯 Node 零依赖 ZIP 解压器（支持 Store=0 与 Deflate=8）
 */
export function extractZipEntries(buf) {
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
  // 对单条极端冗长的纯堆栈/代码块做温和压缩，保留首尾上下文
  if (text.length > 4500) {
    text = `${text.slice(0, 2600)}\n\n[…中间省略 ${text.length - 3800} 字较长文本…]\n\n${text.slice(-1200)}`;
  }
  return text;
}

/**
 * 解析 DeepSeek 网页版官方导出单条会话（树形 mapping + fragments）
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
          if (cleaned) messages.push({ role: 'user', text: cleaned, timestamp: ts });
        }
        if (resParts.length > 0) {
          const cleaned = cleanMessageText(resParts.join('\n\n'));
          if (cleaned) messages.push({ role: 'assistant', text: cleaned, timestamp: ts });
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
          if (cleaned) messages.push({ role, text: cleaned, timestamp: ts || toIsoTime(msg.create_time) });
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
          messages.push({ role, text: cleaned, timestamp: toIsoTime(m.timestamp || m.created_at || m.inserted_at) });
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
      if (cleaned) messages.push({ role, text: cleaned, timestamp: toIsoTime(m.timestamp || m.created_at) });
    }
    if (messages.length > 0) {
      out.push({
        id: crypto.createHash('sha1').update(filename + messages.length).digest('hex').slice(0, 12),
        title: path.basename(filename, path.extname(filename)),
        source: 'archive',
        createdAt: messages[0].timestamp || new Date().toISOString(),
        updatedAt: messages[messages.length - 1].timestamp || new Date().toISOString(),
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
  const now = new Date().toISOString();
  return [
    {
      id: crypto.createHash('sha1').update(filename + text.slice(0, 200)).digest('hex').slice(0, 12),
      title: path.basename(filename, path.extname(filename)),
      source: 'file',
      createdAt: now,
      updatedAt: now,
      messages,
    },
  ];
}

/**
 * 统一解析上传的文件 Buffer（支持 .zip / .json / .md / .txt）
 */
export function parseUploadedExport(filename, buffer) {
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  const lower = String(filename || '').toLowerCase();
  const isZip = lower.endsWith('.zip') || (buf.length >= 4 && buf.readUInt32LE(0) === 0x04034b50);

  let conversations = [];
  if (isZip) {
    const entries = extractZipEntries(buf);
    // 优先查找 conversations.json
    const jsonEntries = [...entries.entries()].filter(([name]) => /\.json$/i.test(name) && !name.startsWith('__MACOSX/'));
    jsonEntries.sort((a, b) => {
      const aConv = /conversations\.json$/i.test(a[0]) ? 0 : 1;
      const bConv = /conversations\.json$/i.test(b[0]) ? 0 : 1;
      return aConv - bConv;
    });
    for (const [entryName, data] of jsonEntries) {
      try {
        const parsed = JSON.parse(data.toString('utf8'));
        const list = parseGenericJsonConversations(parsed, entryName);
        if (list.length > 0) {
          conversations.push(...list);
          if (/conversations\.json$/i.test(entryName)) break;
        }
      } catch {
        // skip unrelated json
      }
    }
    if (conversations.length === 0) {
      for (const [entryName, data] of entries.entries()) {
        if (/\.(md|txt)$/i.test(entryName) && !entryName.startsWith('__MACOSX/')) {
          conversations.push(...parseTextConversation(data.toString('utf8'), entryName));
        }
      }
    }
  } else if (lower.endsWith('.json')) {
    const parsed = JSON.parse(buf.toString('utf8'));
    conversations = parseGenericJsonConversations(parsed, filename);
  } else {
    conversations = parseTextConversation(buf.toString('utf8'), filename);
  }

  // 按最新时间倒序排列方便用户挑选
  conversations.sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
  return conversations;
}

/**
 * 生成会话轻量摘要（供前端第 2 步筛选勾选列表展示）
 */
export function summarizeConversation(conv, importedSet = new Set()) {
  const totalChars = (conv.messages || []).reduce((acc, m) => acc + (m.text?.length || 0), 0);
  const segments = segmentSingleConversation(conv);
  const firstUser = (conv.messages || []).find((m) => m.role === 'user')?.text || '';
  return {
    id: conv.id,
    title: conv.title || '未命名对话',
    source: conv.source || 'archive',
    createdAt: conv.createdAt || '',
    updatedAt: conv.updatedAt || conv.createdAt || '',
    messageCount: conv.messages?.length || 0,
    totalChars,
    estimatedChunks: segments.length,
    isLong: totalChars > 10000 || segments.length > 1,
    alreadyImported: importedSet.has(conv.id),
    preview: firstUser.slice(0, 120),
  };
}

/**
 * L1 · 智能分段算法：按时间断层（>4h）与完整问答轮次切分超长对话，段间保留 2 轮上下文重叠
 */
export function segmentSingleConversation(conv, { targetChars = 6500, hardMaxChars = 9000, overlapMessages = 2 } = {}) {
  const msgs = conv?.messages || [];
  if (msgs.length === 0) return [];

  const segments = [];
  let current = [];
  let currentChars = 0;

  const pushSegment = () => {
    if (current.length === 0) return;
    const firstTs = current.find((m) => m.timestamp)?.timestamp || conv.createdAt || '';
    const lastTs = [...current].reverse().find((m) => m.timestamp)?.timestamp || conv.updatedAt || firstTs;
    const formatted = current
      .map((m) => {
        const who = m.role === 'user' ? '用户' : 'AI';
        const st = formatStamp(m.timestamp);
        return `[${st || '未知时间'}] ${who}：\n${m.text}`;
      })
      .join('\n\n---\n\n');

    segments.push({
      conversationId: conv.id,
      title: conv.title || '未命名对话',
      segmentIndex: segments.length + 1,
      startTime: firstTs,
      endTime: lastTs,
      messageCount: current.length,
      chars: formatted.length,
      text: formatted,
    });
  };

  for (let i = 0; i < msgs.length; i += 1) {
    const m = msgs[i];
    const prev = current[current.length - 1];
    const msgLen = (m.text?.length || 0) + 40;

    // 检查是否遇到自然时间断层（> 4 小时）
    let timeGapBreak = false;
    if (prev?.timestamp && m.timestamp && currentChars >= 1200) {
      const diff = new Date(m.timestamp).getTime() - new Date(prev.timestamp).getTime();
      if (Number.isFinite(diff) && diff >= TIME_GAP_MS) {
        timeGapBreak = true;
      }
    }

    // 尽量在 user 发言前断句（保证一问一答完整），避免把问答对拆散
    const atTurnBoundary = m.role === 'user' && current.length >= 2;
    const shouldSplit =
      timeGapBreak ||
      (currentChars + msgLen > targetChars && atTurnBoundary) ||
      (currentChars + msgLen > hardMaxChars && current.length > 0);

    if (shouldSplit) {
      pushSegment();
      // 非时间断层切分时，保留最后 overlapMessages 条消息作为前情上下文衔接
      const carry = !timeGapBreak && overlapMessages > 0 ? current.slice(-overlapMessages) : [];
      current = [...carry];
      currentChars = current.reduce((s, item) => s + (item.text?.length || 0) + 40, 0);
    }

    current.push(m);
    currentChars += msgLen;
  }
  pushSegment();

  // 补齐总段数标注
  const total = segments.length;
  for (const seg of segments) seg.totalSegments = total;
  return segments;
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
      const blocks = ev.data?.content || [];
      const raw = Array.isArray(blocks)
        ? blocks.filter((b) => b?.type === 'text').map((b) => b.text).join('\n')
        : String(blocks || '');
      const cleaned = cleanMessageText(raw);
      if (cleaned) messages.push({ role: 'user', text: cleaned, timestamp: ts });
    } else if (type === 'assistant/message' || type === 'assistant/turn' || type === 'model/response') {
      const blocks = ev.data?.content || ev.data?.blocks || [];
      const raw = Array.isArray(blocks)
        ? blocks.filter((b) => b?.type === 'text').map((b) => b.text).join('\n')
        : typeof ev.data?.text === 'string'
          ? ev.data.text
          : '';
      const cleaned = cleanMessageText(raw);
      if (cleaned) messages.push({ role: 'assistant', text: cleaned, timestamp: ts });
    }
  }
  return messages;
}

export async function listDshHostSessions(hostServices = {}, importedSet = new Set()) {
  const { sessionQuery, sessionPersistence } = hostServices;
  const rows = [];

  if (sessionQuery && typeof sessionQuery.listSessions === 'function') {
    const records = await sessionQuery.listSessions();
    for (const r of records || []) {
      const id = String(r.id || r.sessionId || r.header?.id || '');
      if (!id) continue;
      const title = String(r.title || r.header?.title || '').trim() || `会话 ${id.slice(0, 8)}`;
      const createdAt = toIsoTime(r.createdAt || r.header?.createdAt);
      const updatedAt = toIsoTime(r.updatedAt || r.lastEventAt || r.header?.updatedAt) || createdAt;
      rows.push({
        id,
        title,
        source: 'dsh',
        createdAt,
        updatedAt,
        messageCount: r.eventCount || r.turnCount || 0,
        alreadyImported: importedSet.has(id),
      });
    }
  } else if (sessionPersistence && typeof sessionPersistence.list === 'function') {
    const snaps = await sessionPersistence.list();
    for (const s of snaps || []) {
      const id = String(s.header?.id || '');
      if (!id) continue;
      rows.push({
        id,
        title: String(s.header?.title || '').trim() || `会话 ${id.slice(0, 8)}`,
        source: 'dsh',
        createdAt: toIsoTime(s.header?.createdAt),
        updatedAt: toIsoTime(s.header?.updatedAt || s.header?.createdAt),
        messageCount: s.eventCount || 0,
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
    header = snap?.header || snap?.meta || null;
    events = snap?.events || [];
  } else if (sessionPersistence && typeof sessionPersistence.inspect === 'function') {
    const snap = await sessionPersistence.inspect(sessionId);
    header = snap?.meta || null;
    events = snap?.events || [];
  } else {
    throw new Error('当前宿主环境未提供历史会话读取服务');
  }

  const messages = extractMessagesFromDshEvents(events);
  const createdAt = toIsoTime(header?.createdAt) || messages[0]?.timestamp || '';
  const updatedAt = toIsoTime(header?.updatedAt) || messages[messages.length - 1]?.timestamp || createdAt;
  return {
    id: String(sessionId),
    title: String(header?.title || '').trim() || messages[0]?.text?.slice(0, 32) || `会话 ${String(sessionId).slice(0, 8)}`,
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
 * 列出 DeepSeek Harness 当前注册的所有工作区（用于“同时导入为左侧历史对话”）
 */
export function listDshWorkspaces(hostServices = {}) {
  const { workspaceRegistry } = hostServices;
  if (!workspaceRegistry || typeof workspaceRegistry.list !== 'function') return [];
  try {
    const list = workspaceRegistry.list() || [];
    return list
      .map((w) => ({
        id: String(w.id || ''),
        title: String(w.title || path.basename(w.path || '') || '默认工作区'),
        path: String(w.path || ''),
      }))
      .filter((w) => w.path);
  } catch {
    return [];
  }
}

/**
 * 将选中的单条对话写入 DeepSeek Harness 本地会话持久化（完整整合官方导入为对话功能）
 */
export async function writeConversationToDshSession(hostServices = {}, conv, cwd) {
  const { sessionPersistence } = hostServices;
  if (!sessionPersistence || typeof sessionPersistence.create !== 'function') {
    throw new Error('当前宿主环境未提供会话写入服务');
  }
  if (!cwd) throw new Error('请选择要导入到的目标工作区');

  const msgs = (conv?.messages || []).filter((m) => m.role === 'user' || m.role === 'assistant');
  if (msgs.length === 0) return null;

  const baseTime = conv.createdAt ? new Date(conv.createdAt).getTime() || Date.now() : Date.now();
  let curTime = baseTime;
  const events = [];
  const pushEv = (ev) => {
    const seq = events.length;
    events.push({ ...ev, seq, time: curTime });
    return seq;
  };
  const advanceTo = (iso) => {
    const ms = iso ? new Date(iso).getTime() : NaN;
    if (Number.isFinite(ms)) curTime = Math.max(curTime, ms);
    else curTime += 1000;
  };

  // 将连续消息按 user -> assistant 配对为标准 DSH Turn
  const pairs = [];
  let i = 0;
  while (i < msgs.length) {
    if (msgs[i].role === 'user') {
      const u = msgs[i];
      const a = msgs[i + 1]?.role === 'assistant' ? msgs[i + 1] : null;
      pairs.push({ user: u, assistant: a });
      i += a ? 2 : 1;
    } else {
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
        source: { kind: 'palimpsest-import' },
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
    pushEv({
      type: 'session/title',
      data: { title: String(conv.title).slice(0, 120), source: 'import' },
    });
  }

  const sessionId = `session-${crypto.randomUUID()}`;
  const header = {
    version: 4,
    id: sessionId,
    createdAt: baseTime,
    cwd,
    isSeeded: false,
  };
  const handle = await sessionPersistence.create(header);
  try {
    await handle.append(events);
    await handle.flush();
  } finally {
    await handle.close();
  }
  return { sessionId, title: conv.title, cwd };
}
