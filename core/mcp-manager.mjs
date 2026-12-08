import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { SSEClientTransport } from '@modelcontextprotocol/sdk/client/sse.js';
import fs from 'node:fs';

/**
 * 全套原生 MCP 管理器（基于官方 @modelcontextprotocol/sdk）
 * 支持 stdio & Streamable HTTP / SSE、独立 enabled 开关、${secret:KEY} 凭据注入、工具 Schema 与在线调用调试
 */
export class McpManager {
  constructor({ store, onEvent }) {
    this.store = store;
    this.onEvent = typeof onEvent === 'function' ? onEvent : () => {};
    // name -> { client, transport, status, tools, error, connectedAt }
    this.connections = new Map();
  }

  getConfigs() {
    return this.store.loadMcpServers();
  }

  listServers() {
    const configs = this.getConfigs();
    return Object.entries(configs).map(([name, cfg]) => {
      const conn = this.connections.get(name);
      return {
        name,
        enabled: cfg.enabled !== false,
        transport: cfg.url ? (cfg.transport || 'http') : 'stdio',
        command: cfg.command || '',
        args: Array.isArray(cfg.args) ? cfg.args : [],
        url: cfg.url || '',
        envKeys: Object.keys(cfg.env || {}),
        headerKeys: Object.keys(cfg.headers || {}),
        status: cfg.enabled === false ? 'disabled' : conn?.status || 'disconnected',
        error: conn?.error || null,
        connectedAt: conn?.connectedAt || null,
        tools: conn?.tools || [],
        toolCount: (conn?.tools || []).length,
      };
    });
  }

  async saveServer(name, spec) {
    const cleanName = String(name || '').trim().replace(/[^A-Za-z0-9_.-]/g, '-');
    if (!cleanName) throw new Error('MCP 服务器名称不能为空');
    const configs = this.getConfigs();
    configs[cleanName] = {
      enabled: spec.enabled !== false,
      transport: spec.url ? (spec.transport || 'http') : 'stdio',
      command: spec.command || undefined,
      args: Array.isArray(spec.args) ? spec.args : undefined,
      env: spec.env && typeof spec.env === 'object' ? spec.env : undefined,
      cwd: spec.cwd || undefined,
      url: spec.url || undefined,
      headers: spec.headers && typeof spec.headers === 'object' ? spec.headers : undefined,
    };
    this.store.saveMcpServers(configs);
    await this.disconnect(cleanName);
    if (configs[cleanName].enabled !== false && spec.autoConnect !== false) {
      await this.connect(cleanName).catch(() => {});
    }
    return this.listServers();
  }

  async toggleServer(name, enabled) {
    const configs = this.getConfigs();
    if (!configs[name]) throw new Error(`未找到 MCP 服务器: ${name}`);
    configs[name].enabled = Boolean(enabled);
    this.store.saveMcpServers(configs);
    if (!enabled) {
      await this.disconnect(name);
    } else {
      await this.connect(name).catch(() => {});
    }
    return this.listServers();
  }

  async removeServer(name) {
    await this.disconnect(name);
    const configs = this.getConfigs();
    delete configs[name];
    this.store.saveMcpServers(configs);
    return this.listServers();
  }

  async connectAllEnabled() {
    const configs = this.getConfigs();
    const tasks = [];
    for (const [name, cfg] of Object.entries(configs)) {
      if (cfg.enabled === false) continue;
      tasks.push(this.connect(name).catch(() => null));
    }
    await Promise.all(tasks);
    return this.listServers();
  }

  async connect(name) {
    const configs = this.getConfigs();
    const cfg = configs[name];
    if (!cfg) throw new Error(`未找到 MCP 服务器配置: ${name}`);
    if (cfg.enabled === false) throw new Error(`MCP 服务器 ${name} 已停用`);

    await this.disconnect(name);

    const resolvedEnv = this.store.interpolateSecrets(cfg.env || {});
    const resolvedHeaders = this.store.interpolateSecrets(cfg.headers || {});
    const resolvedArgs = this.store.interpolateSecrets(cfg.args || []);
    const resolvedUrl = this.store.interpolateSecrets(cfg.url || '');

    const state = {
      client: null,
      transport: null,
      status: 'connecting',
      tools: [],
      error: null,
      connectedAt: null,
    };
    this.connections.set(name, state);

    try {
      const client = new Client(
        { name: 'palimpsest', version: '1.0.0' },
        { capabilities: {} }
      );

      let transport;
      if (resolvedUrl) {
        const urlObj = new URL(resolvedUrl);
        if (cfg.transport === 'sse') {
          transport = new SSEClientTransport(urlObj, {
            requestInit: { headers: resolvedHeaders },
          });
        } else {
          try {
            transport = new StreamableHTTPClientTransport(urlObj, {
              requestInit: { headers: resolvedHeaders },
            });
          } catch {
            transport = new SSEClientTransport(urlObj, {
              requestInit: { headers: resolvedHeaders },
            });
          }
        }
      } else {
        if (!cfg.command) throw new Error('stdio MCP 服务器缺少 command 字段');
        const mergedEnv = { ...process.env, ...resolvedEnv };
        // 确保 Homebrew 常见路径存在，避免从 Finder 启动 Electron 时找不到 npx/uvx/node
        const extraPath = '/opt/homebrew/bin:/usr/local/bin';
        if (mergedEnv.PATH && !mergedEnv.PATH.includes('/opt/homebrew/bin')) {
          mergedEnv.PATH = `${extraPath}:${mergedEnv.PATH}`;
        }
        transport = new StdioClientTransport({
          command: cfg.command,
          args: resolvedArgs,
          env: mergedEnv,
          cwd: cfg.cwd || undefined,
          stderr: 'pipe',
        });
      }

      await Promise.race([
        client.connect(transport),
        new Promise((_, reject) => setTimeout(() => reject(new Error('MCP 连接超时 (15s)')), 15000)),
      ]);

      const listed = await client.listTools();
      const tools = (listed.tools || []).map((t) => ({
        name: t.name,
        description: t.description || '',
        inputSchema: t.inputSchema || { type: 'object', properties: {} },
      }));

      state.client = client;
      state.transport = transport;
      state.status = 'connected';
      state.tools = tools;
      state.error = null;
      state.connectedAt = new Date().toISOString();

      this.onEvent({ type: 'mcp_status', name, status: 'connected', toolCount: tools.length });
      return { name, status: 'connected', tools };
    } catch (err) {
      state.status = 'error';
      state.error = err.message;
      state.tools = [];
      this.onEvent({ type: 'mcp_status', name, status: 'error', error: err.message });
      throw err;
    }
  }

