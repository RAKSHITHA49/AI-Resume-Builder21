import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'

const TEMPLATE_STORAGE_KEY = 'resumeBuilderTemplate'
const THEME_STORAGE_KEY = 'resumeBuilderTheme'

export type TemplateId = 'classic' | 'modern' | 'minimal'

export type ThemeId = 'teal' | 'navy' | 'burgundy' | 'forest' | 'charcoal'

const TEMPLATES: { id: TemplateId; label: string }[] = [
  { id: 'classic', label: 'Classic' },
  { id: 'modern', label: 'Modern' },
  { id: 'minimal', label: 'Minimal' },
]

export const THEME_COLORS: Record<ThemeId, string> = {
  teal: 'hsl(168, 60%, 40%)',
  navy: 'hsl(220, 60%, 35%)',
  burgundy: 'hsl(345, 60%, 35%)',
  forest: 'hsl(150, 50%, 30%)',
  charcoal: 'hsl(0, 0%, 25%)',
}

function loadTemplate(): TemplateId {
  try {
    const raw = localStorage.getItem(TEMPLATE_STORAGE_KEY)
    if (raw === 'classic' || raw === 'modern' || raw === 'minimal') return raw
  } catch (_) {}
  return 'classic'
}

function loadTheme(): ThemeId {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY)
    if (raw && raw in THEME_COLORS) return raw as ThemeId
  } catch (_) {}
  return 'teal'
}

interface TemplateContextType {
  template: TemplateId
  setTemplate: (t: TemplateId) => void
  templates: typeof TEMPLATES
  theme: ThemeId
  setTheme: (t: ThemeId) => void
  accentColor: string
}

const TemplateContext = createContext<TemplateContextType | null>(null)

export function TemplateProvider({ children }: { children: React.ReactNode }) {
  const [template, setTemplateState] = useState<TemplateId>(loadTemplate)
  const [theme, setThemeState] = useState<ThemeId>(loadTheme)

  useEffect(() => {
    try {
      localStorage.setItem(TEMPLATE_STORAGE_KEY, template)
    } catch (_) {}
  }, [template])

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch (_) {}
  }, [theme])

  const setTemplate = useCallback((t: TemplateId) => {
    setTemplateState(t)
  }, [])

  const setTheme = useCallback((t: ThemeId) => {
    setThemeState(t)
  }, [])

  return (
    <TemplateContext.Provider
      value={{
        template,
        setTemplate,
        templates: TEMPLATES,
        theme,
        setTheme,
        accentColor: THEME_COLORS[theme],
      }}
    >
      {children}
    </TemplateContext.Provider>
  )
}

export function useTemplate() {
  const ctx = useContext(TemplateContext)
  if (!ctx) throw new Error('useTemplate must be used within TemplateProvider')
  return ctx
}
