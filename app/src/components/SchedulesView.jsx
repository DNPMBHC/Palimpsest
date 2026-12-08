import React, { useEffect, useState } from 'react';
import { CalendarClock, Plus, Play, Trash2, Power } from 'lucide-react';
import { rpc } from '../api/transport.js';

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
      <div className="page-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 650 }}>本地定时任务（Cron Scheduler）</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
              支持每晚定时触发本地 Dreaming 梦境整理，或按计划唤醒智能体执行例行巡检
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => setShowAdd((v) => !v)}>
            <Plus size={14} /> 新建定时任务
          </button>
        </div>

        {error && <div className="card" style={{ padding: 10, borderColor: 'var(--danger)', color: 'var(--danger)' }}>{error}</div>}

        {showAdd && (
          <form className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={handleCreate}>
            <div className="grid-2">
              <div>
                <label className="field-label">任务名称</label>
                <input className="input" placeholder="如：每晚 23:00 自动梦境巩固" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className="field-label">任务类型</label>
                <select className="select" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
                  <option value="dream">后台梦境反思（Dreaming）</option>
                  <option value="agent_prompt">唤醒智能体执行指令</option>
                </select>
              </div>
            </div>
            <div>
              <label className="field-label">Cron 表达式（5 段：分 时 日 月 周，例如 <code>0 23 * * *</code> 每天 23:00）</label>
              <input className="input" value={form.cron} onChange={(e) => setForm({ ...form, cron: e.target.value })} required />
            </div>
            <div>
              <label className="field-label">执行提示词 / 重点说明</label>
              <textarea className="textarea" rows={3} value={form.prompt} onChange={(e) => setForm({ ...form, prompt: e.target.value })} placeholder="例如：整理今日对话中的新项目进展并检查双向链接" />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setShowAdd(false)}>取消</button>
              <button type="submit" className="btn btn-primary">创建任务</button>
            </div>
          </form>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {items.length === 0 && (
            <div className="card" style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>
              暂无定时任务。推荐添加一个每晚 23:00 自动执行本地梦境巩固的计划。
            </div>
          )}
          {items.map((t) => (
            <div key={t.id} className="card" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CalendarClock size={15} style={{ color: 'var(--accent)' }} />
                  <strong>{t.name}</strong>
                  <span className="tag tag-accent">{t.kind === 'dream' ? '梦境反思' : '智能体指令'}</span>
                  <span className="tag" style={{ fontFamily: 'var(--font-mono)' }}>{t.cron}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.humanReadable}</span>
                </div>
                {t.prompt && <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 6 }}>{t.prompt}</div>}
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 5 }}>
                  {t.nextRunAt ? `下次触发：${new Date(t.nextRunAt).toLocaleString('zh-CN')}` : '已暂停'}
                  {t.lastRunAt && ` · 上次运行：${new Date(t.lastRunAt).toLocaleString('zh-CN')} (${t.lastStatus})`}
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
                <button
                  className="btn btn-sm"
                  onClick={async () => {
                    await rpc('schedules:save', { id: t.id, cron: t.cron, enabled: !t.enabled });
                    load();
                  }}
                >
                  <Power size={12} /> {t.enabled ? '暂停' : '启用'}
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={async () => {
                    await rpc('schedules:remove', { id: t.id });
                    load();
                  }}
                >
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
