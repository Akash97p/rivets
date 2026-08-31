"use client"

import Link from "next/link"
import { useState } from "react"
import {
  Stethoscope,
  PackagePlus,
  Hammer,
  Play,
  ShieldCheck,
  Layers,
  FolderTree,
  Zap,
  Lock,
  ArrowRight,
  Github,
  ExternalLink,
  Copy,
  Check,
  Terminal,
  BookOpen,
  Sparkles,
  ChevronRight,
  Cpu,
  FileCode2,
  GitBranch,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ThemeToggle } from "@/components/theme-toggle"

const prefix = process.env.NODE_ENV === "production" ? "/rivets" : ""

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 1400)
      }}
      className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-white/10 text-white/70 hover:bg-white/15 hover:text-white transition-colors"
      aria-label="Copy"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  )
}

export default function Page() {
  const [tab, setTab] = useState<"go" | "source">("go")
  const [copiedInstall, setCopiedInstall] = useState(false)
  const installCmd = tab === "go" ? "go install github.com/Akash97p/rivets/cmd/riv@latest" : "git clone https://github.com/Akash97p/rivets.git && cd rivets && go build -o riv ./cmd/riv"

  return (
    <div className="min-h-screen bg-background">
      {/* NAV */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="#" className="flex items-center gap-2.5">
            <span className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-white ring-1 ring-zinc-200 dark:ring-zinc-800">
              <img src={`${prefix}/branding/logo.png`} alt="Rivets logo" className="h-8 w-8 object-contain" />
              <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500 border-2 border-white" />
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-foreground">rivets</span>
            <Badge variant="secondary" className="hidden sm:inline-flex ml-1 rounded-full px-2 py-0 text-[10px] font-medium tracking-wide">v0.1 • early</Badge>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#structure" className="hover:text-foreground">Structure</a>
            <Link href="/docs" className="hover:text-foreground">Docs</Link>
          </nav>
          <div className="flex items-center gap-2">
            <a
              href="https://github.com/Akash97p/rivets"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium hover:bg-accent hover:text-accent-foreground"
            >
              <Github className="h-3.5 w-3.5" /> GitHub
              <span className="hidden lg:inline-flex items-center gap-1 ml-1 rounded-full bg-zinc-900 px-1.5 py-0.5 text-[10px] font-semibold text-white">★ Star</span>
            </a>
            <ThemeToggle />
            <Button asChild size="sm" className="rounded-full h-8">
              <a href="#quickstart">
                Get started <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </Button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-[0.04] dark:opacity-[0.08]" />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-50 via-transparent to-transparent dark:from-zinc-900/40 dark:via-transparent dark:to-transparent" />
        <div className="absolute -top-28 left-1/2 h-[420px] w-[880px] -translate-x-1/2 rounded-full bg-gradient-to-r from-violet-200 via-cyan-200 to-emerald-200 opacity-30 blur-[80px] dark:opacity-20 dark:from-violet-900/30 dark:via-cyan-900/20 dark:to-emerald-900/20" />

        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 sm:py-14 md:grid-cols-[1.05fr_0.95fr] md:items-center lg:py-20">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border bg-card px-2.5 py-1 text-xs shadow-sm">
              <span className="inline-flex h-5 items-center rounded-full bg-zinc-900 px-2 text-[10px] font-semibold tracking-widest text-white">NEW</span>
              <span className="text-muted-foreground">C++ for beginners — without CMake pain</span>
              <ChevronRight className="h-3 w-3 text-muted-foreground/60" />
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[48px] lg:leading-[1.05]">
              The friendly
              <span className="relative inline-block px-2">
                <span className="relative z-10 bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-transparent dark:from-violet-400 dark:to-cyan-400">C++ bootstrapper</span>
              </span>
              <br />
              you’ve been waiting for.
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-7 text-muted-foreground sm:text-base">
              <strong className="font-semibold text-foreground">Rivets</strong> handles the first 30 minutes of setting up a C++ project so you can focus on writing code, not fighting <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-xs text-white dark:bg-zinc-800">CMakeLists.txt</code>. Wraps CMake + Clang/GCC in a modern, forgiving CLI.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full px-6">
                <a href="#quickstart">
                  <Sparkles className="h-4 w-4" /> riv init in 30s
                </a>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full bg-white text-zinc-900 hover:bg-zinc-100 hover:text-zinc-900 border-zinc-200 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 dark:border-zinc-200">
                <a href="https://github.com/Akash97p/rivets" target="_blank">
                  <Github className="h-4 w-4" /> View source
                </a>
              </Button>
              <span className="inline-flex items-center gap-2 text-xs text-zinc-500 self-center">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                MIT • Go 1.23+ • Linux
              </span>
            </div>

            <div className="mt-6 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> No build scripts in packages
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 text-muted-foreground">
                <Layers className="h-3.5 w-3.5 text-violet-600" /> Standard CMake eject
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 text-muted-foreground">
                <Zap className="h-3.5 w-3.5 text-amber-600" /> Zero config
              </span>
            </div>

            {/* tiny stats */}
            <div className="mt-8 grid max-w-md grid-cols-3 gap-3 text-center">
              {[
                { k: "Time to hello", v: "< 1 min" },
                { k: "Commands", v: "4" },
                { k: "Lock-in", v: "0" },
              ].map((s) => (
                <div key={s.k} className="rounded-xl border bg-card p-3">
                  <div className="text-base font-bold tracking-tight text-foreground">{s.v}</div>
                  <div className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">{s.k}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Terminal */}
          <div className="relative">
            <div className="absolute -inset-3 rounded-[20px] bg-gradient-to-br from-violet-600/20 via-cyan-500/20 to-emerald-500/20 blur-xl" />
            <div className="relative overflow-hidden rounded-2xl border bg-zinc-950 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-red-500/90" />
                  <span className="h-3 w-3 rounded-full bg-yellow-500/90" />
                  <span className="h-3 w-3 rounded-full bg-green-500/90" />
                </div>
                <div className="flex items-center gap-2 text-xs text-white/60">
                  <Terminal className="h-3.5 w-3.5" /> zsh — riv
                </div>
                <div className="h-6 w-16 rounded-md bg-white/5" />
              </div>

              <div className="space-y-3 p-4 font-mono text-[13px] leading-6">
                <div className="flex gap-2">
                  <span className="text-zinc-500">$</span>
                  <span className="text-white">riv doctor</span>
                </div>
                <div className="rounded-lg bg-white/[0.06] px-3 py-2 text-xs leading-6 text-zinc-300">
                  <div className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-400" /> clang++ 17.0.6 <span className="text-white/40">/usr/bin/clang++</span></div>
                  <div className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-400" /> cmake 3.28.1 <span className="text-white/40">/usr/bin/cmake</span></div>
                  <div className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-400" /> ninja 1.11.1</div>
                  <div className="mt-1 text-emerald-300">✔ All good — you can build.</div>
                </div>

                <div className="flex gap-2 pt-1">
                  <span className="text-zinc-500">$</span>
                  <span className="text-white">riv init hello-world</span>
                </div>
                <div className="text-xs text-zinc-400">
                  <div>created <span className="text-white">hello-world/riv.toml</span></div>
                  <div>created <span className="text-white">hello-world/src/main.cpp</span></div>
                  <div>created <span className="text-white">hello-world/lib/.keep</span> <span className="text-white/40">+ include/.keep</span></div>
                </div>

                <div className="flex gap-2">
                  <span className="text-zinc-500">$</span>
                  <span className="text-white">riv run</span>
                </div>
                <div className="rounded-lg bg-white/[0.06] px-3 py-2 text-xs">
                  <div className="text-white/60">$ cmake -S .riv -B .riv/build — <span className="text-white">generated</span></div>
                  <div className="text-white/60">$ cmake --build .riv/build — <span className="text-emerald-300">built 0.9s</span></div>
                  <div className="mt-2 h-px bg-white/10" />
                  <div className="pt-2 text-white">Hello from riv!</div>
                  <div className="text-cyan-300">2 + 3 = 5</div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.04] px-3 py-2">
                <span className="text-xs text-white/50">Copy & try it</span>
                <CopyButton text={`riv doctor\nriv init hello-world\ncd hello-world\nriv run`} />
              </div>
            </div>

            {/* floating card */}
            <div className="absolute -bottom-4 -left-4 hidden rounded-xl border bg-card p-3 shadow-xl sm:flex items-center gap-3 dark:shadow-zinc-900/30">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 text-white">
                <FileCode2 className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-foreground">Standard CMake out</div>
                <div className="text-xs text-muted-foreground">Keep the generated file and eject anytime</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BADGE STRIP / TRUST */}
      <section className="border-y bg-muted/40">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 text-xs text-muted-foreground">
          <span className="font-medium uppercase tracking-widest text-muted-foreground">Trusted workflow</span>
          <span className="inline-flex items-center gap-2"><Cpu className="h-3.5 w-3.5" /> Clang / GCC auto-detected</span>
          <span className="inline-flex items-center gap-2"><GitBranch className="h-3.5 w-3.5" /> CMake • Ninja</span>
          <span className="inline-flex items-center gap-2"><BookOpen className="h-3.5 w-3.5" /> compile_commands.json for IDE</span>
          <a href="https://github.com/Akash97p/rivets" className="inline-flex items-center gap-1 text-foreground hover:underline">Docs on GitHub <ExternalLink className="h-3 w-3" /></a>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary" className="rounded-full">Why Rivets</Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Focus on C++. Not on build scripts.</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-[15px]">
            Four commands handle the whole lifecycle — from doctor to run — with a layout that scales from hello-world to small game engines.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Stethoscope,
              title: "riv doctor",
              desc: "Detects clang++/g++, cmake, ninja. Tells you exactly what to install — no guessing.",
              accent: "bg-emerald-500",
            },
            {
              icon: PackagePlus,
              title: "riv init",
              desc: "Scaffolds riv.toml, src/main.cpp, lib/ and include/ with .keep files. Clean, scalable.",
              accent: "bg-violet-500",
            },
            {
              icon: Hammer,
              title: "riv build",
              desc: "Scans src/lib/include, validates, generates .riv/CMakeLists.txt and invokes CMake.",
              accent: "bg-cyan-500",
            },
            {
              icon: Play,
              title: "riv run",
              desc: "Incremental build + run + arg forwarding: riv run -- --flag. It just works.",
              accent: "bg-amber-500",
            },
            {
              icon: Lock,
              title: "No lock-in",
              desc: "Generated CMake is standard and readable. Keep it and walk away whenever you want.",
              accent: "bg-zinc-900",
            },
            {
              icon: ShieldCheck,
              title: "Secure by default",
              desc: "No build scripts in packages. Dependencies are data, not arbitrary code execution.",
              accent: "bg-rose-500",
            },
          ].map((f) => (
            <Card key={f.title} className="group relative overflow-hidden rounded-2xl transition hover:shadow-lg hover:-translate-y-0.5">
              <div className={`absolute left-0 top-0 h-1 w-full ${f.accent} opacity-90`} />
              <CardHeader className="pb-3">
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${f.accent} text-white shadow`}>
                  <f.icon className="h-4 w-4" />
                </div>
                <CardTitle className="pt-3 text-[15px]">{f.title}</CardTitle>
                <CardDescription className="text-sm leading-6">{f.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="border-y bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <Badge className="rounded-full bg-zinc-900">How it works</Badge>
              <h2 className="mt-3 text-3xl font-bold tracking-tight">Four steps. Transparent every time.</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">No hidden state. Everything lands in <code className="rounded bg-white border px-1 py-0.5 text-xs">.riv/</code> so your root stays clean.</p>
            </div>
            <div className="text-sm text-zinc-500 max-w-sm">
              Your IDE gets <span className="font-medium text-foreground">compile_commands.json</span> for full IntelliSense in VS Code / CLion — no extra config.
            </div>
          </div>

          <div className="relative mt-8 grid gap-4 md:grid-cols-4">
            <div className="absolute left-0 right-0 top-[30px] hidden h-px bg-zinc-200 md:block" />
            {[
              { n: "01", t: "Scan", d: "Find .cpp/.h in src/, lib/*, include/", icon: FolderTree },
              { n: "02", t: "Validate", d: "Reject bad layouts with friendly fix hints", icon: ShieldCheck },
              { n: "03", t: "Generate", d: "Render CMakeLists.txt.tmpl into .riv/", icon: FileCode2 },
              { n: "04", t: "Execute", d: "cmake -S .riv -B .riv/build → build", icon: Hammer },
            ].map((s) => (
              <div key={s.n} className="relative rounded-2xl border bg-card p-5 shadow-sm">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-900 text-[11px] font-bold text-white">{s.n}</div>
                <div className="mt-3 flex items-center gap-2 text-sm font-semibold"><s.icon className="h-4 w-4 text-muted-foreground" /> {s.t}</div>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{s.d}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <Card className="rounded-2xl">
              <CardHeader className="pb-2"><CardTitle className="text-sm">riv.toml — tiny manifest</CardTitle></CardHeader>
              <CardContent>
                <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-3 text-xs leading-6 text-zinc-100">
{`name = "hello-world"
version = "0.1.0"
standard = "17"`}
                </pre>
              </CardContent>
            </Card>
            <Card className="rounded-2xl">
              <CardHeader className="pb-2"><CardTitle className="text-sm">Allowed auto-link</CardTitle></CardHeader>
              <CardContent className="text-sm leading-6 text-muted-foreground">
                Any folder in <code className="rounded bg-zinc-100 px-1">lib/</code> with <code className="rounded bg-zinc-100 px-1">src/</code> + <code className="rounded bg-zinc-100 px-1">include/&lt;name&gt;</code> becomes a static lib and is linked automatically.
              </CardContent>
            </Card>
            <Card className="rounded-2xl">
              <CardHeader className="pb-2"><CardTitle className="text-sm">Binary output</CardTitle></CardHeader>
              <CardContent className="text-sm leading-6 text-muted-foreground">
                Your executable is at <code className="rounded bg-zinc-100 px-1">.riv/build/&lt;name&gt;</code>. Root stays clean; build artifacts are gitignored.
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* STRUCTURE + CODE */}
      <section id="structure" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <Badge variant="secondary" className="rounded-full">Convention over configuration</Badge>
            <h2 className="mt-3 text-3xl font-bold tracking-tight">A layout that scales with you.</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Opinionated, minimal, and familiar to any C++ dev. Start small — grow without restructuring.</p>

            <div className="mt-6 rounded-2xl border bg-zinc-950 p-4 font-mono text-xs leading-6 text-zinc-200">
              <div className="text-zinc-500"># after riv init myapp</div>
              <div><span className="text-cyan-300">myapp/</span></div>
              <div className="pl-4">├── <span className="text-white">riv.toml</span> <span className="text-zinc-500"># name, version, standard</span></div>
              <div className="pl-4">├── <span className="text-white">src/</span></div>
              <div className="pl-8">└── <span className="text-white">main.cpp</span> <span className="text-zinc-500"># entry point</span></div>
              <div className="pl-4">├── <span className="text-white">lib/</span> <span className="text-zinc-500"># local libs — auto linked</span></div>
              <div className="pl-8">└── graphics/</div>
              <div className="pl-12">├── include/graphics/</div>
              <div className="pl-12">└── src/</div>
              <div className="pl-4">├── <span className="text-white">include/</span> <span className="text-zinc-500"># header-only</span></div>
              <div className="pl-8">└── utils/</div>
              <div className="pl-4">└── <span className="text-amber-300">.riv/</span> <span className="text-zinc-500"># generated, gitignored</span></div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs">
              <div className="rounded-xl border bg-card p-3"><div className="font-semibold text-foreground">src/</div><div className="text-muted-foreground">app logic</div></div>
              <div className="rounded-xl border bg-card p-3"><div className="font-semibold text-foreground">lib/</div><div className="text-muted-foreground">modules</div></div>
              <div className="rounded-xl border bg-card p-3"><div className="font-semibold text-foreground">riv.toml</div><div className="text-muted-foreground">manifest</div></div>
            </div>
          </div>

          <div className="space-y-4">
            <Card className="overflow-hidden rounded-2xl">
              <CardHeader className="border-b bg-muted py-3">
                <CardTitle className="text-sm flex items-center gap-2"><FileCode2 className="h-4 w-4" /> src/main.cpp</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <pre className="overflow-x-auto bg-card p-4 text-xs leading-6">
{`#include <iostream>

int add(int a, int b) { return a + b; }

int main() {
  std::cout << "Hello from riv!\\n";
  std::cout << "2 + 3 = " << add(2, 3) << "\\n";
  return 0;
}`}
                </pre>
              </CardContent>
            </Card>

            <Card className="overflow-hidden rounded-2xl">
              <CardHeader className="border-b bg-muted py-3">
                <CardTitle className="text-sm flex items-center gap-2"><Terminal className="h-4 w-4" /> Daily flow</CardTitle>
              </CardHeader>
              <CardContent className="p-4 text-sm leading-7">
                <div className="font-mono text-xs">
                  <div><span className="text-zinc-500">$</span> riv build -j 4</div>
                  <div className="text-zinc-500">— generates .riv/CMakeLists.txt and compiles</div>
                  <div className="mt-2"><span className="text-zinc-500">$</span> riv run -- --verbose</div>
                  <div className="text-zinc-500">— forwards args to your binary</div>
                </div>
                <Separator className="my-3" />
                <div className="text-xs text-muted-foreground">Supports <code className="rounded bg-zinc-100 px-1">compile_commands.json</code> for VS Code & CLion IntelliSense out of the box.</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Commands */}
        <div className="mt-10">
          <h3 className="text-base font-semibold">Commands reference</h3>
          <p className="mt-1 text-sm text-muted-foreground">Four commands. No flags to memorize.</p>
          <div className="mt-4 overflow-hidden rounded-2xl border">
            <div className="grid grid-cols-12 gap-2 bg-muted px-4 py-2.5 text-xs font-medium uppercase tracking-widest text-muted-foreground">
              <div className="col-span-3">Command</div>
              <div className="col-span-5">What it does</div>
              <div className="col-span-4">Example</div>
            </div>
            {[
              { c: "riv doctor", d: "Validates toolchain (clang++/g++, cmake, ninja)", e: "riv doctor" },
              { c: "riv init <name>", d: "Creates project scaffold", e: "riv init game_engine" },
              { c: "riv build", d: "Generates CMake & compiles", e: "riv build -j 4" },
              { c: "riv run", d: "Builds if needed & runs executable", e: "riv run -- --flag" },
            ].map((r) => (
              <div key={r.c} className="grid grid-cols-12 gap-2 border-t px-4 py-3 text-sm">
                <div className="col-span-3 font-mono text-xs font-semibold">{r.c}</div>
                <div className="col-span-5 text-muted-foreground">{r.d}</div>
                <div className="col-span-4 font-mono text-xs text-muted-foreground">{r.e}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* QUICKSTART / INSTALL */}
      <section id="quickstart" className="border-y bg-zinc-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="grid gap-8 md:grid-cols-2 md:items-start">
            <div>
              <Badge className="rounded-full bg-white text-zinc-900 hover:bg-white">Quick start</Badge>
              <h2 className="mt-3 text-3xl font-bold tracking-tight">Up and running in 30 seconds.</h2>
              <p className="mt-3 text-sm leading-6 text-white/70">Go 1.23+ required. For everyone else, binaries are on the way.</p>

              <div className="mt-6 inline-flex rounded-full bg-white/10 p-1 text-xs">
                <button
                  onClick={() => setTab("go")}
                  className={`rounded-full px-3 py-1.5 font-medium transition ${tab === "go" ? "bg-white text-zinc-900 shadow" : "text-white/70 hover:text-white"}`}
                >
                  Go install
                </button>
                <button
                  onClick={() => setTab("source")}
                  className={`rounded-full px-3 py-1.5 font-medium transition ${tab === "source" ? "bg-white text-zinc-900 shadow" : "text-white/70 hover:text-white"}`}
                >
                  From source
                </button>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] p-3 font-mono text-xs">
                <span className="flex-1 truncate text-white/90">{tab === "go" ? "go install github.com/Akash97p/rivets/cmd/riv@latest" : "git clone https://github.com/Akash97p/rivets.git && cd rivets && go build -o riv ./cmd/riv"}</span>
                <button
                  onClick={async () => {
                    await navigator.clipboard.writeText(installCmd)
                    setCopiedInstall(true)
                    setTimeout(() => setCopiedInstall(false), 1400)
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-md bg-white px-2.5 text-xs font-medium text-zinc-900 hover:bg-zinc-100"
                >
                  {copiedInstall ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copiedInstall ? "Copied" : "Copy"}
                </button>
              </div>
              <p className="mt-2 text-xs text-white/50">Ensure <code className="rounded bg-white/10 px-1 py-0.5">$(go env GOPATH)/bin</code> is in your PATH.</p>

              <div className="mt-6 grid gap-3 text-sm">
                <div className="flex gap-3"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-zinc-900">1</span><span><span className="font-mono text-xs bg-white/10 px-1.5 py-0.5 rounded">riv doctor</span><span className="text-white/70"> — verify clang/cmake</span></span></div>
                <div className="flex gap-3"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-zinc-900">2</span><span><span className="font-mono text-xs bg-white/10 px-1.5 py-0.5 rounded">riv init hello-world && cd hello-world</span></span></div>
                <div className="flex gap-3"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-zinc-900">3</span><span><span className="font-mono text-xs bg-white/10 px-1.5 py-0.5 rounded">riv run</span><span className="text-white/70"> — hello from riv!</span></span></div>
              </div>
            </div>

            <Card className="overflow-hidden rounded-2xl bg-white text-zinc-900">
              <CardHeader className="border-b bg-zinc-50">
                <CardTitle className="text-sm flex items-center gap-2 text-zinc-900"><BookOpen className="h-4 w-4" /> What you get</CardTitle>
                <CardDescription className="text-zinc-600">Beginner-friendly defaults, pro-ready output.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 p-5 text-sm leading-6">
                <div className="flex gap-3"><ShieldCheck className="mt-0.5 h-4 w-4 text-emerald-600" /><span><strong>Secure</strong> — no build scripts in packages, ever.</span></div>
                <div className="flex gap-3"><Layers className="mt-0.5 h-4 w-4 text-violet-600" /><span><strong>Portable</strong> — readable CMake you can eject with.</span></div>
                <div className="flex gap-3"><Zap className="mt-0.5 h-4 w-4 text-amber-600" /><span><strong>Fast feedback</strong> — incremental builds in <code className="rounded bg-zinc-100 px-1">.riv/build</code>.</span></div>
                <Separator />
                <div className="rounded-lg bg-zinc-900 p-3 font-mono text-xs leading-6 text-zinc-100">
                  <div className="text-zinc-400"># riv.toml</div>
                  <div>name = &quot;hello-world&quot;</div>
                  <div>version = &quot;0.1.0&quot;</div>
                  <div>standard = &quot;17&quot;</div>
                </div>
                <div className="flex gap-2">
                  <Button asChild className="flex-1 rounded-full bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-900 dark:text-white dark:hover:bg-zinc-800"><a href="https://github.com/Akash97p/rivets#readme" target="_blank">Read the README</a></Button>
                  <Button asChild variant="outline" className="flex-1 rounded-full bg-white text-zinc-900 hover:bg-zinc-100 hover:text-zinc-900 border-zinc-200 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 dark:border-zinc-200"><a href="https://github.com/Akash97p/rivets/issues" target="_blank">Good first issues</a></Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* PHILOSOPHY + ROADMAP */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { title: "Security first", desc: "Downloading a library never runs arbitrary code. Dependencies are declared data.", icon: Lock },
            { title: "No lock-in", desc: "Generated CMake is yours. Outgrow Rivets? Take it with you, no migration.", icon: GitBranch },
            { title: "Fail loudly", desc: "Invalid layout → precise error + fix hint. No silent breakage.", icon: Sparkles },
          ].map((c) => (
            <Card key={c.title} className="rounded-2xl border">
              <CardHeader>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 text-white"><c.icon className="h-4 w-4" /></div>
                <CardTitle className="pt-3 text-sm">{c.title}</CardTitle>
                <CardDescription className="text-sm leading-6">{c.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="text-base">Roadmap</CardTitle>
              <CardDescription>What’s done and what’s intentionally deferred.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              {[
                { label: "Project scaffolding", done: true },
                { label: "CMake generator", done: true },
                { label: "Build & Run + doctor", done: true },
                { label: "Native Windows support", done: false },
                { label: "Native macOS support", done: false },
                { label: "Test runner integration", done: false },
                { label: "Dependency management — deferred by design", done: false, note: "intentionally not now" },
              ].map((r) => (
                <div key={r.label} className="flex items-center gap-3 rounded-lg border bg-muted px-3 py-2">
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${r.done ? "bg-emerald-500 text-white" : "bg-zinc-200 text-muted-foreground"}`}>{r.done ? "✓" : "○"}</span>
                  <span className={r.done ? "text-foreground" : "text-muted-foreground"}>{r.label}</span>
                  {r.note && <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800">{r.note}</span>}
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card className="rounded-2xl bg-zinc-900 text-white border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2"><Github className="h-4 w-4" /> Open source • MIT</CardTitle>
                <CardDescription className="text-white/60">Built for learners, by learners. Contributions welcome — especially from beginners.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm leading-6 text-white/80">
                <div>Fork → branch → <code className="rounded bg-white/10 px-1">go test ./...</code> → <code className="rounded bg-white/10 px-1">go fmt</code> → PR.</div>
                <div className="flex gap-2">
                  <Button asChild size="sm" className="rounded-full bg-white text-zinc-900 hover:bg-zinc-100"><a href="https://github.com/Akash97p/rivets/blob/main/CONTRIBUTING.md" target="_blank">Contributing guide</a></Button>
                  <Button asChild size="sm" variant="outline" className="rounded-full border-white/20 bg-transparent text-white hover:bg-white/10"><a href="https://github.com/Akash97p/rivets/issues" target="_blank">Open an issue</a></Button>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Acknowledgments</CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-6 text-muted-foreground">
                Go team for the stdlib. CMake, Clang & GCC for powering C++. And you — for giving Rivets a try.
                <div className="mt-3 flex items-center gap-2 text-xs">
                  <span className="relative flex h-6 w-6 items-center justify-center overflow-hidden rounded-md bg-white ring-1 ring-zinc-200 dark:ring-zinc-800">
                    <img src={`${prefix}/branding/logo.png`} alt="Rivets logo" className="h-6 w-6 object-contain" />
                  </span>
                  <span>The rivet-shaped <strong className="text-foreground">R</strong> is Rivets’ mark — see <code className="rounded bg-zinc-100 px-1">assets/branding</code>.</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
        <div className="relative overflow-hidden rounded-[24px] border bg-zinc-900 p-6 sm:p-8">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gradient-to-br from-violet-600/40 to-cyan-500/40 blur-2xl" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-xl font-bold tracking-tight text-white sm:text-2xl">Ready to rivet your first project?</h3>
              <p className="mt-2 max-w-xl text-sm leading-6 text-white/70">One command to scaffold, one to run. The rest is just C++.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full bg-white text-zinc-900 hover:bg-zinc-100">
                <a href="https://github.com/Akash97p/rivets" target="_blank"><Github className="h-4 w-4" /> Star on GitHub</a>
              </Button>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 font-mono text-xs text-white/90">
                <span className="text-white/50">$</span> riv init myapp && riv run
                <CopyButton text="riv init myapp && riv run" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg bg-white ring-1 ring-zinc-200 dark:ring-zinc-800">
                <img src={`${prefix}/branding/logo.png`} alt="Rivets logo" className="h-7 w-7 object-contain" />
              </span>
              <span className="text-sm font-semibold text-foreground">rivets</span>
              <span className="text-xs text-muted-foreground">© 2026 AKASH P • MIT</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <a href="https://github.com/Akash97p/rivets" className="hover:text-foreground">GitHub</a>
              <a href="https://github.com/Akash97p/rivets/blob/main/LICENSE" className="hover:text-foreground">License</a>
              <a href="https://github.com/Akash97p/rivets/issues" className="hover:text-foreground">Issues</a>
              <a href="#quickstart" className="hover:text-foreground">Get started</a>
              <span className="inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11px]">Built with Next.js + shadcn/ui</span>
            </div>
          </div>
          <div className="mt-6 text-center text-xs text-zinc-500">If Rivets saved you 30 minutes, leave a ⭐ on GitHub.</div>
        </div>
      </footer>
    </div>
  )
}
