import { create } from 'zustand'

export type Mode = 'START' | 'SPEC' | 'WIREFRAME' | 'DEMO' | 'SHIP'

interface TranscriptLine {
  timestamp: string
  text: string
  isInterim: boolean
}

interface AppState {
  // Mode
  mode: Mode
  setMode: (mode: Mode) => void

  // Transcription
  isListening: boolean
  setIsListening: (listening: boolean) => void
  connectionStatus: 'disconnected' | 'connected' | 'reconnecting'
  setConnectionStatus: (status: 'disconnected' | 'connected' | 'reconnecting') => void
  transcriptLines: TranscriptLine[]
  interimText: string
  addTranscriptLine: (text: string, isInterim: boolean) => void
  setInterimText: (text: string) => void
  clearInterim: () => void
  clearTranscript: () => void

  // Audio
  audioLevel: number
  setAudioLevel: (level: number) => void

  // UI State
  showSettings: boolean
  setShowSettings: (show: boolean) => void
  showTrace: boolean
  setShowTrace: (show: boolean) => void

  // Spec content (loaded from file)
  specContent: string
  setSpecContent: (content: string) => void

  // Hints
  currentHint: string
  setCurrentHint: (hint: string) => void

  // Trace log
  traceLines: string[]
  setTraceLines: (lines: string[]) => void
}

export const useAppStore = create<AppState>((set) => ({
  // Mode
  mode: 'START',
  setMode: (mode) => set({ mode }),

  // Transcription
  isListening: false,
  setIsListening: (isListening) => set({ isListening }),
  connectionStatus: 'disconnected',
  setConnectionStatus: (connectionStatus) => set({ connectionStatus }),
  transcriptLines: [],
  interimText: '',
  addTranscriptLine: (text, isInterim) =>
    set((state) => ({
      transcriptLines: [
        ...state.transcriptLines,
        {
          timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
          text,
          isInterim,
        },
      ],
    })),
  setInterimText: (interimText) => set({ interimText }),
  clearInterim: () => set({ interimText: '' }),
  clearTranscript: () => set({ transcriptLines: [], interimText: '' }),

  // Audio
  audioLevel: 0,
  setAudioLevel: (audioLevel) => set({ audioLevel }),

  // UI State
  showSettings: false,
  setShowSettings: (showSettings) => set({ showSettings }),
  showTrace: false,
  setShowTrace: (showTrace) => set({ showTrace }),

  // Spec
  specContent: '',
  setSpecContent: (specContent) => set({ specContent }),

  // Hints
  currentHint: 'What problem are you trying to solve?',
  setCurrentHint: (currentHint) => set({ currentHint }),

  // Trace
  traceLines: [],
  setTraceLines: (traceLines) => set({ traceLines: traceLines.slice(-100) }),
}))
