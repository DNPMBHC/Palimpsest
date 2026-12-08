import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter, serializeFrontmatter } from './memory/fs-repo.mjs';
import { PROJECT_ROOT } from './store.mjs';

/**
 * 全套原生 Skills 技能管理器（借鉴 deepseek-harness/packages/skill）
 * 支持多目录扫描 SKILL.md、可视化 CRUD、启停、按需加载与 /skill 斜杠命令注册
 */
export class SkillManager {
  constructor({ store, memoryDir }) {
    this.store = store;
    this.memoryDir = memoryDir;
  }

  setMemoryDir(dir) {
    this.memoryDir = dir;
  }

  getScanRoots() {
    const prefs = this.store.loadSkillPrefs();
    const roots = [
      { source: 'builtin', dir: path.join(PROJECT_ROOT, 'skills') },
      { source: 'user', dir: path.join(this.store.rootDataDir, 'skills') },
      { source: 'memory', dir: path.join(this.memoryDir, 'skills') },
    ];
    for (const extra of prefs.extraDirs || []) {
      if (extra) roots.push({ source: 'custom', dir: path.resolve(extra) });
    }
    return roots;
  }

  listSkills() {
    const prefs = this.store.loadSkillPrefs();
    const disabledSet = new Set(prefs.disabled || []);
    const byName = new Map();

    for (const root of this.getScanRoots()) {
      if (!fs.existsSync(root.dir)) continue;
      for (const entry of fs.readdirSync(root.dir, { withFileTypes: true })) {
        let skillFile = null;
        if (entry.isDirectory()) {
          const candidate = path.join(root.dir, entry.name, 'SKILL.md');
          if (fs.existsSync(candidate)) skillFile = candidate;
        } else if (entry.isFile() && /\.md$/i.test(entry.name) && entry.name.toLowerCase() !== 'memory.md') {
          skillFile = path.join(root.dir, entry.name);
        }
        if (!skillFile) continue;

        try {
          const raw = fs.readFileSync(skillFile, 'utf8');
          const { meta, body } = parseFrontmatter(raw);
          const fallbackName = entry.isDirectory() ? entry.name : entry.name.replace(/\.md$/i, '');
          const name = String(meta.name || fallbackName).trim();
          const stat = fs.statSync(skillFile);
          byName.set(name, {
            name,
            description: String(meta.description || '').trim(),
            triggers: Array.isArray(meta.triggers) ? meta.triggers : [],
            source: root.source,
            filePath: skillFile,
            enabled: !disabledSet.has(name),
            body,
            raw,
            chars: raw.length,
            updatedAt: stat.mtime.toISOString(),
            editable: root.source !== 'builtin',
          });
        } catch {
          // ignore unreadable skill
        }
      }
    }

    return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
  }

  loadSkill(name) {
    const found = this.listSkills().find((s) => s.name.toLowerCase() === String(name || '').toLowerCase());
    if (!found) throw new Error(`未找到技能: ${name}`);
    return found;
  }

  saveSkill({ name, description = '', triggers = [], body = '' }) {
    const safeName = String(name || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fff_-]/g, '-');
    if (!safeName) throw new Error('技能名称不能为空');
    const dir = path.join(this.store.rootDataDir, 'skills', safeName);
    fs.mkdirSync(dir, { recursive: true });
    const filePath = path.join(dir, 'SKILL.md');
    const content = serializeFrontmatter(
      {
        name: safeName,
        description: String(description || '').trim(),
        triggers: Array.isArray(triggers)
          ? triggers.map((t) => String(t).trim()).filter(Boolean)
          : String(triggers || '')
              .split(/[,，\n]/)
              .map((t) => t.trim())
              .filter(Boolean),
      },
      body
    );
    fs.writeFileSync(filePath, content, 'utf8');
    return this.loadSkill(safeName);
  }

  deleteSkill(name) {
    const skill = this.loadSkill(name);
    if (!skill.editable) throw new Error('内置示例技能不可删除，可选择停用');
    const dir = path.dirname(skill.filePath);
    if (path.basename(skill.filePath) === 'SKILL.md') {
      fs.rmSync(dir, { recursive: true, force: true });
    } else {
      fs.unlinkSync(skill.filePath);
    }
    return { deleted: true, name };
  }

  toggleSkill(name, enabled) {
    const prefs = this.store.loadSkillPrefs();
    const set = new Set(prefs.disabled || []);
    if (enabled) set.delete(name);
    else set.add(name);
    prefs.disabled = [...set];
    this.store.saveSkillPrefs(prefs);
    return this.listSkills();
  }

  getSkillsSummary() {
    const enabled = this.listSkills().filter((s) => s.enabled);
    if (!enabled.length) return '';
    return [
      '以下为已启用的本地技能（遇到匹配场景时调用 `load_skill` 按需加载完整指令）：',
      ...enabled.map((s) => `- ${s.name}: ${s.description || '(无描述)'}`),
    ].join('\n');
  }
}
