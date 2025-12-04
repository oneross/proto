// Abstract interface for transcription providers
// Allows swapping between Web Speech, Deepgram, OpenAI

export interface TranscriptionProvider {
  start(): void
  stop(): void
  onInterim(callback: (text: string) => void): void
  onFinal(callback: (text: string) => void): void
  onError(callback: (error: Error) => void): void
  onStatus(callback: (status: 'connected' | 'disconnected' | 'reconnecting') => void): void
  isSupported(): boolean
}

export type TranscriptionProviderType = 'webspeech' | 'deepgram' | 'openai'
