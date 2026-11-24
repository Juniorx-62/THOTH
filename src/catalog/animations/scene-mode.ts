import { createContext, useContext } from 'react'

/**
 * What a demo shows around the effect: the staged scene (a page where the
 * piece would really live) or only the effect on a plain background of the
 * theme's colour, so it can be judged by itself. The animation page sets it;
 * everywhere else (the gallery cards) the scene shows.
 */
export type SceneMode = 'scene' | 'effect'

export const SceneModeContext = createContext<SceneMode>('scene')

export const useSceneMode = () => useContext(SceneModeContext)

/**
 * How a hero scene dresses the effect: the dark gradient over it, the copy on
 * top and whether the stage takes all the room it is given. The default is the
 * gallery look; a piece made to judge backgrounds turns the dressing down.
 */
export interface SceneChrome {
  dim: boolean
  /** Props of the hero copy, or false for no text at all. */
  copy: Record<string, string> | false
  /** Fill the preview (its height) instead of the 16:10 card. */
  full: boolean
}

export const SceneChromeContext = createContext<SceneChrome>({ dim: true, copy: {}, full: false })

export const useSceneChrome = () => useContext(SceneChromeContext)
