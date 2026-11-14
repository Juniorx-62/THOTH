import { useEffect } from 'react'
import { useMediaQuery } from '~/lib/use-media-query'
import { MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'
import { useSettings } from '~/data/stores/settings'

/** Resolved theme ('dark' | 'light') after applying the "system" preference. */
export function useResolvedTheme(): 'dark' | 'light' {
  const { data } = useSettings()
  const prefersLight = useMediaQuery('(prefers-color-scheme: light)')
  if (data.theme === 'system') return prefersLight ? 'light' : 'dark'
  return data.theme
}

export function useReducedMotionPreference(): boolean {
  const { data } = useSettings()
  const osReduce = useMediaQuery('(prefers-reduced-motion: reduce)')
  return data.motion === 'reduce' || (data.motion === 'system' && osReduce)
}

/**
 * Applies theme and motion preferences to <html> and configures Motion.
 * The initial theme is set before paint by the inline boot script in __root.
 */
export function PreferencesProvider({ children }: { children: ReactNode }) {
  const { status } = useSettings()
  const theme = useResolvedTheme()
  const reduced = useReducedMotionPreference()

  useEffect(() => {
    if (status === 'loading') return
    const root = document.documentElement
    root.dataset.theme = theme
    root.style.colorScheme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0B0B0A' : '#F7F6F2')
  }, [theme, status])

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'reduce' : 'full'
  }, [reduced])

  return <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>{children}</MotionConfig>
}

/** Inline script — runs before first paint to avoid a theme flash. */
export const themeBootScript = `(function(){try{var p=localStorage.getItem('thoth:theme-preference')||'dark';var t=p==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):p;document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;}catch(e){}})();`
