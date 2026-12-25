#!/usr/bin/env node
/**
 * Palimpsest 开源发布前安全与版权零残留审计脚本
 * 检查：密钥模式 / 个人私有域名 / 私有数据目录 / 未授权第三方品牌或黑盒产物
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IGNORE_DIRS = new Set(['node_modules', '.git', 'app/dist', 'release', 'data', '.palimpsest', '.preview-state']);

const FORBIDDEN_PATTERNS = [
  { name: 'OpenAI/DeepSeek API Key', regex: /\bsk-[A-Za-z0-9]{20,}\b/g },
  { name: 'Anthropic API Key', regex: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/g },
  { name: 'GitHub PAT', regex: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/g },
  { name: 'Private Gateway Domain', regex: /krisphyn\.cc/gi },
  { name: 'Private Absolute User Path', regex: /\/Users\/ziyu\//g },
  { name: 'Forbidden Letta Vendored Import', regex: /@letta-ai\//g },
  { name: 'Private Agent ID', regex: /agent-09f1166b-a50c-485d-b2e2-4c5f5f5eeb62|agent-local-cce79dee/g },
];

const findings = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(ROOT, full).replace(/\\/g, '/');
    if (IGNORE_DIRS.has(entry.name) || IGNORE_DIRS.has(rel)) continue;
    if (entry.isDirectory()) {
      walk(full);
      continue;
    }
    if (rel === 'scripts/security-audit.mjs') continue;
    if (/\.(png|jpg|jpeg|icns|ico|woff2|zip|dmg|sqlite)$/i.test(entry.name)) continue;

    const text = fs.readFileSync(full, 'utf8');
    for (const rule of FORBIDDEN_PATTERNS) {
      const matches = text.match(rule.regex);
      if (matches) {
        findings.push({ file: rel, rule: rule.name, sample: matches[0].slice(0, 40) });
      }
    }
  }
}

walk(ROOT);

if (findings.length > 0) {
  console.error('❌ 安全与隐私审计未通过，发现以下敏感项：');
  for (const f of findings) {
    console.error(`  - [${f.rule}] ${f.file}: ${f.sample}`);
  }
  process.exit(1);
}

console.log('✅ Palimpsest 安全、隐私与版权零残留审计全部通过！');
