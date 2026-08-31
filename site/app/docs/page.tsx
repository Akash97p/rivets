"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import {
  Stethoscope, Rocket, FolderTree, Hammer, Play, Trash2, Sparkles, ShieldCheck, Info, PackagePlus, PackageMinus, Search, List, TestTube, Terminal, BookOpen, Layers, Cpu, Zap, FileCode2, Github, ArrowRight, Copy, Check, Menu, X, ChevronRight, Lightbulb, AlertCircle, Settings2, Wrench, Eye, ExternalLink
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ThemeToggle } from "@/components/theme-toggle"

const prefix = process.env.NODE_ENV === "production" ? "/rivets" : ""

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={async () => { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(()=>setCopied(false),1300)}}
      className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-white/10 text-white/70 hover:bg-white/15 hover:text-white transition-colors"
      aria-label="Copy"
    >
      {copied ? <Check className="h-3 w-3 text-emerald-400"/> : <Copy className="h-3 w-3"/>}
    </button>
  )
}

function CodeBlock({ code, lang = "bash" }: { code: string; lang?: string }) {
  return (
    <div className="relative group rounded-lg overflow-hidden border bg-zinc-950 dark:bg-zinc-900">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/10 bg-white/[0.04]">
        <span className="text-[11px] font-medium tracking-wide text-white/50 uppercase">{lang}</span>
        <CopyBtn text={code} />
      </div>
      <pre className="p-3.5 overflow-x-auto text-[13px] leading-relaxed text-zinc-100"><code className="font-mono">{code}</code></pre>
    </div>
  )
}

const nav = [
  { id: "intro", label: "Introduction", icon: BookOpen, group: "Getting Started" },
  { id: "install", label: "Installation", icon: Rocket, group: "Getting Started" },
  { id: "quickstart", label: "Quick Start", icon: Zap, group: "Getting Started" },
  { id: "first-project", label: "Your First Project", icon: Sparkles, group: "Getting Started" },
  { id: "why", label: "Why Rivets?", icon: Lightbulb, group: "Core Concepts" },
  { id: "structure", label: "Project Structure", icon: FolderTree, group: "Core Concepts" },
  { id: "rivtoml", label: "riv.toml Explained", icon: FileCode2, group: "Core Concepts" },
  { id: "pipeline", label: "How It Works", icon: Layers, group: "Core Concepts" },
  { id: "cmd-doctor", label: "riv doctor", icon: Stethoscope, group: "Commands" },
  { id: "cmd-init", label: "riv init / new", icon: Rocket, group: "Commands" },
  { id: "cmd-build", label: "riv build", icon: Hammer, group: "Commands" },
  { id: "cmd-run", label: "riv run", icon: Play, group: "Commands" },
  { id: "cmd-clean", label: "riv clean", icon: Trash2, group: "Commands" },
  { id: "cmd-fmt", label: "riv fmt", icon: Sparkles, group: "Commands" },
  { id: "cmd-check", label: "riv check", icon: ShieldCheck, group: "Commands" },
  { id: "cmd-info", label: "riv info", icon: Info, group: "Commands" },
  { id: "cmd-deps", label: "add / remove / list / search", icon: PackagePlus, group: "Commands" },
  { id: "cmd-test", label: "riv test", icon: TestTube, group: "Commands" },
  { id: "cmd-completion", label: "Shell Completion", icon: Terminal, group: "Commands" },
  { id: "guide-libs", label: "Adding Libraries", icon: PackagePlus, group: "Guides" },
  { id: "guide-header", label: "Header vs Compiled Libs", icon: Layers, group: "Guides" },
  { id: "guide-fmt", label: "Formatting & Linting", icon: Wrench, group: "Guides" },
  { id: "guide-watch", label: "Watch Mode", icon: Eye, group: "Guides" },
  { id: "guide-ide", label: "IDE Setup", icon: Cpu, group: "Guides" },
  { id: "guide-troubleshoot", label: "Troubleshooting", icon: AlertCircle, group: "Guides" },
  { id: "philosophy", label: "Philosophy & Roadmap", icon: Terminal, group: "More" },
]

