# Third-Party Notices

Palimpsest（重卷 / 叠书）is an original open-source plugin for DeepSeek Harness licensed under the **GNU General Public License v3.0 (`GPL-3.0-only`)**.

## Architectural Inspirations (Clean-Room Implementation)

All source code in this repository is written from scratch without copying proprietary or third-party application source code. Conceptual inspirations include:

- **DeepSeek Harness** (MIT License, DeepSeek AI) — Public plugin manifest (`dsh.bundle` / `dsh.client`), Cordis service extension points, and `--dsw-*` design token conventions.
- **MemFS / Letta Memory Concepts** — Git-backed Markdown memory organization and visual memory graph/history concepts.
- **HippoRAG 2** — Personalized PageRank multi-hop associative memory retrieval concepts.

## Build-Time DevDependencies

Runtime `dependencies` is intentionally empty (`{}`). The following packages are used solely at build/preview time (`devDependencies`):

- `esbuild` (MIT License)
- `react` / `react-dom` (MIT License, used only by the local standalone preview harness; provided by the host platform inside DeepSeek Harness)
