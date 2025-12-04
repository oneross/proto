import { useRef, useCallback, useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useAppStore } from '../stores/appStore'
import { useAutoScroll } from '../hooks/useAutoScroll'

interface SpecViewerProps {
  className?: string
}

export function SpecViewer({ className = '' }: SpecViewerProps) {
  const specContent = useAppStore((state) => state.specContent)
  const mode = useAppStore((state) => state.mode)
  const innerRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)
  const [scrollLeft, setScrollLeft] = useState(0)

  const { containerRef, isPaused } = useAutoScroll({
    speed: 50,
    resumeDelay: 7000,
    enabled: mode === 'SPEC' || mode === 'WIREFRAME' || mode === 'DEMO',
  })

  // Horizontal drag panning
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!innerRef.current) return
    setIsDragging(true)
    setStartX(e.pageX - innerRef.current.offsetLeft)
    setScrollLeft(innerRef.current.scrollLeft)
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || !innerRef.current) return
    e.preventDefault()
    const x = e.pageX - innerRef.current.offsetLeft
    const walk = (x - startX) * 1.5
    innerRef.current.scrollLeft = scrollLeft - walk
  }, [isDragging, startX, scrollLeft])

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  // Global mouseup listener for when mouse leaves container
  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDragging(false)
    window.addEventListener('mouseup', handleGlobalMouseUp)
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp)
  }, [])

  return (
    <div className={`flex flex-col h-full relative ${className}`}>
      {/* Scroll status indicator (only when paused) */}
      {isPaused && (
        <div className="absolute top-2 right-2 z-10">
          <span className="text-xs text-accent-blue bg-dark-surface/80 px-2 py-1 rounded">
            Scroll paused
          </span>
        </div>
      )}

      {/* Content - vertical scroll container */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden"
      >
        {/* Inner horizontal pan container */}
        <div
          ref={innerRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className={`min-w-full overflow-x-auto scrollbar-hide p-6 prose prose-invert prose-lg max-w-none
            prose-headings:text-white prose-headings:font-semibold
            prose-h1:text-2xl prose-h1:border-b prose-h1:border-dark-border prose-h1:pb-2
            prose-h2:text-xl prose-h2:text-accent-blue prose-h2:mt-6
            prose-h3:text-lg prose-h3:text-gray-200
            prose-p:text-gray-300 prose-p:leading-relaxed
            prose-li:text-gray-300
            prose-strong:text-white
            prose-code:text-accent-purple prose-code:bg-dark-bg prose-code:px-1 prose-code:rounded
            prose-hr:border-dark-border
            ${isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'}`}
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{specContent}</ReactMarkdown>
        </div>
      </div>
    </div>
  )
}
