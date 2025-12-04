import { useEffect, useRef, useState, useCallback } from 'react'

interface UseAutoScrollOptions {
  speed?: number // pixels per second
  resumeDelay?: number // ms to wait after user interaction before resuming
  enabled?: boolean
}

export function useAutoScroll({
  speed = 50,
  resumeDelay = 15000,
  enabled = true,
}: UseAutoScrollOptions = {}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isPaused, setIsPaused] = useState(false)
  const resumeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastScrollTimeRef = useRef(0)
  const isUserScrollingRef = useRef(false)

  const handleUserScroll = useCallback(() => {
    if (isUserScrollingRef.current) return

    setIsPaused(true)

    // Clear existing timeout
    if (resumeTimeoutRef.current) {
      clearTimeout(resumeTimeoutRef.current)
    }

    // Set new timeout to resume
    resumeTimeoutRef.current = setTimeout(() => {
      setIsPaused(false)
    }, resumeDelay)
  }, [resumeDelay])

  useEffect(() => {
    const container = containerRef.current
    if (!container || !enabled || isPaused) return

    let animationFrame: number

    const scroll = () => {
      const now = Date.now()
      const delta = now - lastScrollTimeRef.current
      lastScrollTimeRef.current = now

      if (delta > 0 && delta < 100) {
        // Prevent huge jumps
        const scrollAmount = (speed * delta) / 1000
        isUserScrollingRef.current = true
        container.scrollTop += scrollAmount
        isUserScrollingRef.current = false
      }

      animationFrame = requestAnimationFrame(scroll)
    }

    lastScrollTimeRef.current = Date.now()
    animationFrame = requestAnimationFrame(scroll)

    return () => {
      cancelAnimationFrame(animationFrame)
    }
  }, [enabled, isPaused, speed])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    container.addEventListener('wheel', handleUserScroll)
    container.addEventListener('touchstart', handleUserScroll)
    container.addEventListener('mousedown', handleUserScroll)

    return () => {
      container.removeEventListener('wheel', handleUserScroll)
      container.removeEventListener('touchstart', handleUserScroll)
      container.removeEventListener('mousedown', handleUserScroll)
    }
  }, [handleUserScroll])

  useEffect(() => {
    return () => {
      if (resumeTimeoutRef.current) {
        clearTimeout(resumeTimeoutRef.current)
      }
    }
  }, [])

  return {
    containerRef,
    isPaused,
    pause: () => setIsPaused(true),
    resume: () => setIsPaused(false),
  }
}
