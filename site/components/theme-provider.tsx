"use client"

import { createContext, useContext, useEffect, useState } from "react"

type Theme = "light" | "dark" | "system"
type ResolvedTheme = "light" | "dark"

interface ThemeContextValue {
  theme: Theme
  resolvedTheme: ResolvedTheme
  setTheme: (t: Theme) => void
  toggle: () => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider")
  return ctx
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("system")
  const [resolved, setResolved] = useState<ResolvedTheme>("light")

  useEffect(() => {
    const stored = localStorage.getItem("rivets-theme") as Theme | null
    if (stored === "light" || stored === "dark" || stored === "system") {
      setThemeState(stored)
    }
  }, [])

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const getSystem = (): ResolvedTheme => (media.matches ? "dark" : "light")

    const apply = (t: Theme) => {
      const r: ResolvedTheme = t === "system" ? getSystem() : t
      setResolved(r)
      const root = document.documentElement
      root.classList.toggle("dark", r === "dark")
      root.style.colorScheme = r
    }

    apply(theme)

    const handler = () => {
      if (theme === "system") apply("system")
    }
    media.addEventListener("change", handler)
    return () => media.removeEventListener("change", handler)
  }, [theme])

  const setTheme = (t: Theme) => {
    localStorage.setItem("rivets-theme", t)
    setThemeState(t)
  }

  const toggle = () => {
    const next: Theme = resolved === "dark" ? "light" : "dark"
    setTheme(next)
  }

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme: resolved, setTheme, toggle }}>
      {children}
    </ThemeContext.Provider>
  )
}
