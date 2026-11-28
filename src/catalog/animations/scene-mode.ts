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

