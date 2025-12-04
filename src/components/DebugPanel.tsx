import { useRef, useEffect } from 'react'
import { useAppStore } from '../stores/appStore'

export function DebugPanel() {
  const traceLines = useAppStore((state) => state.traceLines)
  const mode = useAppStore((state) => state.mode)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [traceLines])

  return (
    <div className="w-1/3 border-l border-dark-border bg-black/50 flex flex-col">
      {/* Header */}
      <div className="px-3 py-2 border-b border-dark-border flex items-center justify-between">
        <span className="text-[10px] font-mono text-green-500 uppercase tracking-wider">
          Trace
        </span>
        <span className="text-[10px] font-mono text-gray-500">
          MODE: {mode}
        </span>
      </div>

      {/* Trace output */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-2 font-mono text-[10px] leading-relaxed"
      >
        {traceLines.length === 0 ? (
          <div className="text-gray-600">
            <p>// Claude Loop trace will appear here</p>
            <p>// Waiting for activity...</p>
          </div>
        ) : (
          traceLines.map((line, index) => (
            <div
              key={index}
              className={`${
                line.includes('ERROR')
                  ? 'text-red-400'
                  : line.includes('WARN')
                  ? 'text-yellow-400'
                  : line.includes('SUCCESS') || line.includes('✓')
                  ? 'text-green-400'
                  : 'text-green-500/70'
              }`}
            >
              {line}
            </div>
          ))
        )}
        <span className="text-green-500 animate-pulse">▮</span>
      </div>
    </div>
  )
}