  async disconnect(name) {
    const conn = this.connections.get(name);
    if (!conn) return;
    try {
      await conn.client?.close?.();
    } catch {
      // ignore
    }
    try {
      await conn.transport?.close?.();
    } catch {
      // ignore
    }
    this.connections.delete(name);
  }

  async disconnectAll() {
    for (const name of [...this.connections.keys()]) {
      await this.disconnect(name);
    }
  }

  /**
   * 探测服务器连通性并返回全部工具 Schema
   */
  async probeServer(name) {
    const t0 = Date.now();
    try {
      const res = await this.connect(name);
      return { ok: true, name, latencyMs: Date.now() - t0, tools: res.tools };
    } catch (err) {
      return { ok: false, name, latencyMs: Date.now() - t0, error: err.message, tools: [] };
    }
  }

  /**
   * 调用指定 MCP 工具（供 AgentLoop 与前端在线调试台共用）
   */
  async callTool(serverName, toolName, args = {}) {
    let conn = this.connections.get(serverName);
    if (!conn || conn.status !== 'connected' || !conn.client) {
      await this.connect(serverName);
      conn = this.connections.get(serverName);
    }
    const result = await conn.client.callTool({ name: toolName, arguments: args || {} });
    const parts = Array.isArray(result.content)
      ? result.content.map((c) => {
          if (c.type === 'text') return c.text;
          return JSON.stringify(c);
        })
      : [JSON.stringify(result)];
    return {
      isError: Boolean(result.isError),
      text: parts.join('\n'),
      raw: result,
    };
  }

  /**
   * 导出所有已连接 MCP 工具为 OpenAI Function Calling 格式
   */
  getOpenAiTools() {
    const list = [];
    for (const [serverName, conn] of this.connections.entries()) {
      if (conn.status !== 'connected') continue;
      for (const tool of conn.tools || []) {
        const fnName = `mcp__${serverName.replace(/[^A-Za-z0-9_]/g, '_')}__${tool.name.replace(/[^A-Za-z0-9_]/g, '_')}`;
        list.push({
          type: 'function',
          _mcpServer: serverName,
          _mcpTool: tool.name,
          function: {
            name: fnName,
            description: `[MCP:${serverName}] ${tool.description || tool.name}`,
            parameters: tool.inputSchema || { type: 'object', properties: {} },
          },
        });
      }
    }
    return list;
  }

  getMcpSummary() {
    const servers = this.listServers().filter((s) => s.status === 'connected');
    if (!servers.length) return '';
    return servers.map((s) => `- ${s.name}: 已连接 ${s.toolCount} 个工具`).join('\n');
  }

  /**
   * 兼容导入旧版 Letta settings.json 中的 mcpServers 配置（例如本地微信 MCP）
   */
  importFromSettingsJson(filePath) {
    if (!fs.existsSync(filePath)) return { imported: 0, names: [] };
    try {
      const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      const sources = [raw.mcpServers, raw.mcp_servers];
      if (raw.agents && typeof raw.agents === 'object') {
        for (const agentEntry of Object.values(raw.agents)) {
          if (agentEntry?.mcpServers) sources.push(agentEntry.mcpServers);
        }
      }
      const configs = this.getConfigs();
      const names = [];
      for (const map of sources) {
        if (!map || typeof map !== 'object') continue;
        const entries = Array.isArray(map)
          ? map.map((spec, idx) => [spec?.name || spec?.server_name || `mcp-${idx}`, spec])
          : Object.entries(map);
        for (const [name, spec] of entries) {
          if (!spec || typeof spec !== 'object') continue;
          configs[name] = {
            enabled: spec.enabled !== false,
            transport: spec.url ? (spec.transport || spec.type || 'http') : 'stdio',
            command: spec.command,
            args: spec.args,
            env: spec.env,
            cwd: spec.cwd,
            url: spec.url,
            headers: spec.headers,
          };
          if (!names.includes(name)) names.push(name);
        }
      }
      if (names.length) this.store.saveMcpServers(configs);
      return { imported: names.length, names };
    } catch {
      return { imported: 0, names: [] };
    }
  }
}
