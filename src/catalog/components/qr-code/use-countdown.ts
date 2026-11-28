import { useCallback, useEffect, useState } from 'react'

/**
 * Counts seconds down once a second, for a code that stops working after a while.
 * `seconds` of 0 turns the countdown off (`expired` stays false).
 * `restart()` starts a new round and changes `round`, which is handy as a key to replay an entrance.
 */
export function useCountdown(seconds: number) {
  const total = Math.max(0, Math.floor(seconds))
  const [left, setLeft] = useState(total)
  const [round, setRound] = useState(0)

  useEffect(() => {
    setLeft(total)
  }, [total, round])

  useEffect(() => {
    if (left <= 0) return
    const timer = setTimeout(() => setLeft((value) => Math.max(0, value - 1)), 1000)
    return () => clearTimeout(timer)
  }, [left])

  const restart = useCallback(() => setRound((value) => value + 1), [])
  return { left, expired: total > 0 && left === 0, round, restart }
}
