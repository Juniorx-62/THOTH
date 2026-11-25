import { useEffect } from 'react'
import { flushSync } from 'react-dom'
import { MotionConfig } from 'motion/react'
import { colors } from '@brand/tokens/source'
import type { ReactNode } from 'react'
import { THEME_STORAGE_KEY, updateSettings, useSetting, useSettingsStatus } from '~/data/stores/settings'
import type { ThemePreference } from '~/data/types'
import { useMediaQuery } from '~/lib/use-media-query'

type Theme = 'dark' | 'light'

const LIGHT_QUERY = '(prefers-color-scheme: light)'
const THEME_COLOR: Record<Theme, string> = { dark: colors.dark.background, light: colors.light.background }

export function resolveTheme(preference: ThemePreference): Theme {
  if (preference !== 'system') return preference
  return typeof matchMedia === 'function' && matchMedia(LIGHT_QUERY).matches ? 'light' : 'dark'
}

/**
 * Resolved theme ('dark' | 'light') after applying the "system" preference.
 * Subscribes to the theme only: other settings changing (sidebar, code wrap…)
 * don't re-render the components that read it.
 */
export function useResolvedTheme(): Theme {
  const preference = useSetting('theme')
  const prefersLight = useMediaQuery(LIGHT_QUERY)
  if (preference === 'system') return prefersLight ? 'light' : 'dark'
  return preference
}

export function useReducedMotionPreference(): boolean {
  const motion = useSetting('motion')
  const osReduce = useMediaQuery('(prefers-reduced-motion: reduce)')
  return motion === 'reduce' || (motion === 'system' && osReduce)
}

/**
 * Paints a theme on <html> and, in the same frame, on everything that can't
 * inherit it: same-origin frames that follow the app (Kit HTML demos, marked
 * `data-follow-theme`) and sandboxed previews (`data-theme-channel`, which get
 * a message).
 */
function paintTheme(theme: Theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme])
  for (const frame of document.querySelectorAll<HTMLIFrameElement>('iframe[data-follow-theme]')) {
    try {
      const html = frame.contentDocument?.documentElement
      if (html) html.dataset.theme = theme
    } catch {
      /* not same-origin: it follows through its own channel */
    }
  }
}

const onScreen = (el: Element) => {
  const r = el.getBoundingClientRect()
  return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth && r.width > 0
}

/**
 * Waits (briefly) for what changes asynchronously with the theme, so it is
 * part of the same picture: theme-specific images on screen (`data-theme-image`,
 * e.g. Kit HTML thumbnails) finish decoding and sandboxed previews confirm they
 * repainted.
 */
function settle(theme: Theme): Promise<void> {
  const waits: Promise<unknown>[] = []
  for (const img of document.querySelectorAll<HTMLImageElement>('img[data-theme-image]')) {
    if (onScreen(img)) waits.push(img.decode().catch(() => {}))
  }
  const cleanups: (() => void)[] = []
  for (const frame of document.querySelectorAll<HTMLIFrameElement>('iframe[data-theme-channel]')) {
    const target = frame.contentWindow
    if (!target || !onScreen(frame)) continue
    waits.push(
      new Promise<void>((resolve) => {
        const onMessage = (e: MessageEvent) => {
          if (e.source === target && e.data?.__thothThemeAck === theme) resolve()
        }
        addEventListener('message', onMessage)
        cleanups.push(() => removeEventListener('message', onMessage))
        target.postMessage({ __thothTheme: theme }, '*')
      }),
    )
  }
  if (!waits.length) return Promise.resolve()
  return Promise.race([Promise.all(waits), new Promise((r) => setTimeout(r, 450))]).then(() => cleanups.forEach((c) => c()))
}

/**
 * Switches the theme with every part of the page changing in the same frame.
 *
 * The view transition starts BEFORE anything changes, so its "before" picture
 * is the old theme everywhere. Inside it, React renders the new theme
 * synchronously (images, frames and charts that depend on it), <html> gets the
 * new tokens, component transitions are frozen (buttons and inputs would
 * otherwise fade in late), and the async parts settle. Then the whole page
 * cross-fades once.
 */
