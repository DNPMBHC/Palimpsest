import React, { useEffect, useState } from 'react';
import { Sparkles, Plus, Save, Trash2, Power } from 'lucide-react';
import { rpc } from '../api/transport.js';

export default function SkillsView({ onSkillsChanged }) {
  const [skills, setSkills] = useState([]);
  const [selectedName, setSelectedName] = useState('');
  const [form, setForm] = useState({ name: '', description: '', triggers: '', body: '' });
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const list = await rpc('skills:list');
    setSkills(list);
    onSkillsChanged?.(list);
    if (!creating && !selectedName && list.length > 0) {
      selectSkill(list[0]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const selectSkill = (s) => {
    setCreating(false);
    setSelectedName(s.name);
    setForm({
      name: s.name,
      description: s.description || '',
      triggers: (s.triggers || []).join(', '),
      body: s.body || '',
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await rpc('skills:save', form);
      setCreating(false);
      setSelectedName(saved.name);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const active = skills.find((s) => s.name === selectedName);

  return (
    <div className="page-scroll">
      <div className="page-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 650 }}>本地技能库（Skills · SKILL.md）</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
              已启用的技能自动注册为聊天框斜杠命令 <code>/skill-name</code>，并支持智能体通过 <code>load_skill</code> 按需渐进加载
            </div>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => {
              setCreating(true);
              setSelectedName('');
              setForm({ name: '', description: '', triggers: '', body: '# 技能名称\n\n在这里编写执行步骤与约束条件。\n' });
            }}
          >
            <Plus size={14} /> 新建 Skill
          </button>
        </div>

        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div style={{ width: 300, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {skills.map((s) => (
              <div
                key={s.name}
                className="card"
                onClick={() => selectSkill(s)}
                style={{
                  padding: 12,
                  cursor: 'pointer',
                  borderColor: !creating && selectedName === s.name ? 'var(--accent)' : 'var(--border)',
                  opacity: s.enabled ? 1 : 0.6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={13} style={{ color: 'var(--accent)' }} />/{s.name}
                  </span>
                  <span className="tag">{s.source}</span>
                </div>
                {s.description && (
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 5 }}>{s.description}</div>
                )}
                <div style={{ display: 'flex', gap: 6, marginTop: 9 }} onClick={(e) => e.stopPropagation()}>
                  <button
                    className="btn btn-sm"
                    onClick={async () => {
                      await rpc('skills:toggle', { name: s.name, enabled: !s.enabled });
                      load();
                    }}
                  >
                    <Power size={12} /> {s.enabled ? '停用' : '启用'}
                  </button>
                  {s.editable && (
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={async () => {
                        await rpc('skills:delete', { name: s.name });
                        setSelectedName('');
                        load();
                      }}
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form className="card" style={{ flex: 1, minWidth: 340, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }} onSubmit={handleSave}>
            <div style={{ fontWeight: 620 }}>
              {creating ? '新建本地 Skill' : active ? `编辑技能：/${active.name}` : '选择一个 Skill 查看或编辑'}
            </div>
            {(creating || active) && (
              <>
                <div className="grid-2">
                  <div>
                    <label className="field-label">技能标识符 (slug)</label>
                    <input
                      className="input"
                      placeholder="例如：weekly-review"
                      value={form.name}
                      disabled={!creating && active && !active.editable}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="field-label">触发关键词（逗号分隔）</label>
                    <input className="input" placeholder="周报, 复盘" value={form.triggers} onChange={(e) => setForm({ ...form, triggers: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className="field-label">简短描述（注入系统索引供模型判断是否加载）</label>
                  <input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div>
                  <label className="field-label">SKILL.md 正文指令</label>
                  <textarea className="textarea" rows={13} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {active && !active.editable ? '内置技能保存后将覆盖写入到你的用户 skills 目录。' : '保存为标准 SKILL.md 格式'}
                  </span>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    <Save size={13} /> {saving ? '保存中…' : '保存技能'}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
