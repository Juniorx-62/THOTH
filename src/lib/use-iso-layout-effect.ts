import { useEffect, useLayoutEffect } from 'react'

/**
 * useLayoutEffect in the browser, useEffect on the server (where layout effects
 * warn and never run). For app code: catalogue components keep their own copy
 * so each file stays copyable.
 */
export const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