export function setThemePreference(preference: ThemePreference) {
  const root = document.documentElement
  const next = resolveTheme(preference)
  const save = () => updateSettings({ theme: preference })
  if (root.dataset.theme === next) return save()

  const commit = () => {
    root.setAttribute('data-theme-switching', '')
    flushSync(save)
    paintTheme(next)
  }
  // Unfreeze after the new colours were painted (one extra frame).
  const release = () => requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute('data-theme-switching')))

  const animate =
    typeof document.startViewTransition === 'function' && root.dataset.motion !== 'reduce' && document.visibilityState === 'visible'
  if (!animate) {
    commit()
    release()
    return
  }
  const transition = document.startViewTransition(async () => {
    commit()
    await settle(next)
  })
  transition.finished.finally(release)
}

/** Light ⇄ dark from whatever is showing now. */
export function toggleTheme() {
  setThemePreference(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')
}

/**
 * Applies theme and motion preferences to <html> and configures Motion.
 * The initial theme is set before paint by the inline boot script in __root;
 * user switches go through setThemePreference. This effect only catches the
 * other cases (saved settings loading, the system theme changing).
 */
export function PreferencesProvider({ children }: { children: ReactNode }) {
  const status = useSettingsStatus()
  const theme = useResolvedTheme()
  const reduced = useReducedMotionPreference()

  useEffect(() => {
    if (status === 'loading') return
    if (document.documentElement.dataset.theme !== theme) paintTheme(theme)
  }, [theme, status])

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'reduce' : 'full'
  }, [reduced])

  return <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>{children}</MotionConfig>
}

/**
 * Inline script — runs before first paint and before hydration.
 *
 * 1. Applies the saved theme (no flash).
 * 2. Guards against browser page translation (Chrome/Google Translate),
 *    which replaces text nodes with <font> wrappers. React then calls
 *    removeChild/insertBefore on nodes that moved, the DOM throws
 *    NotFoundError and the whole app stops responding. The guard makes
 *    those calls no-ops for detached nodes (facebook/react#11538).
 */
export const themeBootScript = `(function(){try{var p=localStorage.getItem('${THEME_STORAGE_KEY}')||'dark';var t=p==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):p;document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;var q=new URLSearchParams(location.search).get('identidade');if(q==='atual'||(q&&/^[a-l]$/.test(q)))localStorage.setItem('thoth.identity',q);var d=localStorage.getItem('thoth.identity');if(d===null||d==='')d='g';if(/^[a-l]$/.test(d))document.documentElement.dataset.identity=d;var tw=JSON.parse(localStorage.getItem('thoth.tweaks')||'{}'),rs=document.documentElement.style;if(typeof tw.radius==='number'){var f={xs:.25,sm:.4,md:.5,lg:.65,xl:.85,'2xl':1.2};for(var k in f)rs.setProperty('--radius-'+k,Math.round(tw.radius*2*f[k]*10)/10+'px')}if(tw.title==='serifa'||tw.title==='sem-serifa')document.documentElement.dataset.title=tw.title;if(/^#[0-9a-fA-F]{6}$/.test(tw.primary||'')){rs.setProperty('--color-primary',tw.primary);rs.setProperty('--color-primary-emphasis',tw.primary)}}catch(e){}
if(typeof Node==='function'&&Node.prototype&&!Node.prototype.__thothGuard){Node.prototype.__thothGuard=true;var rc=Node.prototype.removeChild;Node.prototype.removeChild=function(c){if(c.parentNode!==this){return c}return rc.apply(this,arguments)};var ib=Node.prototype.insertBefore;Node.prototype.insertBefore=function(n,r){if(r&&r.parentNode!==this){return n}return ib.apply(this,arguments)}}})();`
