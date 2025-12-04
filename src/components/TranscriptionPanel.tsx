import { useEffect, useRef } from 'react'
import { useAppStore } from '../stores/appStore'
import { useTranscription } from '../hooks/useTranscription'
import { SettingsDrawer } from './SettingsDrawer'
import { DebugPanel } from './DebugPanel'

const MAX_VISIBLE_LINES = 3

export function TranscriptionPanel() {
  const transcriptLines = useAppStore((state) => state.transcriptLines)
  const interimText = useAppStore((state) => state.interimText)
  const isListening = useAppStore((state) => state.isListening)
  const connectionStatus = useAppStore((state) => state.connectionStatus)
  const showSettings = useAppStore((state) => state.showSettings)
  const setShowSettings = useAppStore((state) => state.setShowSettings)
  const showTrace = useAppStore((state) => state.showTrace)

  const { toggle, isSupported } = useTranscription()
  const containerRef = useRef<HTMLDivElement>(null)

  // Get only the last N lines for display
  const visibleLines = transcriptLines.slice(-MAX_VISIBLE_LINES)

  // Auto-scroll effect
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [transcriptLines, interimText])

  const hasStarted = isListening || transcriptLines.length > 0

  return (
    <div className="h-full bg-dark-surface border-t border-dark-border flex flex-col relative">
      {/* Settings gear */}
      <button
        onClick={() => setShowSettings(!showSettings)}
        className="absolute top-2 right-2 z-10 p-1.5 rounded-lg hover:bg-dark-border transition-colors"
        title="Settings"
      >
        <svg
          className="w-4 h-4 text-gray-400 hover:text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      </button>

      {/* Pause/Resume button - always visible when listening */}
      {hasStarted && (
        <button
          onClick={toggle}
          className={`absolute top-2 right-10 z-10 px-2 py-1 text-xs rounded-lg transition-colors ${
            isListening
              ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
              : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
          }`}
        >
          {isListening ? 'Pause' : 'Resume'}
        </button>
      )}

      {/* Settings drawer */}
      {showSettings && <SettingsDrawer />}

      {/* Main content area */}
      <div className="flex-1 flex min-h-0">
        {/* Transcription area */}
        <div className={`flex-1 flex flex-col min-h-0 ${showTrace ? 'w-2/3' : 'w-full'}`}>
          {!hasStarted ? (
            // Initial state - Let's Go button
            <div className="flex-1 flex items-center justify-center">
              {isSupported() ? (
                <button
                  onClick={toggle}
                  className="px-8 py-4 bg-accent-blue hover:bg-blue-600 text-white text-lg font-medium rounded-xl transition-all hover:scale-105 shadow-lg shadow-accent-blue/20"
                >
                  Let's Go
                </button>
              ) : (
                <div className="text-center text-gray-400 max-w-md px-4">
                  <p className="mb-2 text-base">Deepgram API key required</p>
                  <code className="block bg-dark-bg px-3 py-1.5 rounded text-xs">
                    VITE_DEEPGRAM_API_KEY=your-key
                  </code>
                </div>
              )}
            </div>
          ) : (
            // Transcription view - large scrolling text
            <div
              ref={containerRef}
              className="flex-1 overflow-hidden px-6 py-3 flex flex-col justify-end"
            >
              {visibleLines.map((line, index) => (
                <div
                  key={transcriptLines.length - MAX_VISIBLE_LINES + index}
                  className="text-3xl text-white leading-tight truncate"
                >
                  {line.text}
                </div>
              ))}
              {interimText && (
                <div className="text-3xl text-ghost ghost-text leading-tight truncate">
                  {interimText}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Debug panel */}
        {showTrace && <DebugPanel />}
      </div>

      {/* Listening indicator - minimal */}
      {hasStarted && (
        <div className="absolute bottom-2 left-4 flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${
              connectionStatus === 'reconnecting'
                ? 'bg-yellow-500 animate-pulse'
                : isListening
                  ? 'bg-green-500 animate-pulse'
                  : 'bg-gray-500'
            }`}
          />
          <span className="text-xs text-gray-500">
            {connectionStatus === 'reconnecting'
              ? 'Reconnecting...'
              : isListening
                ? 'Listening'
                : 'Paused'}
          </span>
        </div>
      )}
    </div>
  )
}
