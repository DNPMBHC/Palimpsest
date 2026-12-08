<div align="center">

<img src="./app/public/icon.svg" width="96" height="96" alt="Palimpsest Logo" />

# Palimpsest（重卷 / 叠书）

**Local-First, Memory-First AI Companion & Long-Horizon Learning Agent**

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](./LICENSE)
[![Node.js >= 22.13](https://img.shields.io/badge/Node.js-%3E%3D22.13-339933.svg)](https://nodejs.org)
[![macOS Desktop + Web](https://img.shields.io/badge/Platform-macOS%20Electron%20%7C%20Web-7c66f5.svg)](#quick-start)

[English](./README.md) · [简体中文](./README.zh.md) · [Architecture Deep Dive](./ARCHITECTURE.md)

</div>

---

> *Palimpsest* — a manuscript on which later writing has been superimposed on effaced earlier writing, while preserving recoverable traces of every historical layer.

**Palimpsest** is a 100% open-source, zero-blackbox desktop & web AI agent framework built around an original **Four-Layer Hybrid Memory Kernel**. Your memories live locally as human-readable Markdown files in a Git repository—auditable, diffable, reversible—accelerated by native `node:sqlite` FTS5 `trigram`, HippoRAG 2 Personalized PageRank graph retrieval, bi-temporal fact tracking, and a local Git-worktree Sleep-time Dreaming engine with PR-style Diff review.

## Key Capabilities

### 1. Four-Layer Hybrid Memory Kernel (`core/memory/`)
- **L1 · MemFS v2 Git Repository (`fs-repo.mjs`)**: Markdown + Git as the single source of truth, separated into always-compiled Core Memory and on-demand External Memory trees, with Prompt-Cache-friendly prefix compilation and an automated MemFS Linter & Auto-Fixer.
- **L2 · Tri-Path Hybrid Retrieval (`hybrid-index.mjs`)**: Zero C++ native build dependencies (uses Node.js built-in `node:sqlite`). Combines:
  1. **SQLite FTS5 `trigram` + BM25** (full CJK substring & exact keyword matching);
  2. **Semantic Vector Cosine Similarity** (optional Ollama / OpenAI `/embeddings`, with zero-config built-in CJK Bigram TF-IDF fallback);
  3. **HippoRAG 2 Personalized PageRank (PPR)** over internal Markdown citation graphs (`[title](relative.md)`), automatically pulling 1-hop / 2-hop associated context files before every turn.
- **L3 · Bi-Temporal Facts & Provenance (`temporal-facts.mjs`)**: Tracks `valid_from`, `valid_to`, `recorded_at`, `superseded_by`, and `source_quote`. When facts evolve, old facts are preserved as `superseded` in a traceable lineage chain.
- **L4 · Local Sleep-Time Dreaming (`dream-engine.mjs`)**: Runs 100% locally in an isolated `git worktree` branch using an independently routed dream model. Performs A-MEM bidirectional linking, fact consolidation, and MemFS cleanup—then emits a **Pending Dream PR** with line-numbered red/green diffs for one-click approval or rejection.

### 2. Visual Memory Center
- **Interactive Memory Graph**: Dot-grid canvas with grouped bounding frames (`HUMAN`, `MEMORY`, `PERSONA`, `REFERENCE`, `PROJECTS`, `ARCHIVE`, `SKILLS`), citation edge highlighting, size-proportional nodes, and pan/zoom controls.
- **6-Month Evolution Heatmap & Diff Timeline**: 26-week purple commit heatmap, vertical timeline, and side-by-side line-numbered red/green diff viewer.
- **Temporal Facts & Recall Inspector**: Inspect fact lineage chains and run live hybrid-recall queries to inspect FTS5, Vector, HippoRAG 2 PPR scores, and graph propagation paths.

### 3. Production-Grade Agent Runtime & Ecosystem
- **Resilient `AgentLoop`**: Full JSONL event persistence, streaming reasoning + content parser, bounded exponential-backoff retries (`429 / 5xx / EOF`), 3-tier tool approval gate (`auto / ask / readonly`), turn queueing, and automatic context compaction.
- **Multi-Provider Routing**: DeepSeek, OpenAI-compatible gateways, auto-discovered local Ollama (`11434`) & LM Studio (`1234`), separate Chat / Dream / Embedding routes, and one-click latency benchmark.
- **Native MCP Manager**: Direct `@modelcontextprotocol/sdk` pool supporting `stdio` & Streamable HTTP / SSE, per-server enable toggles, `${secret:KEY}` Vault interpolation, JSON Schema viewer, and an inline Tool Test Runner.
- **Native Skills (`SKILL.md`) & Local Cron**: Multi-directory skill scanning, visual editor, `/skill` slash invocation, and persistent local Cron schedules.
- **Native macOS Experience**: Electron sidebar vibrancy (`vibrancy: "sidebar"`), opaque fullscreen fallback, `acceptFirstMouse`, native macOS menu shortcuts, hide-on-close background preservation, and active-task quit protection.

---

## Quick Start

### Prerequisites
- **Node.js >= 22.13** (Node 24+ recommended for built-in `node:sqlite` + FTS5 `trigram`)
- **Git**

### Install & Run

```bash
git clone https://github.com/DNPMBHC/Palimpsest.git
cd Palimpsest
npm install
```

#### Web Mode (Auto-restarting backend + Vite HMR)
```bash
npm run dev:web
```
Or build and serve statically on `http://127.0.0.1:4318`:
```bash
npm run build:ui
npm run serve
```

#### macOS Desktop Mode (Vite HMR + Auto-restarting Electron Main Process)
```bash
npm run dev
```

#### Package macOS `.app` & `.dmg`
```bash
npm run build:mac
```

#### Run Tests & Security Audit
```bash
npm test
npm run audit:security
```

---

## Mounting an Existing Local MemFS v2 Repository

Palimpsest is 100% compatible with MemFS v2 Markdown + Git memory trees. On first launch (or in **Settings → Mount Existing MemFS Directory**), point Palimpsest to your existing data folder containing `MEMORY.md` or `memfs/<agentId>/memory/` to mount it non-destructively while leaving all personal data strictly local.

## License

[GNU GPL v3.0](./LICENSE) — see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for dependency attributions.
