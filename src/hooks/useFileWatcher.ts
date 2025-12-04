import { useEffect, useCallback, useRef } from 'react'
import { useAppStore, Mode } from '../stores/appStore'

// Poll files for changes since browser can't directly watch filesystem
// In a production setup, this would use WebSocket to a Node server with chokidar

const POLL_INTERVAL = 500 // Poll every 500ms for snappy updates

export function useFileWatcher() {
  const setMode = useAppStore((state) => state.setMode)
  const setSpecContent = useAppStore((state) => state.setSpecContent)
  const setCurrentHint = useAppStore((state) => state.setCurrentHint)
  const setTraceLines = useAppStore((state) => state.setTraceLines)
  const clearTranscript = useAppStore((state) => state.clearTranscript)
  const prevModeRef = useRef<Mode | null>(null)

  const fetchFile = useCallback(async (filename: string): Promise<string | null> => {
    try {
      const response = await fetch(`http://localhost:3001/file/${filename}`)
      if (response.ok) {
        return await response.text()
      }
    } catch {
      // Server not running or file doesn't exist
    }
    return null
  }, [])

  const checkFiles = useCallback(async () => {
    // Check MODE.md
    const modeContent = await fetchFile('MODE.md')
    if (modeContent) {
      const newMode = modeContent.trim().toUpperCase() as Mode
      if (['START', 'SPEC', 'WIREFRAME', 'DEMO', 'SHIP'].includes(newMode)) {
        // Clear transcript when resetting to START from another mode
        if (newMode === 'START' && prevModeRef.current && prevModeRef.current !== 'START') {
          clearTranscript()
        }
        prevModeRef.current = newMode
        setMode(newMode)
      }
    }

    // Check SPEC.md
    const specContent = await fetchFile('SPEC.md')
    if (specContent) {
      setSpecContent(specContent)
    }

    // Check hints.md
    const hintsContent = await fetchFile('hints.md')
    if (hintsContent) {
      setCurrentHint(hintsContent.trim())
    }

    // Check claude-trace.log (last 50 lines)
    const traceContent = await fetchFile('claude-trace.log')
    if (traceContent) {
      const lines = traceContent.trim().split('\n').filter(l => l.trim())
      setTraceLines(lines.slice(-50))
    }
  }, [fetchFile, setMode, setSpecContent, setCurrentHint, setTraceLines, clearTranscript])

  useEffect(() => {
    // Initial check
    checkFiles()

    // Set up polling
    const interval = setInterval(checkFiles, POLL_INTERVAL)

    return () => {
      clearInterval(interval)
    }
  }, [checkFiles])
}
