<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/branding/logo-white.png">
    <source media="(prefers-color-scheme: light)" srcset="./assets/branding/logo.png">
    <img alt="Rivets logo — stylized R formed by a rivet" src="./assets/branding/logo.png" width="180">
  </picture>
</p>

<h1 align="center">Rivets <code>riv</code></h1>

<p align="center">
  <strong>C++ for beginners. Without the build-system headache.</strong><br>
  Rivets handles the first 30 minutes of C++ setup so you can focus on writing code, not fighting <code>CMakeLists.txt</code>.
</p>

<p align="center">
  <a href="https://akash97p.github.io/rivets/"><img src="https://img.shields.io/badge/docs-website-0ea5e9?style=flat-square&logo=readthedocs&logoColor=white" alt="Docs"></a>
  <a href="https://github.com/Akash97p/rivets/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Akash97p/rivets/ci.yml?branch=main&label=CI&style=flat-square&logo=githubactions&logoColor=white" alt="CI"></a>
  <a href="https://github.com/Akash97p/rivets/actions/workflows/pages.yml"><img src="https://img.shields.io/github/actions/workflow/status/Akash97p/rivets/pages.yml?branch=main&label=Pages&style=flat-square&logo=github&logoColor=white" alt="Pages"></a>
  <a href="https://github.com/Akash97p/rivets/blob/main/LICENSE"><img src="https://img.shields.io/github/license/Akash97p/rivets?style=flat-square&color=0ea5e9" alt="License: MIT"></a>
  <a href="https://go.dev"><img src="https://img.shields.io/github/go-mod/go-version/Akash97p/rivets?style=flat-square&logo=go&logoColor=white&label=Go&color=00ADD8" alt="Go Version"></a>
  <a href="https://github.com/Akash97p/rivets/stargazers"><img src="https://img.shields.io/github/stars/Akash97p/rivets?style=flat-square&logo=github&color=181717" alt="Stars"></a>
  <a href="https://github.com/Akash97p/rivets/issues"><img src="https://img.shields.io/github/issues/Akash97p/rivets?style=flat-square&color=6366f1" alt="Issues"></a>
  <img src="https://img.shields.io/github/last-commit/Akash97p/rivets?style=flat-square&color=10b981" alt="Last Commit">
</p>

<p align="center">
  <a href="#quick-start"><strong>Quick Start</strong></a> ·
  <a href="https://akash97p.github.io/rivets/">Documentation</a> ·
  <a href="#commands-reference">CLI Reference</a> ·
  <a href="#project-structure">Structure</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

---

**Rivets** wraps standard tools like CMake and Clang/GCC in a friendly, modern CLI. It generates readable, standard CMake — you can eject anytime and keep your project.

```bash
riv doctor        # check your toolchain
riv init hello    # scaffold a project
riv run           # build & run — that's it
```

## Why Rivets?

Learning C++ is hard enough. Setting up a project shouldn't be.

| The Problem | The Rivets Way |
| :--- | :--- |
| “Where do I put my files?” | Opinionated `src/`, `lib/`, `include/` layout that scales |
| “How do I link a library?” | Drop it in `lib/` — auto-discovered and linked |
| “Why is `CMakeLists.txt` so confusing?” | We generate it. Read it, learn it, own it |
| “Works on my machine…” | Reproducible generation in `.riv/` |

> **Rivets is not a build system.** It is a *manager* for your build system. No magic. No lock-in. Just standard CMake you can take with you.

## Features

- **🩺 `riv doctor`** — Detects `clang++`/`g++`/`MSVC`, `cmake`, `ninja` with `--json` and fix hints.
- **📦 `riv init` / `riv new`** — Scaffolds `riv.toml`, `src/main.cpp`, `lib/`, `include/` with `--template full|minimal|lib` and `.clang-format`.
- **🔨 `riv build`** — Validates, generates `.riv/CMakeLists.txt`, invokes CMake with `--release`/`--debug`/`-j`/`-v`; symlinks `compile_commands.json` to root.
- **▶️ `riv run`** — Builds if needed and runs with arg forwarding; `--watch` for auto-rebuild.
- **✨ `riv fmt` / `riv check` / `riv test`** — Format, lint (`clang-tidy`), and test (`ctest`) integration.
- **📦 `riv add`/`remove`/`list`/`search` + `riv info`** — Curated local registry (no network build scripts) + project inspector.
- **🧹 `riv clean`** — Removes `.riv/build` cleanly.
- **🔒 No build scripts in packages** — Downloading a lib never runs arbitrary code.
- **📤 Eject anytime** — Keep the generated CMake and walk away.
- **🌓 Dark/Light themed docs** — System-aware theme toggle on the site (`site/components/theme-*.tsx`).

