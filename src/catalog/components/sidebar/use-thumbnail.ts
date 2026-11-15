import { useEffect, useRef, useState } from 'react'

/**
 * True when a demo is drawn as a library card thumbnail (inside an inert,
 * scaled-down container). Wide demos use it to show their desktop form there,
 * since the card is narrower than their breakpoints.
 */
export function useThumbnail<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [thumbnail, setThumbnail] = useState(false)
  useEffect(() => setThumbnail(!!ref.current?.closest('[inert]')), [])
  return [ref, thumbnail] as const
}
