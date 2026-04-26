'use client'
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

type Theme = 'dark' | 'light'

interface ThemeCtxType {
  theme: Theme
  toggle: () => void
}

const ThemeCtx = createContext<ThemeCtxType>({
  theme: 'dark',
  toggle: () => {},
})

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark')

  useEffect(() => {
    // Read saved preference on mount
    const saved = localStorage.getItem('nexcrm-theme') as Theme | null
    const initial = saved === 'light' || saved === 'dark' ? saved : 'dark'
    setTheme(initial)
    document.documentElement.setAttribute('data-theme', initial)
  }, [])

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    localStorage.setItem('nexcrm-theme', next)
    // Set on <html> so [data-theme='light'] CSS selector works
    document.documentElement.setAttribute('data-theme', next)
  }

  // ✅ Always render the Provider — never bail out early.
  // The old "if (!mounted) return <>{children}</>" skipped wrapping children
  // in the context, so useTheme() returned the default (no-op toggle) forever.
  return (
    <ThemeCtx.Provider value={{ theme, toggle }}>
      {children}
    </ThemeCtx.Provider>
  )
}

export function useTheme(): ThemeCtxType {
  return useContext(ThemeCtx)
}