> **Dependency Management** is on the roadmap but intentionally deferred — see [Roadmap](#roadmap).

## Installation

### Go Install (recommended)

```bash
go install github.com/Akash97p/rivets/cmd/riv@latest
```

Make sure `$(go env GOPATH)/bin` is in your `PATH`.

### Build from Source

```bash
git clone https://github.com/Akash97p/rivets.git
cd rivets
go build -o riv ./cmd/riv
# move `riv` to a folder in your PATH, e.g. /usr/local/bin
```

> Pre-compiled binaries for Linux, macOS, and Windows are on the way.

<details>
<summary><strong>Verify installation</strong></summary>

```bash
riv --help
riv doctor
```

You should see compiler and CMake versions detected. Follow the hints if anything is missing.

</details>

## Quick Start

```bash
# 1. Check your toolchain
riv doctor

# 2. Create a new project
riv init hello-world
cd hello-world

# 3. Run it
riv run
# Hello from riv!
# 2 + 3 = 5
```

Edit `src/main.cpp` and run `riv run` again — incremental builds just work.

## Commands Reference

| Command | What it does | Example |
| :--- | :--- | :--- |
| `riv doctor [--json]` | Validates toolchain (clang++/g++/MSVC, cmake, ninja) with hints | `riv doctor --json` |
| `riv init <name> [--template full\|minimal\|lib] [--minimal] [--no-git]` | Scaffolds a project (also `riv new`) | `riv init myapp --template minimal` |
| `riv build [--release\|--debug] [--clean] [-j N] [-v]` | Generates CMake and compiles | `riv build --release -j 8 -v` |
| `riv run [--release] [--watch] [--no-build] [-- <args>]` | Builds (if needed) and runs, with watch mode | `riv run --watch -- --flag` |
| `riv clean` | Removes `.riv/build` (keeps config) | `riv clean` |
| `riv fmt [--check]` | Formats with `clang-format` | `riv fmt --check` |
| `riv check` | Validates layout + runs `clang-tidy` if available | `riv check` |
| `riv info [--json]` | Shows project info from `riv.toml` | `riv info --json` |
| `riv add <lib>` | Adds a curated lib from `registry.toml` / local registry | `riv add stb_image` |
| `riv remove <lib>` | Removes a lib from `lib/` / `include/` | `riv remove stb_image` |
| `riv list` | Lists installed local libs | `riv list` |
| `riv search <query>` | Searches the curated registry | `riv search image` |
| `riv test` | Runs `ctest` via CMake (`riv test -- --verbose`) | `riv test` |
| `completion [bash\|zsh\|fish]` | Generates shell completion | `riv completion bash` |

Run `riv <command> --help` for flags. Version: `riv --version` (`v0.1.0-dev`).

## Project Structure

`riv init` creates a convention-over-configuration layout:

```
myproject/
├── riv.toml           # name, version, cxx standard
├── src/
│   └── main.cpp       # entry point
├── lib/               # local libs — auto compiled & linked
│   └── graphics/
│       ├── include/graphics/
│       └── src/
├── include/           # header-only libs
│   └── utils/
└── .riv/              # generated CMake + build (gitignored)
    ├── CMakeLists.txt
    └── build/
```

**Why this layout?**

- `src/` — your app logic, clean and separate.
- `lib/` — modular code; each subfolder becomes a static lib and is linked automatically.
- `include/` — header-only utilities.
- `riv.toml` — tiny, readable manifest instead of CMake boilerplate.
- `.riv/` — keeps your root clean; all generation stays hidden.

## How It Works

```mermaid
flowchart LR
  A[riv build] --> B[Scan src/lib/include]
  B --> C[Validate layout]
  C --> D[Generate .riv/CMakeLists.txt]
  D --> E[cmake -S .riv -B .riv/build]
  E --> F[cmake --build]
```

1. **Scan** — discover `.cpp`/`.h` under `src/`, `lib/`, `include/`.
2. **Validate** — reject invalid layouts (e.g., `.cpp` in `include/`) with friendly errors.
3. **Generate** — render `internal/generator/templates/CMakeLists.txt.tmpl` with your file list.
4. **Execute** — invoke `cmake` in `.riv/`; your binary lands at `.riv/build/<name>`.

Your IDE gets `compile_commands.json` for free — VS Code / CLion IntelliSense just works.

## Philosophy

1. **Security first** — No build scripts in packages. Dependencies are data, not code execution.
2. **No lock-in** — Generated CMake is standard and human-readable. Outgrow Rivets? Take it with you.
3. **Fail loudly** — Invalid structure → precise error + how to fix it.

## Roadmap

- [x] Project scaffolding (`riv init` / `riv new` with `--template`)
- [x] CMake generator (with `.clang-format`, `compile_commands.json` symlink)
- [x] Build & Run (`--release`/`--debug`/`--clean`/`-j`/`-v`, `--watch`)
- [x] Toolchain doctor (`--json`, MSVC/clang/g++ gates)
- [x] Code quality (`riv fmt`, `riv check`, `riv test`)
- [x] Local lib registry (`add`/`remove`/`list`/`search`, `riv info`)
- [x] Docs wiki at `/docs` (Next.js + shadcn/ui + GitHub Pages)
- [ ] Native Windows & macOS support
- [ ] **Dependency management** — deferred by design (curated `stb_image` only, see [`registry.toml`](./registry.toml))

See [`PROJECT_PLAN.md`](./PROJECT_PLAN.md) and [`docs/specs/`](./docs/specs) for the full spec.

## Documentation

Full docs live at **https://akash97p.github.io/rivets/** — built with Next.js 15 + shadcn/ui and deployed via GitHub Pages.

- **Site:** `https://akash97p.github.io/rivets/` — landing + features
- **Wiki:** `https://akash97p.github.io/rivets/docs/` — beginner-friendly wiki (Getting Started, Core Concepts, all Commands, Guides, Troubleshooting)
- **Wrong URL → 404:** `https://akash97p.github.io/docs` is missing the `/rivets` prefix — use the links above.

> Pages is deployed via `.github/workflows/pages.yml` (`output: 'export'` + `basePath: '/rivets'`). If you see “There isn’t a GitHub Pages site here”, ensure **Settings → Pages → Source: GitHub Actions** is selected — the latest run at [`actions/runs`](https://github.com/Akash97p/rivets/actions) should be green.

Local preview:

```bash
cd site
npm install
npm run dev        # http://localhost:3000 (dev uses no basePath; prod is /rivets)
npm run build      # static export to out/ (also creates .nojekyll)
```

## FAQ

**Q: Why not just teach beginners CMake?**

CMake is powerful but steep. Rivets is training wheels — you write C++ immediately and learn CMake by reading what we generate.

**Q: Is this production ready?**

Not yet. Great for learning, prototyping, hobby projects. For enterprise, stick to CMake/Bazel/Conan.

**Q: Does it work with VS Code / CLion?**

Yes. We generate `compile_commands.json` via CMake, so C++ extensions get full IntelliSense.

**Q: Where is my executable?**

`.riv/build/<project_name>` — root stays clean.

**Q: Can I add existing CMake libs?**

Yes — put compiled sources in `lib/<name>/src` + headers in `lib/<name>/include/<name>/`, or header-only in `include/`.

## Contributing

We love contributions — especially from beginners!

1. Read [`CONTRIBUTING.md`](./CONTRIBUTING.md)
2. `go test ./...` and `go build -o riv ./cmd/riv`
3. `go fmt ./...` before committing
4. Open a PR against `main`

See [Good First Issues](https://github.com/Akash97p/rivets/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).

## License

MIT © AKASH P — see [`LICENSE`](./LICENSE).

## Acknowledgments

- Go team for a stellar standard library
- CMake, Clang, and GCC — the tools that power C++
- Logo & favicons in [`assets/`](./assets/branding) — the rivet-shaped **R** is Rivets' mark

---

<p align="center">
  <sub>Built with care for the next C++ beginner. If Rivets saved you 30 minutes, leave a ⭐.</sub>
</p>
