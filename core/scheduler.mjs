import crypto from 'node:crypto';

/**
 * 零依赖 5 段标准 Cron 表达式解析（分 时 日 月 周）
 */
export function matchesCron(expr, date = new Date()) {
  const parts = String(expr || '').trim().split(/\s+/);
  if (parts.length !== 5) return false;
  const values = [date.getMinutes(), date.getHours(), date.getDate(), date.getMonth() + 1, date.getDay()];
  return parts.every((field, idx) => matchField(field, values[idx]));
}

function matchField(field, value) {
  if (field === '*') return true;
  for (const part of field.split(',')) {
    if (part.includes('/')) {
      const [range, stepStr] = part.split('/');
      const step = Number(stepStr);
      if (!step || step <= 0) continue;
      if (range === '*') {
        if (value % step === 0) return true;
      } else if (range.includes('-')) {
        const [s, e] = range.split('-').map(Number);
        if (value >= s && value <= e && (value - s) % step === 0) return true;
      }
    } else if (part.includes('-')) {
      const [s, e] = part.split('-').map(Number);
      if (value >= s && value <= e) return true;
    } else if (Number(part) === value) {
      return true;
    }
  }
  return false;
}

export function describeCron(expr) {
  const parts = String(expr || '').trim().split(/\s+/);
  if (parts.length !== 5) return '无效表达式（需 5 段：分 时 日 月 周）';
  const [min, hour, dom, mon, dow] = parts;
  if (min.startsWith('*/') && hour === '*' && dom === '*' && mon === '*' && dow === '*') {
    return `每隔 ${min.slice(2)} 分钟`;
  }
  if (/^\d+$/.test(min) && /^\d+$/.test(hour) && dom === '*' && mon === '*' && dow === '*') {
    return `每天 ${hour.padStart(2, '0')}:${min.padStart(2, '0')}`;
  }
  if (/^\d+$/.test(min) && /^\d+$/.test(hour) && dom === '*' && mon === '*' && /^\d+$/.test(dow)) {
    const names = ['日', '一', '二', '三', '四', '五', '六'];
    return `每周${names[Number(dow) % 7]} ${hour.padStart(2, '0')}:${min.padStart(2, '0')}`;
  }
  return `Cron: ${expr}`;
}

export function computeNextRun(expr, fromDate = new Date()) {
  const parts = String(expr || '').trim().split(/\s+/);
  if (parts.length !== 5) return null;
  const cursor = new Date(fromDate.getTime());
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);
  // 最多向前扫描 14 天（20160 分钟），毫秒级完成
  for (let i = 0; i < 20160; i += 1) {
    if (matchesCron(expr, cursor)) return cursor.toISOString();
    cursor.setMinutes(cursor.getMinutes() + 1);
  }
  return null;
}

/**
 * 本地持久化 Cron 定时任务调度器（支持触发 Agent 指令或后台 Dreaming）
 */
export class CronScheduler {
  constructor({ store, onTrigger, onEvent }) {
    this.store = store;
    this.onTrigger = onTrigger;
    this.onEvent = typeof onEvent === 'function' ? onEvent : () => {};
    this.timer = null;
    this.lastMinuteKey = '';
    this.runningTaskIds = new Set();
  }

  start() {
    if (this.timer) return;
    this.timer = setInterval(() => this._tick(), 25000);
    this.timer.unref?.();
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  hasActiveTasks() {
    return this.runningTaskIds.size > 0;
  }

  list() {
    return this.store.loadSchedules().map((s) => ({
      ...s,
      humanReadable: describeCron(s.cron),
      nextRunAt: s.enabled ? computeNextRun(s.cron) : null,
      running: this.runningTaskIds.has(s.id),
    }));
  }

  save(input) {
    const list = this.store.loadSchedules();
    const cron = String(input.cron || '').trim();
    if (cron.split(/\s+/).length !== 5) {
      throw new Error('Cron 表达式必须包含 5 个字段（分 时 日 月 周），例如 0 23 * * *');
    }
    const now = new Date().toISOString();
    if (input.id) {
      const idx = list.findIndex((x) => x.id === input.id);
      if (idx >= 0) {
        list[idx] = {
          ...list[idx],
          name: input.name || list[idx].name,
          kind: input.kind || list[idx].kind,
          cron,
          prompt: input.prompt ?? list[idx].prompt,
          enabled: input.enabled ?? list[idx].enabled,
          updatedAt: now,
        };
        this.store.saveSchedules(list);
        return this.list();
      }
    }
    list.unshift({
      id: `cron_${crypto.randomBytes(4).toString('hex')}`,
      name: String(input.name || '定时任务').trim(),
      kind: input.kind === 'dream' ? 'dream' : 'agent_prompt',
      cron,
      prompt: String(input.prompt || '').trim(),
      enabled: input.enabled !== false,
      lastRunAt: null,
      lastStatus: null,
      lastSummary: '',
      createdAt: now,
      updatedAt: now,
    });
    this.store.saveSchedules(list);
    return this.list();
  }

  remove(id) {
    const list = this.store.loadSchedules().filter((x) => x.id !== id);
    this.store.saveSchedules(list);
    return this.list();
  }

  async runNow(id) {
    const list = this.store.loadSchedules();
    const task = list.find((x) => x.id === id);
    if (!task) throw new Error(`未找到定时任务: ${id}`);
    return this._execute(task);
  }

  async _tick() {
    const now = new Date();
    const key = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${now.getHours()}-${now.getMinutes()}`;
    if (key === this.lastMinuteKey) return;
    this.lastMinuteKey = key;

    const tasks = this.store.loadSchedules().filter((t) => t.enabled);
    for (const task of tasks) {
      if (matchesCron(task.cron, now)) {
        this._execute(task).catch(() => {});
      }
    }
  }

  async _execute(task) {
    if (this.runningTaskIds.has(task.id)) return { skipped: true };
    this.runningTaskIds.add(task.id);
    this.onEvent({ type: 'schedule_started', taskId: task.id, name: task.name });
    try {
      const summary = await this.onTrigger(task);
      this._recordResult(task.id, 'ok', String(summary || '执行完成').slice(0, 300));
      return { ok: true, summary };
    } catch (err) {
      this._recordResult(task.id, 'error', err.message);
      throw err;
    } finally {
      this.runningTaskIds.delete(task.id);
      this.onEvent({ type: 'schedule_finished', taskId: task.id });
    }
  }

  _recordResult(id, status, summary) {
    const list = this.store.loadSchedules();
    const idx = list.findIndex((x) => x.id === id);
    if (idx >= 0) {
      list[idx].lastRunAt = new Date().toISOString();
      list[idx].lastStatus = status;
      list[idx].lastSummary = summary;
      this.store.saveSchedules(list);
    }
  }
}
