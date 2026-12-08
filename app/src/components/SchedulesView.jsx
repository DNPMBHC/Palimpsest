import React, { useEffect, useState } from 'react';
import { CalendarClock, Plus, Play, Trash2, Power, ChevronDown } from 'lucide-react';
import { rpc } from '../api/transport.js';

const FREQUENCY_OPTIONS = [
  { label: '每天 23:00（睡前整理）', cron: '0 23 * * *' },
  { label: '每天 09:00（早间提醒）', cron: '0 9 * * *' },
  { label: '每周日 22:00（周度复盘）', cron: '0 22 * * 0' },
  { label: '每隔 1 小时', cron: '0 */1 * * *' },
];

export default function SchedulesView() {
  const [items, setItems] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', kind: 'dream', cron: '0 23 * * *', prompt: '' });
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');

  const load = async () => setItems(await rpc('schedules:list'));
  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await rpc('schedules:save', form);
      setShowAdd(false);
      setForm({ name: '', kind: 'dream', cron: '0 23 * * *', prompt: '' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-scroll">
      <div className="page-container narrow">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="page-heading">定时任务</div>
            <div className="page-sub">自动触发后台梦境整理，或按计划唤醒智能体执行例行任务</div>
          </div>
          <button className="btn btn-primary" onClick={() => setShowAdd((v) => !v)}>
            <Plus size={14} /> 新建任务
          </button>
        </div>

        {error && <div className="card" style={{ padding: 12, borderColor: 'var(--danger)', color: 'var(--danger)' }}>{error}</div>}

        {showAdd && (
          <form className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }} onSubmit={handleCreate}>
            <div className="grid-2">
              <div>
                <label className="field-label">任务名称</label>
                <input className="input" placeholder="例如：每晚记忆巩固" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className="field-label">执行内容</label>
                <select className="select" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
                  <option value="dream">后台梦境整理</option>
                  <option value="agent_prompt">发送指令给智能体</option>
                </select>
              </div>
            </div>

            <div>
              <label className="field-label">执行频率</label>
              <select className="select" value={FREQUENCY_OPTIONS.some((o) => o.cron === form.cron) ? form.cron : 'custom'} onChange={(e) => e.target.value !== 'custom' && setForm({ ...form, cron: e.target.value })}>
                {FREQUENCY_OPTIONS.map((o) => (
                  <option key={o.cron} value={o.cron}>{o.label}</option>
                ))}
                <option value="custom">自定义 Cron（在下方高级中填写）</option>
              </select>
            </div>

            <div>
              <label className="field-label">指令说明（可选）</label>
              <input className="input" value={form.prompt} onChange={(e) => setForm({ ...form, prompt: e.target.value })} placeholder="例如：整理今日项目进展并补全记忆双向链接" />
            </div>

            <details className="advanced-disclosure">
              <summary style={{ padding: '9px 12px', fontSize: 12.5 }}>
                <span>高级：自定义 5 段 Cron 表达式</span>
                <ChevronDown size={14} />
              </summary>
              <div className="advanced-body" style={{ padding: 12 }}>
                <input className="input" value={form.cron} onChange={(e) => setForm({ ...form, cron: e.target.value })} placeholder="分 时 日 月 周，如 0 23 * * *" />
              </div>
            </details>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setShowAdd(false)}>取消</button>
              <button type="submit" className="btn btn-primary">创建</button>
            </div>
          </form>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {items.length === 0 && (
            <div className="card" style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
              暂无定时任务。可点击右上角「新建任务」设置每晚自动整理记忆。
            </div>
          )}
          {items.map((t) => (
            <div key={t.id} className="card" style={{ padding: 15, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CalendarClock size={15} style={{ color: 'var(--accent)' }} />
                  <strong style={{ fontWeight: 600 }}>{t.name}</strong>
                  <span className="tag tag-accent">{t.kind === 'dream' ? '梦境整理' : '智能体指令'}</span>
                  <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{t.humanReadable}</span>
                </div>
                {t.prompt && <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 6 }}>{t.prompt}</div>}
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>
                  {t.nextRunAt ? `下次执行：${new Date(t.nextRunAt).toLocaleString('zh-CN')}` : '已暂停'}
                  {t.lastRunAt && ` · 上次：${new Date(t.lastRunAt).toLocaleString('zh-CN')} (${t.lastStatus})`}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  className="btn btn-sm"
                  disabled={busyId === t.id}
                  onClick={async () => {
                    setBusyId(t.id);
                    try {
                      await rpc('schedules:runNow', { id: t.id });
                      await load();
                    } catch (err) {
                      setError(err.message);
                    } finally {
                      setBusyId('');
                    }
                  }}
                >
                  <Play size={12} /> {busyId === t.id ? '运行中…' : '立即运行'}
                </button>
                <button className="btn btn-sm" onClick={async () => { await rpc('schedules:save', { id: t.id, cron: t.cron, enabled: !t.enabled }); load(); }}>
                  <Power size={12} /> {t.enabled ? '暂停' : '启用'}
                </button>
                <button className="btn btn-sm btn-danger" onClick={async () => { await rpc('schedules:remove', { id: t.id }); load(); }}>
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
