import { useEffect, useRef, useCallback } from 'react'
import { useAppStore } from '../stores/appStore'
import { DeepgramProvider } from '../providers/DeepgramProvider'
import type { TranscriptionProvider } from '../providers/TranscriptionProvider'

// Get API key from environment
const DEEPGRAM_API_KEY = import.meta.env.VITE_DEEPGRAM_API_KEY || ''

export function useTranscription() {
  const isListening = useAppStore((state) => state.isListening)
  const setIsListening = useAppStore((state) => state.setIsListening)
  const setConnectionStatus = useAppStore((state) => state.setConnectionStatus)
  const addTranscriptLine = useAppStore((state) => state.addTranscriptLine)
  const setInterimText = useAppStore((state) => state.setInterimText)
  const clearInterim = useAppStore((state) => state.clearInterim)

  const providerRef = useRef<TranscriptionProvider | null>(null)
  const pendingWriteRef = useRef<string[]>([])
  const writeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Batch writes to transcription.md via server
  const scheduleFileWrite = useCallback((text: string) => {
    pendingWriteRef.current.push(text)

    if (writeTimeoutRef.current) {
      clearTimeout(writeTimeoutRef.current)
    }

    writeTimeoutRef.current = setTimeout(async () => {
      const lines = pendingWriteRef.current
      pendingWriteRef.current = []

      for (const line of lines) {
        console.log('[Proto] Sending to server:', line)
        try {
          const res = await fetch('http://localhost:3001/transcription', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: line }),
          })
          console.log('[Proto] Server response:', res.status)
        } catch (error) {
          console.error('[Proto] Failed to write transcription:', error)
        }
      }
    }, 300)
  }, [])

  const start = useCallback(async () => {
    if (!providerRef.current) {
      console.log('[Proto] Creating Deepgram provider, API key present:', !!DEEPGRAM_API_KEY)
      providerRef.current = new DeepgramProvider(DEEPGRAM_API_KEY)

      providerRef.current.onInterim((text) => {
        console.log('[Proto] Interim:', text)
        setInterimText(text)
      })

      providerRef.current.onFinal((text) => {
        console.log('[Proto] Final:', text)
        clearInterim()
        addTranscriptLine(text.trim(), false)
        scheduleFileWrite(text.trim())
      })

      providerRef.current.onError((error) => {
        console.error('[Proto] Transcription error:', error)
      })

      providerRef.current.onStatus((status) => {
        console.log('[Proto] Connection status:', status)
        setConnectionStatus(status)
      })
    }

    if (providerRef.current.isSupported()) {
      setIsListening(true)
      await providerRef.current.start()
    } else {
      console.error('[Proto] Deepgram not configured. Set VITE_DEEPGRAM_API_KEY in .env')
    }
  }, [addTranscriptLine, clearInterim, scheduleFileWrite, setInterimText, setIsListening, setConnectionStatus])

  const stop = useCallback(() => {
    if (providerRef.current) {
      providerRef.current.stop()
    }
    setIsListening(false)
  }, [setIsListening])

  const toggle = useCallback(async () => {
    if (isListening) {
      stop()
    } else {
      await start()
    }
  }, [isListening, start, stop])

  useEffect(() => {
    return () => {
      if (providerRef.current) {
        providerRef.current.stop()
      }
      if (writeTimeoutRef.current) {
        clearTimeout(writeTimeoutRef.current)
      }
    }
  }, [])

  return {
    isListening,
    start,
    stop,
    toggle,
    isSupported: () => !!DEEPGRAM_API_KEY,
  }
}
