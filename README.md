# Palimpsest

> **Native 4-Layer Hybrid Long-Term Memory Plugin for DeepSeek Harness (`0.2.2+` / `dsh.bundle`)**
>
> **Zero Runtime Dependencies · Prefix-Cache Safe · Local-First · GNU GPL v3.0**

[中文文档](./README.zh.md) · [Architecture](./ARCHITECTURE.md)

---

## Overview

**Palimpsest** plugs a local-first, version-controlled, 4-layer hybrid memory engine directly into **DeepSeek Harness** as a first-class external bundle (`dsh.bundle` + `dsh.client`), inheriting DeepSeek Harness's native desktop/web shell, model routing, tool execution (Native & PTC), and theme tokens:

- **L1 — MemFS v2 Git Repository**: Human-readable local Markdown memory files with YAML frontmatter, directory indices (`MEMORY.md`), automatic Git versioning, and a **byte-frozen system prompt prefix** registered via `ctx.systemPrompt.section()` to preserve high LLM Prompt Cache hit rates. Supports mounting existing local MemFS repositories non-destructively.
- **L2 — Tri-Path Hybrid Recall Engine**: Powered by Node 22+/24 built-in `node:sqlite` (zero native C++ build steps), combining **SQLite FTS5 `trigram` search + semantic vector scoring + HippoRAG 2 Personalized PageRank (PPR) multi-hop graph association** with RRF fusion, automatically injected per turn via `ctx.systemPrompt.context()`.
- **L3 — Bi-Temporal Structured Facts**: Tracks both valid time (`valid_from` / `valid_to`) and transaction time (`recorded_at`) with file citations and quotes. Conflicting updates supersede previous facts rather than overwriting history, preserving complete lineage chains.
- **L4 — Local Git Worktree Dream Engine (Sleep-time Compute)**: Runs memory linting and consolidation inside an isolated Git Worktree sandbox and outputs reviewable **Pending Dream PR red/green diffs** for human approval before atomic merge.
- **Native Memory Center UI**: Registered into DeepSeek Harness's sidebar (`sidebar.panellist`) and main panel (`main`) using neutral `--dsw-*` host design tokens (light & dark themes), featuring an interactive dot-grid graph, 6-month activity heatmap + line-numbered Git diff viewer, Markdown reader/editor, bi-temporal facts timeline, tri-path recall inspector, dream PR reviewer, linter, and directory mounter.

---

## Installation (DeepSeek Harness 0.2.2+)

### Option 1: Via `dsh` CLI (Recommended)

```bash
# macOS desktop app bundled CLI (or simply `dsh` if already on your PATH)
DSH="/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh"

# Install into the Desktop profile (restart DeepSeek Harness to open "Memory" from the sidebar)
"$DSH" plugin --profile desktop add github:DNPMBHC/Palimpsest

# Or install from a local clone
"$DSH" plugin --profile desktop add file:/path/to/Palimpsest
```

### Option 2: Via DeepSeek Harness Plugins UI

Open **DeepSeek Harness → Plugins** and install:

```text
github:DNPMBHC/Palimpsest
```

---

## Native Agent Tools (7 Tools)

Once enabled, DeepSeek Harness agents automatically gain access to:

- `palimpsest_memory_search` *(parallel-safe)* — Tri-path hybrid recall (FTS5 trigram + vector + HippoRAG 2 PPR)
- `palimpsest_memory_read` *(parallel-safe)* — Line-range Markdown memory file reader
- `palimpsest_memory_write` — Create/update memory file with automatic Git commit & index sync
- `palimpsest_memory_edit` — Targeted snippet replacement with automatic Git commit
- `palimpsest_memory_lint` *(parallel-safe)* — MemFS v2 health check (frontmatter, oversized files, broken links, missing indices)
- `palimpsest_record_fact` — Upsert/evolve a bi-temporal structured fact with provenance and superseding lineage
- `palimpsest_trigger_dream` — Trigger a sandboxed Git Worktree consolidation run and emit a reviewable diff

---

## Development & Auto-Reload Workflow

```bash
git clone https://github.com/DNPMBHC/Palimpsest.git
cd Palimpsest
npm install

# Build host & client bundles (lib/index.js + lib/client.js)
npm run build

# Watch mode: auto-rebuilds lib/ in ~30ms on source edits
npm run watch

# Standalone local preview with live rebuild watcher (http://127.0.0.1:4320)
npm run dev

# Run tests (memory kernel + DSH plugin contract) & security audit
npm test
npm run audit:security
```

---

## License

Licensed under **GNU General Public License v3.0 (`GPL-3.0-only`)**. See [LICENSE](./LICENSE) and [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