export default function DocsPage() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [active, setActive] = useState("intro")
  const [q, setQ] = useState("")

  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id) })
    }, { rootMargin: "-20% 0px -70% 0px", threshold: 0.1 })
    nav.forEach(n => {
      const el = document.getElementById(n.id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])

  const filtered = q ? nav.filter(n => n.label.toLowerCase().includes(q.toLowerCase()) || n.group.toLowerCase().includes(q.toLowerCase())) : nav

  const groups: Record<string, typeof nav> = {}
  filtered.forEach(n => { if (!groups[n.group]) groups[n.group] = []; groups[n.group].push(n) })

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={()=>setMobileOpen(v=>!v)} className="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-md border">
              {mobileOpen ? <X className="h-4 w-4"/> : <Menu className="h-4 w-4"/>}
            </button>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-white ring-1 ring-zinc-200 dark:ring-zinc-800">
                <img src={`${prefix}/branding/logo.png`} alt="Rivets logo" className="h-8 w-8 object-contain" />
              </span>
              <span className="text-[15px] font-semibold tracking-tight">rivets</span>
              <Badge variant="secondary" className="rounded-full px-2 py-0 text-[10px]">docs</Badge>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="hidden sm:inline-flex text-sm text-muted-foreground hover:text-foreground">Home</Link>
            <a href="https://github.com/Akash97p/rivets" target="_blank" className="hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium hover:bg-accent">
              <Github className="h-3.5 w-3.5"/> GitHub
            </a>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className={`${mobileOpen ? "flex" : "hidden"} lg:flex fixed lg:sticky top-14 lg:top-14 left-0 bottom-0 lg:left-auto lg:right-auto lg:bottom-auto z-40 lg:z-auto h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-3.5rem)] w-[280px] shrink-0 flex-col border-r lg:border-0 bg-background lg:bg-transparent overflow-hidden lg:self-start`}>
            <div className="p-4 border-b lg:border lg:rounded-lg lg:mt-4 bg-card">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"/>
                <input
                  value={q}
                  onChange={e=>setQ(e.target.value)}
                  placeholder="Filter docs..."
                  className="w-full rounded-md border bg-background pl-9 pr-3 py-2 text-sm outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-5">
              {Object.entries(groups).map(([g, items]) => (
                <div key={g}>
                  <div className="px-2 py-1 text-[11px] font-semibold tracking-widest text-muted-foreground uppercase">{g}</div>
                  <div className="space-y-0.5">
                    {items.map(n => {
                      const Icon = n.icon
                      const isActive = active === n.id
                      return (
                        <a key={n.id} href={`#${n.id}`} onClick={()=>setMobileOpen(false)}
                          className={`flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm ${isActive ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-medium" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}>
                          <Icon className="h-3.5 w-3.5 shrink-0"/>
                          {n.label}
                        </a>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 border-t hidden lg:block">
              <div className="rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 p-3">
                <div className="text-xs font-semibold">New here?</div>
                <div className="text-[12px] opacity-80 mt-1">Start with Quick Start — 3 commands to your first C++ run.</div>
                <a href="#quickstart" className="mt-2 inline-flex text-xs font-medium underline underline-offset-4">Jump to Quick Start →</a>
              </div>
            </div>
          </aside>

          {/* Main */}
          <main className="flex-1 min-w-0 py-6 lg:py-8">
            {/* Hero inside docs */}
            <div className="rounded-2xl border bg-gradient-to-br from-violet-50 via-white to-cyan-50 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-900 p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="rounded-full bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">v0.1 • Early</Badge>
                <Badge variant="secondary" className="rounded-full">Beginner friendly</Badge>
                <Badge variant="outline" className="rounded-full bg-white dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-800">Go 1.25 • CMake 3.16+</Badge>
              </div>
              <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">Rivets Docs</h1>
              <p className="mt-2 max-w-2xl text-sm sm:text-[15px] leading-relaxed text-muted-foreground">
                The friendly C++ bootstrapper. This wiki covers installs, commands, project layout and pro tips — written so even if today is your Day 1 in C++, you’ll feel at home.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild size="sm" className="rounded-full"><a href="#quickstart">Get started in 60s <ArrowRight className="h-4 w-4"/></a></Button>
                <Button asChild variant="outline" size="sm" className="rounded-full bg-white dark:bg-zinc-900"><a href="#cmd-doctor"><Stethoscope className="h-4 w-4"/> Check your system</a></Button>
              </div>
            </div>

            {/* Pill stats */}
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <Card className="py-2 px-3 flex items-center gap-2"><Hammer className="h-4 w-4 text-violet-600"/><span><b>15+</b> commands</span></Card>
              <Card className="py-2 px-3 flex items-center gap-2"><FolderTree className="h-4 w-4 text-emerald-600"/><span>Convention-based</span></Card>
              <Card className="py-2 px-3 flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-blue-600"/><span>Hints, not crashes</span></Card>
              <Card className="py-2 px-3 flex items-center gap-2"><Zap className="h-4 w-4 text-amber-600"/><span>Compile DB free</span></Card>
            </div>

            {/* sections */}
            <div className="mt-8 space-y-10">

              {/* INTRO */}
              <section id="intro" className="scroll-mt-20">
                <Badge variant="secondary" className="rounded-full">Getting Started</Badge>
                <h2 className="mt-2 text-2xl font-bold tracking-tight">Introduction</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  <b>Rivets (riv)</b> removes the first 30 minutes of C++ pain: CMake boilerplate, folder linking, and “where do I put my files?”.
                  You write <code className="rounded bg-muted px-1 py-0.5">src/main.cpp</code>, Rivets generates a clean, standard CMake project in <code className="rounded bg-muted px-1 py-0.5">.riv/</code> and builds it.
                  It’s <b>not</b> a package manager (yet), it’s <b>training wheels</b> — you learn CMake by reading what we generate.
                </p>
                <div className="mt-4 grid sm:grid-cols-3 gap-3">
                  <Card><CardHeader className="pb-2"><CardTitle className="text-sm flex gap-2 items-center"><Rocket className="h-4 w-4 text-violet-600"/>For beginners</CardTitle></CardHeader><CardContent className="text-xs text-muted-foreground">Zero config. <code>riv init</code> → <code>riv run</code> and you’re coding.</CardContent></Card>
                  <Card><CardHeader className="pb-2"><CardTitle className="text-sm flex gap-2 items-center"><ShieldCheck className="h-4 w-4 text-emerald-600"/>No lock-in</CardTitle></CardHeader><CardContent className="text-xs text-muted-foreground">Generated CMake is readable. Outgrow Rivets? Take it with you.</CardContent></Card>
                  <Card><CardHeader className="pb-2"><CardTitle className="text-sm flex gap-2 items-center"><Zap className="h-4 w-4 text-amber-600"/>Fast</CardTitle></CardHeader><CardContent className="text-xs text-muted-foreground">Parallel builds, incremental compiles, <code>.riv/build</code> stays out of your way.</CardContent></Card>
                </div>
              </section>

              {/* INSTALL */}
              <section id="install" className="scroll-mt-20">
                <h2 className="text-xl font-bold tracking-tight">Installation</h2>
                <p className="mt-1 text-sm text-muted-foreground">Requires Go 1.25+ to install from source, plus a C++ compiler and CMake on your machine.</p>
                <div className="mt-3 grid lg:grid-cols-2 gap-3">
                  <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Option A — Go install (recommended)</CardTitle><CardDescription className="text-xs">Works on Linux, macOS (WSL on Windows)</CardDescription></CardHeader>
                    <CardContent>
                      <CodeBlock code={`go install github.com/Akash97p/rivets/cmd/riv@latest
riv --version
riv doctor`} />
                      <p className="mt-2 text-xs text-muted-foreground">Make sure <code className="bg-muted px-1 rounded">$(go env GOPATH)/bin</code> is in your <code className="bg-muted px-1 rounded">PATH</code>.</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Option B — From source</CardTitle><CardDescription className="text-xs">Clone and build locally</CardDescription></CardHeader>
                    <CardContent>
                      <CodeBlock code={`git clone https://github.com/Akash97p/rivets.git
cd rivets
go build -o riv ./cmd/riv
./riv --help`} />
                    </CardContent>
                  </Card>
                </div>
                <Card className="mt-3 border-amber-200 bg-amber-50/60 dark:bg-amber-950/20 dark:border-amber-900">
                  <CardContent className="pt-4 text-xs leading-relaxed">
                    <b>Prerequisites:</b> <code className="bg-white dark:bg-zinc-900 px-1 rounded border">clang++ ≥10</code> or <code className="bg-white dark:bg-zinc-900 px-1 rounded border">g++ ≥9</code> and <code className="bg-white dark:bg-zinc-900 px-1 rounded border">cmake ≥3.16</code> (3.22+ recommended). Run <code className="bg-white dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-800 px-1 rounded border">riv doctor</code> to verify. Install hints: <code className="bg-white dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-800 px-1 rounded border">sudo apt install build-essential cmake clang-format clang-tidy</code> or <code className="bg-white dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-800 px-1 rounded border">brew install llvm cmake</code>.
                  </CardContent>
                </Card>
              </section>

              {/* QUICKSTART */}
              <section id="quickstart" className="scroll-mt-20">
                <h2 className="text-xl font-bold tracking-tight">Quick Start — 60 seconds</h2>
                <Card className="mt-3">
                  <CardContent className="pt-4 space-y-3">
                    <CodeBlock code={`# 1) Check your toolchain
riv doctor

# 2) Create a project (full = with sample lib + header)
riv init hello --std c++20
cd hello

# 3) Build & run
riv build
riv run
# Hello from riv!
# 2 + 3 = 5`} />
                    <div className="flex flex-wrap gap-2 text-xs">
                      <Badge variant="secondary" className="rounded-full">Tip: riv init --minimal for a tiny hello-world</Badge>
                      <Badge variant="secondary" className="rounded-full">Tip: riv run -- --args are passed to your program</Badge>
                    </div>
                    <div className="rounded-lg border bg-muted/40 p-3 text-xs leading-relaxed">
                      <b>Edit loop:</b> change <code className="bg-white dark:bg-zinc-900 px-1 rounded border">src/main.cpp</code> and hit <code className="bg-white dark:bg-zinc-900 px-1 rounded border">riv run</code> again — incremental build, no CMake touching.
                      Try <code className="bg-white dark:bg-zinc-900 px-1 rounded border">riv run --watch</code> for auto-rebuild.
                    </div>
                  </CardContent>
                </Card>
              </section>

              {/* FIRST PROJECT */}
              <section id="first-project" className="scroll-mt-20">
                <h2 className="text-xl font-bold tracking-tight">Your First Project — Step by Step</h2>
                <div className="mt-3 grid lg:grid-cols-2 gap-3">
                  <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm">1. Make the project</CardTitle></CardHeader>
                    <CardContent className="space-y-2">
                      <CodeBlock code={`riv init mygame --template full`} />
                      <p className="text-xs text-muted-foreground">Creates <code className="bg-muted px-1 rounded">riv.toml</code>, <code className="bg-muted px-1 rounded">src/main.cpp</code>, sample lib and a <code className="bg-muted px-1 rounded">.gitignore</code> already ignoring <code className="bg-muted px-1 rounded">.riv/</code>.</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm">2. Add your code</CardTitle></CardHeader>
                    <CardContent className="space-y-2">
                      <CodeBlock lang="cpp" code={`// src/main.cpp
#include <iostream>
int main(){
  std::cout << "My game starts\\n";
}`} />
                    </CardContent>
                  </Card>
                </div>
                <Card className="mt-3">
                  <CardHeader className="pb-2"><CardTitle className="text-sm">3. Create a library (optional but encouraged)</CardTitle><CardDescription className="text-xs">Each folder in <code className="bg-muted px-1 rounded">lib/</code> becomes a static library automatically.</CardDescription></CardHeader>
                  <CardContent>
                    <CodeBlock code={`mkdir -p lib/physics/include/physics lib/physics/src
# lib/physics/include/physics/physics.h  -> int update();
# lib/physics/src/physics.cpp            -> implementation
riv build   # links automatically
`} />
                  </CardContent>
                </Card>
              </section>

              <Separator />

              {/* WHY */}
              <section id="why" className="scroll-mt-20">
                <h2 className="text-xl font-bold tracking-tight">Why Rivets?</h2>
                <div className="overflow-x-auto rounded-lg border">
                  <table className="w-full text-xs">
                    <thead className="bg-muted/50"><tr><th className="text-left p-3 font-semibold">Problem</th><th className="text-left p-3 font-semibold">Without Rivets 😵</th><th className="text-left p-3 font-semibold">With Rivets ✅</th></tr></thead>
                    <tbody className="divide-y">
                      <tr><td className="p-3 font-medium">Start a project</td><td className="p-3 text-muted-foreground">Write 40-line CMakeLists by hand</td><td className="p-3">riv init → ready</td></tr>
                      <tr><td className="p-3 font-medium">Add a library</td><td className="p-3 text-muted-foreground">Edit CMake, add_subdirectory, target_link…</td><td className="p-3">Create <code className="bg-muted px-1 rounded">lib/mylib/</code> → auto linked</td></tr>
                      <tr><td className="p-3 font-medium">IDE support</td><td className="p-3 text-muted-foreground">Configure compile_commands manually</td><td className="p-3">We symlink it to root — clangd just works</td></tr>
                      <tr><td className="p-3 font-medium">Errors</td><td className="p-3 text-muted-foreground">Cryptic CMake dump</td><td className="p-3">Friendly Hints: “move .cpp out of include/”</td></tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* STRUCTURE */}
              <section id="structure" className="scroll-mt-20">
                <h2 className="text-xl font-bold tracking-tight">Project Structure</h2>
                <div className="mt-3 grid lg:grid-cols-2 gap-3">
                  <CodeBlock lang="text" code={`mygame/
├── riv.toml              # your manifest
├── src/main.cpp          # entry point (must exist)
├── lib/                  # compiled libs → auto static libs
│  └── physics/
│     ├── include/physics/
│     │  └── physics.h
│     └── src/
│        └── physics.cpp
├── include/              # header-only libs
│  └── utils/utils.h
├── external/             # riv add deps live here
└── .riv/                 # generated CMake + build (gitignored)
   ├── CMakeLists.txt
   └── build/myapp
`} />
                  <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Folder rules (enforced)</CardTitle></CardHeader>
                    <CardContent className="text-xs leading-relaxed space-y-2 text-muted-foreground">
                      <div>• <b>src/main.cpp</b> is mandatory — it’s your executable.</div>
                      <div>• Each <b>lib/&lt;name&gt;</b> needs both <code className="bg-muted px-1 rounded">include/</code> and <code className="bg-muted px-1 rounded">src/</code>. All <code className="bg-muted px-1 rounded">.cpp</code> under <code className="bg-muted px-1 rounded">src/</code> (recursive) are compiled.</div>
                      <div>• <b>include/</b> is header-only — no <code className="bg-muted px-1 rounded">.cpp</code> allowed (we error with a Hint).</div>
                      <div>• No symlinks — security policy.</div>
                      <div>• No spaces in lib names.</div>
                      <div className="rounded-md bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 p-2">💡 Pro tip: put shared helpers in <code className="bg-white dark:bg-zinc-900 px-1 rounded">include/</code>, heavy modules in <code className="bg-white dark:bg-zinc-900 px-1 rounded">lib/</code>.</div>
                    </CardContent>
                  </Card>
                </div>
              </section>

              {/* RIVTOML */}
              <section id="rivtoml" className="scroll-mt-20">
                <h2 className="text-xl font-bold tracking-tight">riv.toml Explained</h2>
                <p className="mt-1 text-xs text-muted-foreground">Tiny, human manifest — alternative to CMake boilerplate.</p>
                <div className="mt-3 grid lg:grid-cols-2 gap-3">
                  <CodeBlock lang="toml" code={`name = "mygame"
version = "0.1.0"
standard = "c++20"

[build]
warnings = "all"

[dependencies]
stb_image = "2.28"
`} />
                  <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Fields</CardTitle></CardHeader>
                    <CardContent className="text-xs leading-relaxed space-y-1.5">
                      <div><code className="bg-muted px-1 rounded">name</code> — binary name + project folder.</div>
                      <div><code className="bg-muted px-1 rounded">standard</code> — <code>c++17</code> | <code>c++20</code> | <code>c++23</code> (validated).</div>
                      <div><code className="bg-muted px-1 rounded">[build]</code> — for future flags (warnings, sanitize).</div>
                      <div><code className="bg-muted px-1 rounded">[dependencies]</code> — added by <code className="bg-muted px-1 rounded">riv add</code>; lock details live in <code className="bg-muted px-1 rounded">riv.lock</code>.</div>
                      <Separator className="my-2"/>
                      <div className="text-muted-foreground">Change <code className="bg-muted px-1 rounded">standard</code> to <code className="bg-muted px-1 rounded">c++23</code> and rebuild — we generate <code className="bg-muted px-1 rounded">CMAKE_CXX_STANDARD 23</code> for you.</div>
                    </CardContent>
                  </Card>
                </div>
              </section>

              {/* PIPELINE */}
              <section id="pipeline" className="scroll-mt-20">
                <h2 className="text-xl font-bold tracking-tight">How It Works</h2>
                <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <Badge className="rounded-full">riv build</Badge> <ChevronRight className="h-3 w-3"/> <Badge variant="secondary" className="rounded-full">Scan</Badge> <ChevronRight className="h-3 w-3"/> <Badge variant="secondary" className="rounded-full">Validate</Badge> <ChevronRight className="h-3 w-3"/> <Badge variant="secondary" className="rounded-full">Generate .riv/CMakeLists.txt</Badge> <ChevronRight className="h-3 w-3"/> <Badge variant="secondary" className="rounded-full">cmake configure + build</Badge>
                </div>
                <Card className="mt-3">
                  <CardContent className="pt-4 text-xs leading-relaxed space-y-2">
                    <div>1. <b>Scan</b> — walks <code className="bg-muted px-1 rounded">src/</code>, <code className="bg-muted px-1 rounded">lib/*/src</code> (recursive), <code className="bg-muted px-1 rounded">include/</code>, <code className="bg-muted px-1 rounded">external/</code>.</div>
                    <div>2. <b>Validate</b> — rejects <code className="bg-muted px-1 rounded">.cpp</code> in <code className="bg-muted px-1 rounded">include/</code>, spaces/symlinks, missing <code className="bg-muted px-1 rounded">src/main.cpp</code> with friendly Hints.</div>
                    <div>3. <b>Generate</b> — renders <code className="bg-muted px-1 rounded">internal/generator/templates/CMakeLists.txt.tmpl</code> with file lists.</div>
                    <div>4. <b>Execute</b> — <code className="bg-muted px-1 rounded">cmake -S .riv -B .riv/build -DCMAKE_BUILD_TYPE=Release|Debug</code> → <code className="bg-muted px-1 rounded">cmake --build</code>. Binary lands at <code className="bg-muted px-1 rounded">.riv/build/&lt;name&gt;</code>. We also symlink <code className="bg-muted px-1 rounded">compile_commands.json</code> to root for clangd.</div>
                  </CardContent>
                </Card>
              </section>

              <Separator />

              {/* COMMANDS */}
              <div className="rounded-xl border bg-zinc-900 text-white dark:bg-zinc-900 p-4">
                <div className="text-sm font-bold">Commands — your daily toolkit</div>
                <div className="text-xs opacity-70">Each card shows what/why/flags/examples. Copy-paste friendly.</div>
              </div>

              {/* DOCTOR */}
              <section id="cmd-doctor" className="scroll-mt-20">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Stethoscope className="h-5 w-5 text-emerald-600"/>riv doctor <Badge variant="secondary" className="rounded-full ml-1 text-[10px]">first run</Badge> <Badge variant="outline" className="rounded-full text-[10px] ml-auto">--json</Badge></CardTitle>
                    <CardDescription>Diagnose your C++ toolchain and get OS-specific install hints.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <CodeBlock code={`riv doctor
riv doctor --json | jq`} />
                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                      <div className="rounded-lg border bg-muted/30 p-3">
                        <div className="font-semibold">Checks</div>
                        <ul className="mt-1 list-disc pl-4 space-y-1 text-muted-foreground">
                          <li>OS: Linux native / macOS experimental / Windows WSL hint</li>
                          <li>Compiler: clang++ → g++ → cl, version ≥ clang 10 / gcc 9</li>
                          <li>CMake: ≥3.16 (warn if &lt;3.22)</li>
                          <li>Build test: compiles a hello.cpp</li>
                        </ul>
                      </div>
                      <div className="rounded-lg border bg-muted/30 p-3">
                        <div className="font-semibold">Pro tips</div>
                        <ul className="mt-1 list-disc pl-4 space-y-1 text-muted-foreground">
                          <li>Run this first on a new laptop.</li>
                          <li><code className="bg-white dark:bg-zinc-900 px-1 rounded">--json</code> is great for CI: fails the job if Ready=false.</li>
                          <li>If it says “Not found”, copy the Hint line.</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </section>

              {/* INIT */}
              <section id="cmd-init" className="scroll-mt-20">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Rocket className="h-5 w-5 text-violet-600"/>riv init / riv new <Badge variant="secondary" className="rounded-full ml-1">scaffold</Badge></CardTitle>
                    <CardDescription>Create a new project. <code>new</code> is an alias.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <CodeBlock code={`riv init myapp --std c++20
riv init myapp --template minimal      # no sample lib
riv init myapp --minimal --no-git
riv new myapp --std c++23                # same as init`} />
                    <div className="overflow-x-auto rounded-lg border">
                      <table className="w-full text-xs">
                        <thead className="bg-muted/50"><tr><th className="text-left p-2">Flag</th><th className="text-left p-2">Default</th><th className="text-left p-2">Notes</th></tr></thead>
                        <tbody className="divide-y">
                          <tr><td className="p-2 font-mono">--std</td><td className="p-2">c++20</td><td className="p-2">c++17/20/23 validated, normalized to “20” for CMake</td></tr>
                          <tr><td className="p-2 font-mono">--template</td><td className="p-2">full</td><td className="p-2">full (with lib/sample + utils) / minimal / lib</td></tr>
                          <tr><td className="p-2 font-mono">--minimal</td><td className="p-2">false</td><td className="p-2">Shorthand for --template minimal — tiny hello-world</td></tr>
                          <tr><td className="p-2 font-mono">--no-git</td><td className="p-2">false</td><td className="p-2">Skip git init</td></tr>
                        </tbody>
                      </table>
                    </div>
                    <div className="rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 p-3 text-xs">⚠️ Name must be <code className="bg-white dark:bg-zinc-900 px-1 rounded border">^[a-zA-Z0-9_-]+$</code> — no spaces/slashes. Directory must not already exist.</div>
                  </CardContent>
                </Card>
              </section>

              {/* BUILD */}
              <section id="cmd-build" className="scroll-mt-20">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Hammer className="h-5 w-5 text-zinc-900 dark:text-white"/>riv build <Badge variant="outline" className="rounded-full ml-auto">--release / --clean / -j / -v</Badge></CardTitle>
                    <CardDescription>Generate CMake and compile. Smart about caching.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <CodeBlock code={`riv build
riv build --release -j 8
riv build --clean --verbose
riv build --debug --clean`} />
                    <div className="overflow-x-auto rounded-lg border">
                      <table className="w-full text-xs">
                        <thead className="bg-muted/50"><tr><th className="text-left p-2">Flag</th><th className="text-left p-2">What</th></tr></thead>
                        <tbody className="divide-y">
                          <tr><td className="p-2 font-mono">-j, --jobs</td><td className="p-2">Parallel jobs (default: CPU cores)</td></tr>
                          <tr><td className="p-2 font-mono">--release</td><td className="p-2">CMAKE_BUILD_TYPE=Release (optimized)</td></tr>
                          <tr><td className="p-2 font-mono">--debug</td><td className="p-2">Debug (default)</td></tr>
                          <tr><td className="p-2 font-mono">--clean</td><td className="p-2">Remove .riv before build</td></tr>
                          <tr><td className="p-2 font-mono">-v, --verbose</td><td className="p-2">Show cmake / build logs</td></tr>
                        </tbody>
                      </table>
                    </div>
                    <div className="rounded-lg border bg-muted/30 p-3 text-xs">
                      <b>Beginner note:</b> You never edit <code className="bg-white dark:bg-zinc-900 px-1 rounded border">.riv/CMakeLists.txt</code> — edit your <code className="bg-white dark:bg-zinc-900 px-1 rounded border">.cpp</code> files and rebuild. Binary goes to <code className="bg-white dark:bg-zinc-900 px-1 rounded border">.riv/build/&lt;name&gt;</code>. We also symlink <code className="bg-white dark:bg-zinc-900 px-1 rounded border">compile_commands.json</code> to the root so VS Code / CLion IntelliSense just works.
                    </div>
                  </CardContent>
                </Card>
              </section>

              {/* RUN */}
              <section id="cmd-run" className="scroll-mt-20">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Play className="h-5 w-5 text-emerald-600"/>riv run <Badge variant="secondary" className="rounded-full ml-1">build+run</Badge> <Badge variant="outline" className="rounded-full ml-auto">--watch</Badge></CardTitle>
                    <CardDescription>Builds if needed, then runs your binary and forwards args.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <CodeBlock code={`riv run
riv run -- --my-flag hello    # args after -- go to your program
riv run --no-build            # skip build, just run
riv run --release             # build Release then run
riv run --watch               # auto-rebuild on save`} />
                    <div className="rounded-lg border bg-muted/30 p-3 text-xs">
                      <b>Watch mode</b> polls <code className="bg-white dark:bg-zinc-900 px-1 rounded border">src/</code>, <code className="bg-white dark:bg-zinc-900 px-1 rounded border">lib/</code>, <code className="bg-white dark:bg-zinc-900 px-1 rounded border">include/</code> for <code className="bg-white dark:bg-zinc-900 px-1 rounded border">.cpp/.h/.hpp</code> changes and re-runs. Great for live tweaking. Ctrl+C to stop.
                    </div>
                  </CardContent>
                </Card>
              </section>

              {/* CLEAN */}
              <section id="cmd-clean" className="scroll-mt-20">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Trash2 className="h-5 w-5"/>riv clean</CardTitle>
                    <CardDescription>Wipe build artifacts, keep your source.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <CodeBlock code={`riv clean
riv build --clean   # clean + build in one go`} />
                    <p className="text-xs text-muted-foreground">Deletes <code className="bg-muted px-1 rounded">.riv/</code> and the <code className="bg-muted px-1 rounded">compile_commands.json</code> symlink. Use when CMake cache feels stale.</p>
                  </CardContent>
                </Card>
              </section>

              {/* FMT */}
              <section id="cmd-fmt" className="scroll-mt-20">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-violet-600"/>riv fmt <Badge variant="outline" className="rounded-full ml-auto">--check</Badge></CardTitle>
                    <CardDescription>Format all C++ files with clang-format.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <CodeBlock code={`riv fmt              # format in place
riv fmt --check      # CI mode: fail if not formatted`} />
                    <p className="text-xs text-muted-foreground">Walks <code className="bg-muted px-1 rounded">src/</code>, <code className="bg-muted px-1 rounded">lib/</code>, <code className="bg-muted px-1 rounded">include/</code>. We ship a default <code className="bg-muted px-1 rounded">.clang-format</code> (Google, 4 spaces, 100 cols) at <code className="bg-muted px-1 rounded">riv init</code>. Customize it — we respect yours.</p>
                    <div className="rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 p-2 text-xs">Needs <code className="bg-white dark:bg-zinc-900 px-1 rounded border">clang-format</code> in PATH. Hint: <code className="bg-white dark:bg-zinc-900 px-1 rounded border">sudo apt install clang-format</code>.</div>
                  </CardContent>
                </Card>
              </section>

              {/* CHECK */}
              <section id="cmd-check" className="scroll-mt-20">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-blue-600"/>riv check</CardTitle>
                    <CardDescription>Lint without building — validates layout + runs clang-tidy if available.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <CodeBlock code={`riv check`} />
                    <p className="text-xs text-muted-foreground">Always validates <code className="bg-muted px-1 rounded">src/main.cpp</code>, lib layout, no .cpp in include/, no symlinks, riv.toml fields. If <code className="bg-muted px-1 rounded">.riv/build/compile_commands.json</code> exists and <code className="bg-muted px-1 rounded">clang-tidy</code> is installed, it also lints — otherwise it tells you to run <code className="bg-muted px-1 rounded">riv build</code> first. Perfect pre-commit.</p>
                  </CardContent>
                </Card>
              </section>

              {/* INFO */}
              <section id="cmd-info" className="scroll-mt-20">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Info className="h-5 w-5 text-blue-600"/>riv info <Badge variant="outline" className="rounded-full ml-auto">--json</Badge></CardTitle>
                    <CardDescription>Debug helper — see what Rivets discovered.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <CodeBlock code={`riv info
riv info --json | jq`} />
                    <p className="text-xs text-muted-foreground">Prints project <code className="bg-muted px-1 rounded">name / version / standard</code>, <code className="bg-muted px-1 rounded">main</code> entry, every lib with its source count, include dirs and external deps. Use when “it builds on my machine” and you want to see what scan found vs what you expected.</p>
                  </CardContent>
                </Card>
              </section>

              {/* DEPS */}
              <section id="cmd-deps" className="scroll-mt-20">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><PackagePlus className="h-5 w-5 text-emerald-600"/>Dependencies — add / remove / list / search</CardTitle>
                    <CardDescription>Curated, offline-friendlyRegistry. Dependencies are vendored into <code className="bg-muted px-1 rounded">external/</code> and locked in <code className="bg-muted px-1 rounded">riv.lock</code> with SHA256.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <CodeBlock code={`riv search                # list all packages
riv search stb           # filter
riv add stb_image        # -> external/stb_image/ + riv.toml + riv.lock
riv list                 # show what's installed
riv remove stb_image`} />
                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                      <div className="rounded-lg border bg-muted/30 p-3">
                        <div className="font-semibold">How it works</div>
                        <ul className="mt-1 list-disc pl-4 space-y-1 text-muted-foreground">
                          <li>Finds <code className="bg-white dark:bg-zinc-900 px-1 rounded">registry.toml</code> (repo or project root).</li>
                          <li>Clones to <code className="bg-white dark:bg-zinc-900 px-1 rounded">~/.cache/riv/repos/&lt;pkg&gt;</code>, checks out commit.</li>
                          <li>Copies listed <code className="bg-white dark:bg-zinc-900 px-1 rounded">include</code> files to <code className="bg-white dark:bg-zinc-900 px-1 rounded">external/&lt;pkg&gt;</code>.</li>
                          <li>Writes <code className="bg-white dark:bg-zinc-900 px-1 rounded">riv.lock</code> with SHA256 checksums.</li>
                        </ul>
                      </div>
                      <div className="rounded-lg border bg-muted/30 p-3">
                        <div className="font-semibold">Beginner tip</div>
                        <ul className="mt-1 list-disc pl-4 space-y-1 text-muted-foreground">
                          <li>We auto-add <code className="bg-white dark:bg-zinc-900 px-1 rounded">../external</code> to your CMake includes — just <code className="bg-white dark:bg-zinc-900 px-1 rounded">#include "stb_image.h"</code>.</li>
                          <li><code className="bg-white dark:bg-zinc-900 px-1 rounded">riv search</code> without a query lists everything — great to browse.</li>
                          <li>Deps are <b>data, not code execution</b> — no build-script surprises (philosophy).</li>
                        </ul>
                      </div>
                    </div>
                    <div className="rounded-lg border bg-amber-50 dark:bg-amber-950/20 p-3 text-xs">
                      <b>Registry today:</b> <code className="bg-white dark:bg-zinc-900 px-1 rounded border">stb_image 2.28 (header-only)</code> from <code className="bg-white dark:bg-zinc-900 px-1 rounded border">nothings/stb</code>. We keep it tiny on purpose; expansion is roadmapped but deferred while core stabilizes.
                    </div>
                  </CardContent>
                </Card>
              </section>

              {/* TEST */}
              <section id="cmd-test" className="scroll-mt-20">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><TestTube className="h-5 w-5 text-violet-600"/>riv test</CardTitle>
                    <CardDescription>Runs CTest if your build registered tests.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <CodeBlock code={`riv test
riv test --verbose
ctest --test-dir .riv/build --output-on-failure   # same thing manually`} />
                    <p className="text-xs text-muted-foreground">Needs a build that calls <code className="bg-muted px-1 rounded">enable_testing() / add_test()</code>. If no tests are registered, we print a helpful hint instead of failing. Perfect for the upcoming “Test runner integration” milestone.</p>
                  </CardContent>
                </Card>
              </section>

              {/* COMPLETION */}
              <section id="cmd-completion" className="scroll-mt-20">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Terminal className="h-5 w-5"/>Shell Completion</CardTitle>
                    <CardDescription>Autocomplete for bash / zsh / fish / PowerShell — powered by Cobra.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <CodeBlock code={`# Bash (add to ~/.bashrc)
source <(riv completion bash)

# Zsh
riv completion zsh > "\${fpath[1]}/_riv"

# Fish
riv completion fish | source

# PowerShell
riv completion powershell | Out-String | Invoke-Expression`} />
                  </CardContent>
                </Card>
              </section>

              <Separator />

              {/* GUIDES */}
              <section id="guide-libs" className="scroll-mt-20">
                <h2 className="text-xl font-bold tracking-tight">Guides</h2>
                <h3 className="mt-4 font-semibold text-sm flex items-center gap-2"><PackagePlus className="h-4 w-4"/>Adding a Local Library (the Rivets way)</h3>
                <CodeBlock code={`# 1. Create the folders
mkdir -p lib/net/include/net lib/net/src

# 2. Add header + source
# lib/net/include/net/net.h
# lib/net/src/net.cpp

# 3. Just build — it auto-links
riv build
# CMake got: add_library(net ../lib/net/src/net.cpp)
#            target_include_directories(net PUBLIC ../lib/net/include)
#            target_link_libraries(myapp PRIVATE net)`} />
                <p className="mt-2 text-xs text-muted-foreground">No <code className="bg-muted px-1 rounded">riv.toml</code> edits needed. Delete the folder to remove it.</p>
              </section>

              <section id="guide-header" className="scroll-mt-20">
                <h3 className="font-semibold text-sm">Header-only vs Compiled — which folder?</h3>
                <div className="mt-2 grid sm:grid-cols-2 gap-3 text-xs">
                  <Card className="border-emerald-200"><CardHeader className="pb-2"><CardTitle className="text-xs">Header-only → <code>include/</code></CardTitle></CardHeader><CardContent className="text-muted-foreground">Single <code>.h/.hpp</code> files, no <code>.cpp</code>. Example: <code className="bg-muted px-1 rounded">include/utils/utils.h</code> with <code>inline</code> funcs. Auto on include path.</CardContent></Card>
                  <Card className="border-violet-200"><CardHeader className="pb-2"><CardTitle className="text-xs">Compiled → <code>lib/&lt;name&gt;</code></CardTitle></CardHeader><CardContent className="text-muted-foreground"><code>include/&lt;name&gt;/</code> headers + <code>src/</code> sources → builds a static lib and links to your exe.</CardContent></Card>
                </div>
              </section>

              <section id="guide-fmt" className="scroll-mt-20">
                <h3 className="font-semibold text-sm flex gap-2 items-center"><Wrench className="h-4 w-4"/>Formatting & Linting</h3>
                <Card className="mt-2"><CardContent className="pt-4 space-y-2 text-xs leading-relaxed">
                  <div><b>Format:</b> <code className="bg-muted px-1 rounded">riv fmt</code> uses your <code className="bg-muted px-1 rounded">.clang-format</code> if present, else our default (Google, 100 cols). Add <code className="bg-muted px-1 rounded">riv fmt --check</code> to CI.</div>
                  <div><b>Lint:</b> <code className="bg-muted px-1 rounded">riv check</code> validates layout always; with <code className="bg-muted px-1 rounded">compile_commands.json</code> + <code className="bg-muted px-1 rounded">clang-tidy</code> it lints deeply.</div>
                </CardContent></Card>
              </section>

              <section id="guide-watch" className="scroll-mt-20">
                <h3 className="font-semibold text-sm flex gap-2 items-center"><Eye className="h-4 w-4"/>Watch Mode</h3>
                <p className="mt-1 text-xs text-muted-foreground">Want instant feedback while tweaking? </p>
                <CodeBlock code={`riv run --watch
# edit src/main.cpp → save → auto rebuild + rerun
# Ctrl+C to exit`} />
              </section>

              <section id="guide-ide" className="scroll-mt-20">
                <h3 className="font-semibold text-sm flex gap-2 items-center"><Cpu className="h-4 w-4"/>IDE Setup — VS Code & CLion</h3>
                <div className="mt-2 grid sm:grid-cols-2 gap-3">
                  <Card><CardHeader className="pb-2"><CardTitle className="text-xs">VS Code</CardTitle></CardHeader><CardContent className="text-xs text-muted-foreground space-y-1">
                    <div>Install C/C++ (Microsoft) extension.</div>
                    <div>We symlink <code className="bg-muted px-1 rounded">.riv/build/compile_commands.json</code> → <code className="bg-muted px-1 rounded">./compile_commands.json</code> — IntelliSense just works after <code className="bg-muted px-1 rounded">riv build</code>.</div>
                  </CardContent></Card>
                  <Card><CardHeader className="pb-2"><CardTitle className="text-xs">CLion</CardTitle></CardHeader><CardContent className="text-xs text-muted-foreground space-y-1">
                    <div>Open the project folder → CLion imports the generated <code className="bg-muted px-1 rounded">.riv/CMakeLists.txt</code> automatically.</div>
                    <div>Mark <code className="bg-muted px-1 rounded">.riv/</code> as excluded if you like.</div>
                  </CardContent></Card>
                </div>
              </section>

              <section id="guide-troubleshoot" className="scroll-mt-20">
                <h3 className="font-semibold text-sm flex gap-2 items-center"><AlertCircle className="h-4 w-4 text-amber-600"/>Troubleshooting</h3>
                <div className="mt-2 space-y-2">
                  {[
                    { q: "missing entry point: src/main.cpp", a: "You deleted or renamed src/main.cpp — restore it or run riv init in a fresh dir." },
                    { q: "riv.toml: unsupported standard", a: "Use standard = \"c++17\" / \"c++20\" / \"c++23\" (quotes matter, TOML)." },
                    { q: "found .cpp file in include directory", a: "Move that .cpp to lib/<name>/src/. include/ is header-only by design." },
                    { q: "binary not found at .riv/build/...", a: "Run riv build first. If it still fails, check the build log above — likely a compiler error." },
                    { q: "clang-format not found", a: "sudo apt install clang-format  |  brew install clang-format" },
                    { q: "symlink not allowed", a: "Copy the file instead of symlinking — Rivets blocks symlinks for security." },
                  ].map(item => (
                    <Card key={item.q}><CardContent className="pt-3"><div className="text-xs font-mono font-semibold">{item.q}</div><div className="text-xs text-muted-foreground mt-1">{item.a}</div></CardContent></Card>
                  ))}
                </div>
              </section>

              <Separator />

              <section id="philosophy" className="scroll-mt-20">
                <h2 className="text-xl font-bold tracking-tight">Philosophy & Roadmap</h2>
                <div className="mt-3 grid sm:grid-cols-3 gap-3">
                  <Card><CardHeader className="pb-2"><CardTitle className="text-sm flex gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600"/>Security first</CardTitle></CardHeader><CardContent className="text-xs text-muted-foreground">Deps are vendored data, not code execution. No build-script surprises.</CardContent></Card>
                  <Card><CardHeader className="pb-2"><CardTitle className="text-sm flex gap-2"><ExternalLink className="h-4 w-4 text-blue-600"/>No lock-in</CardTitle></CardHeader><CardContent className="text-xs text-muted-foreground">Generated CMake is standard. Outgrow us? Copy .riv/CMakeLists.txt and go.</CardContent></Card>
                  <Card><CardHeader className="pb-2"><CardTitle className="text-sm flex gap-2"><AlertCircle className="h-4 w-4 text-amber-600"/>Fail loudly</CardTitle></CardHeader><CardContent className="text-xs text-muted-foreground">Invalid layout → precise message + Hint. No silent breakage.</CardContent></Card>
                </div>
                <Card className="mt-4">
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Roadmap</CardTitle></CardHeader>
                  <CardContent className="text-xs leading-relaxed">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="secondary" className="rounded-full bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100">✓ init / build / run</Badge>
                      <Badge variant="secondary" className="rounded-full bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100">✓ doctor / clean / fmt / check / info</Badge>
                      <Badge variant="secondary" className="rounded-full bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100">✓ add/remove/list/search (curated)</Badge>
                      <Badge variant="secondary" className="rounded-full">○ Native Windows</Badge>
                      <Badge variant="secondary" className="rounded-full">○ macOS native</Badge>
                      <Badge variant="secondary" className="rounded-full">○ Test runner (ctest wired, deeper later)</Badge>
                      <Badge variant="outline" className="rounded-full">⏸ Dependency mgmt expansion — deferred</Badge>
                    </div>
                    <div className="mt-3 text-muted-foreground">We keep the registry tiny today on purpose while core stabilizes. Follow <a href="https://github.com/Akash97p/rivets" className="underline underline-offset-4">GitHub</a> for releases.</div>
                  </CardContent>
                </Card>
                <Card className="mt-3">
                  <CardContent className="pt-4 flex flex-wrap gap-2">
                    <Button asChild size="sm" className="rounded-full"><a href="https://github.com/Akash97p/rivets/blob/main/CONTRIBUTING.md" target="_blank">Contributing guide <ExternalLink className="h-3 w-3"/></a></Button>
                    <Button asChild variant="outline" size="sm" className="rounded-full bg-white dark:bg-zinc-900"><a href="https://github.com/Akash97p/rivets/issues" target="_blank">Open an issue</a></Button>
                  </CardContent>
                </Card>
              </section>

              <div className="rounded-xl border bg-muted/30 p-4 text-center text-xs text-muted-foreground">
                Built for the next C++ beginner. If Rivets saved you 30 minutes, leave a <a href="https://github.com/Akash97p/rivets" className="underline">⭐ on GitHub</a>.
              </div>

            </div>
          </main>
        </div>
      </div>

      {/* mobile overlay */}
      {mobileOpen && <div onClick={()=>setMobileOpen(false)} className="fixed inset-0 bg-black/20 backdrop-blur-sm lg:hidden z-30"/>}
    </div>
  )
}
