import type { AnimationDefinition } from '../types'
import { containerScroll, imageTrail, pathMarquee } from './definitions/from-21st'

/**
 * Effects researched on 21st.dev and rewritten for THOTH (see
 * docs/ORIGEM-DAS-PECAS.md). Definitions live in ./definitions/from-21st.tsx;
 * the copyable components in ./interactive.
 */
export const animations21st: AnimationDefinition[] = [containerScroll, imageTrail, pathMarquee]
