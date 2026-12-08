import fs from 'node:fs';
import path from 'node:path';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';

const execAsync = promisify(exec);

const READONLY_TOOLS = new Set([
  'memory_search',
  'memory_read',
  'memory_lint',
  'load_skill',
  'list_workspace_dir',
  'read_workspace_file',
]);

const MEMORY_WRITE_TOOLS = new Set(['memory_write', 'memory_edit', 'record_temporal_fact']);
const WORKSPACE_MUTATING_TOOLS = new Set(['write_workspace_file', 'run_shell']);

/**
 * 统一安全工具管道（记忆 + Skills + 本地工作区 + MCP 动态代理）
 */
export class ToolPipeline {
  constructor({ store, repo, index, temporalFacts, skillManager, mcpManager, providers }) {
    this.store = store;
    this.repo = repo;
    this.index = index;
    this.temporalFacts = temporalFacts;
    this.skillManager = skillManager;
    this.mcpManager = mcpManager;
    this.providers = providers;
  }

  getToolDefinitions() {
    const builtin = [
      {
        type: 'function',
        function: {
          name: 'memory_search',
          description: '在长期记忆库中执行三路混合检索（SQLite FTS5 + 语义向量 + HippoRAG 2 图谱扩散）',
          parameters: {
            type: 'object',
            properties: {
              query: { type: 'string', description: '检索关键词或自然语言问题' },
              top_k: { type: 'integer', description: '返回条数，默认 6' },
            },
            required: ['query'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'memory_read',
          description: '读取记忆仓库中指定路径的 Markdown 文件，可按行号区间精确读取',
          parameters: {
            type: 'object',
            properties: {
              path: { type: 'string', description: '相对路径，例如 reference/people.md' },
              start_line: { type: 'integer' },
              end_line: { type: 'integer' },
            },
            required: ['path'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'memory_write',
          description: '创建或更新记忆文件并自动 Git 提交与刷新索引',
          parameters: {
            type: 'object',
            properties: {
              path: { type: 'string' },
              content: { type: 'string' },
              commit_message: { type: 'string' },
            },
            required: ['path', 'content'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'memory_edit',
          description: '精确替换记忆文件中的一段文本并自动 Git 提交',
          parameters: {
            type: 'object',
            properties: {
              path: { type: 'string' },
              old_string: { type: 'string' },
              new_string: { type: 'string' },
              commit_message: { type: 'string' },
            },
            required: ['path', 'old_string', 'new_string'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'memory_lint',
          description: '检查 MemFS v2 记忆库健康度（frontmatter、超长文件、死链、目录索引、未提交变更）',
          parameters: { type: 'object', properties: {} },
        },
      },
      {
        type: 'function',
        function: {
          name: 'record_temporal_fact',
          description: '记录或演化一条双时态结构化事实（自动追踪旧值 superseded 链与出处）',
          parameters: {
            type: 'object',
            properties: {
              subject: { type: 'string' },
              predicate: { type: 'string' },
              object: { type: 'string' },
              valid_from: { type: 'string' },
              source_path: { type: 'string' },
              source_quote: { type: 'string' },
            },
            required: ['subject', 'predicate', 'object', 'source_path'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'load_skill',
          description: '按需加载某个本地 Skill 的完整指令正文',
          parameters: {
            type: 'object',
            properties: {
              name: { type: 'string' },
            },
            required: ['name'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'list_workspace_dir',
          description: '列出当前本地工作区目录中的文件与子目录',
          parameters: {
            type: 'object',
            properties: {
              path: { type: 'string', description: '相对工作区的路径，留空表示工作区根目录' },
            },
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'read_workspace_file',
          description: '读取本地工作区内的文本文件内容',
          parameters: {
            type: 'object',
            properties: {
              path: { type: 'string' },
              max_chars: { type: 'integer' },
            },
            required: ['path'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'write_workspace_file',
          description: '在本地工作区内写入文件（受工具审批策略保护）',
          parameters: {
            type: 'object',
            properties: {
              path: { type: 'string' },
              content: { type: 'string' },
            },
            required: ['path', 'content'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'run_shell',
          description: '在本地工作区执行 Shell 命令（受工具审批策略与超时保护）',
          parameters: {
            type: 'object',
            properties: {
              command: { type: 'string' },
              timeout_ms: { type: 'integer' },
            },
            required: ['command'],
          },
        },
      },
    ];

    const mcpTools = this.mcpManager.getOpenAiTools().map(({ type, function: fn }) => ({ type, function: fn }));
    // 确定性按工具名字典序冻结排序，避免 MCP 重连导致工具序列变化而失效 Prompt Cache
    return [...builtin, ...mcpTools].sort((a, b) => a.function.name.localeCompare(b.function.name));
  }

  /**
   * 借鉴 deepseek-harness dsh-tools/batch.ts：
   * 返回 'parallel'（并发安全只读工具）或 'exclusive'（写操作/Shell/状态变更同步屏障）
   */
  getExecutionMode(toolName) {
    if (READONLY_TOOLS.has(toolName)) return 'parallel';
    if (toolName.startsWith('mcp__') && /(list|get|read|search|query|fetch|status|recent|info)/i.test(toolName)) {
      return 'parallel';
    }
    return 'exclusive';
  }

  /**
   * 判断是否需要弹窗审批或拒绝
   * 返回: 'allow' | 'ask' | 'deny'
   */
  checkPolicy(toolName, sessionApprovedTools = new Set()) {
    const policy = this.store.getConfig().approval?.policy || 'ask';
    if (READONLY_TOOLS.has(toolName)) return 'allow';
    if (policy === 'readonly') return 'deny';
    if (policy === 'auto') return 'allow';
    if (sessionApprovedTools.has(toolName)) return 'allow';
    // 记忆写工具在 ask 模式下允许自主沉淀，写工作区与执行 Shell 以及 MCP 写工具询问用户
    if (MEMORY_WRITE_TOOLS.has(toolName)) return 'allow';
    if (WORKSPACE_MUTATING_TOOLS.has(toolName)) return 'ask';
    if (toolName.startsWith('mcp__')) {
      // 只读命名习惯的 MCP 工具自动放行，其余询问
      if (/(list|get|read|search|query|fetch|status|recent|info)/i.test(toolName)) return 'allow';
      return 'ask';
    }
    return 'ask';
  }

  _resolveWorkspacePath(relPath = '') {
    const root = this.store.resolveWorkspaceDir();
    const target = path.resolve(root, String(relPath || '.'));
    if (target !== root && !target.startsWith(root + path.sep)) {
      throw new Error(`工作区路径越界: ${relPath}`);
    }
    return { root, target, rel: path.relative(root, target) || '.' };
  }

  async execute(toolName, args = {}) {
    if (toolName === 'memory_search') {
      const embedder = this.providers.createEmbedder();
      const res = await this.index.search(args.query, { topK: args.top_k || 6, embedder });
      return {
        ok: true,
        summary: `命中 ${res.results.length} 条记忆片段（耗时 ${res.debug.elapsedMs}ms）`,
        data: res,
        text:
          res.results.length === 0
            ? '未检索到匹配记忆。'
            : res.results
                .map(
                  (r, i) =>
                    `[${i + 1}] ${r.path}${r.heading ? ` > ${r.heading}` : ''} (L${r.lineStart}-L${r.lineEnd}, RRF=${r.rrfScore}${r.viaGraphAssociation ? ', 图谱联想' : ''})\n${r.snippet}`
                )
                .join('\n\n'),
      };
    }

    if (toolName === 'memory_read') {
      const f = this.repo.readFile(args.path, { startLine: args.start_line, endLine: args.end_line });
      return {
        ok: true,
        summary: `读取 ${f.path} (${f.lines} 行)`,
        text: f.slice,
      };
    }

    if (toolName === 'memory_write') {
      const res = this.repo.writeFile(args.path, args.content, { commitMessage: args.commit_message });
      await this.index.syncFromRepo(this.repo, { embedder: this.providers.createEmbedder() });
      return {
        ok: true,
        summary: `写入记忆 ${res.path}${res.commitHash ? ` (${res.commitHash})` : ''}`,
        text: `已保存 ${res.path}，提交 ${res.commitHash || '(无变更)'}`,
      };
    }

    if (toolName === 'memory_edit') {
      const res = this.repo.editFile(args.path, {
        oldString: args.old_string,
        newString: args.new_string,
        commitMessage: args.commit_message,
      });
      await this.index.syncFromRepo(this.repo, { embedder: this.providers.createEmbedder() });
      return {
        ok: true,
        summary: `编辑记忆 ${res.path}${res.commitHash ? ` (${res.commitHash})` : ''}`,
        text: `已更新 ${res.path}`,
      };
    }

    if (toolName === 'memory_lint') {
      const report = this.repo.lint();
      return {
        ok: true,
        summary: `健康度 ${report.score}/100，发现 ${report.issues.length} 项提示`,
        data: report,
        text: JSON.stringify(report, null, 2),
      };
    }

    if (toolName === 'record_temporal_fact') {
      const res = this.temporalFacts.upsertFact({
        subject: args.subject,
        predicate: args.predicate,
        object: args.object,
        validFrom: args.valid_from,
        sourcePath: args.source_path,
        sourceQuote: args.source_quote,
      });
      return {
        ok: true,
        summary: `${res.action === 'superseded' ? '更新并取代旧事实' : '记录事实'}: ${args.subject} · ${args.predicate}`,
        data: res,
        text: JSON.stringify(res, null, 2),
      };
    }

    if (toolName === 'load_skill') {
      const skill = this.skillManager.loadSkill(args.name);
      return {
        ok: true,
        summary: `加载技能 ${skill.name}`,
        text: `# Skill: ${skill.name}\n\n${skill.body}`,
      };
    }

    if (toolName === 'list_workspace_dir') {
      const { target, rel } = this._resolveWorkspacePath(args.path);
      if (!fs.existsSync(target)) throw new Error(`目录不存在: ${rel}`);
      const entries = fs.readdirSync(target, { withFileTypes: true }).slice(0, 200).map((e) => ({
        name: e.name,
        type: e.isDirectory() ? 'dir' : 'file',
      }));
      return {
        ok: true,
        summary: `列出工作区 ${rel} (${entries.length} 项)`,
        data: entries,
        text: entries.map((e) => `${e.type === 'dir' ? '[DIR]' : '[FILE]'} ${e.name}`).join('\n') || '(空目录)',
      };
    }

    if (toolName === 'read_workspace_file') {
      const { target, rel } = this._resolveWorkspacePath(args.path);
      if (!fs.existsSync(target)) throw new Error(`文件不存在: ${rel}`);
      const raw = fs.readFileSync(target, 'utf8');
      const maxChars = Math.min(40000, args.max_chars || 16000);
      const text = raw.length > maxChars ? `${raw.slice(0, maxChars)}\n... (已截断，共 ${raw.length} 字符)` : raw;
      return { ok: true, summary: `读取工作区文件 ${rel}`, text };
    }

    if (toolName === 'write_workspace_file') {
      const { target, rel } = this._resolveWorkspacePath(args.path);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, String(args.content ?? ''), 'utf8');
      return { ok: true, summary: `写入工作区文件 ${rel}`, text: `已写入 ${rel} (${String(args.content ?? '').length} 字符)` };
    }

    if (toolName === 'run_shell') {
      const root = this.store.resolveWorkspaceDir();
      const timeout = Math.min(60000, Math.max(2000, args.timeout_ms || 20000));
      const { stdout, stderr } = await execAsync(String(args.command || ''), {
        cwd: root,
        timeout,
        maxBuffer: 4 * 1024 * 1024,
        env: { ...process.env, PATH: `/opt/homebrew/bin:/usr/local/bin:${process.env.PATH || ''}` },
      });
      const out = [stdout, stderr ? `[stderr]\n${stderr}` : ''].filter(Boolean).join('\n').trim();
      const clipped = out.length > 12000 ? `${out.slice(0, 12000)}\n... (输出已截断)` : out || '(无输出)';
      return { ok: true, summary: `执行命令: ${String(args.command || '').slice(0, 48)}`, text: clipped };
    }

    // MCP 动态工具代理
    if (toolName.startsWith('mcp__')) {
      const allMcp = this.mcpManager.getOpenAiTools();
      const matched = allMcp.find((t) => t.function.name === toolName);
      if (!matched) throw new Error(`未找到已连接的 MCP 工具: ${toolName}`);
      const res = await this.mcpManager.callTool(matched._mcpServer, matched._mcpTool, args);
      return {
        ok: !res.isError,
        summary: `MCP[${matched._mcpServer}] ${matched._mcpTool}`,
        text: res.text,
      };
    }

    throw new Error(`未知工具: ${toolName}`);
  }
}
