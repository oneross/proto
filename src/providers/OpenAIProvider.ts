import { TranscriptionProvider } from './TranscriptionProvider'

// Stub implementation for OpenAI Whisper
// TODO: Implement when ready to upgrade from Web Speech

export class OpenAIProvider implements TranscriptionProvider {
  private apiKey: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  isSupported(): boolean {
    return !!this.apiKey
  }

  start(): void {
    console.warn('OpenAIProvider not yet implemented')
    // TODO: Set up audio chunking and periodic API calls
    // Whisper API doesn't support streaming, so we need to:
    // 1. Capture audio chunks (e.g., every 5 seconds)
    // 2. Send to /v1/audio/transcriptions
    // 3. Stitch results together
  }

  stop(): void {
    // TODO: Stop audio capture and flush remaining audio
  }

  onInterim(callback: (text: string) => void): void {
    // OpenAI doesn't have true interim - could show "processing..." state
    void callback
  }

  onFinal(callback: (text: string) => void): void {
    void callback
  }

  onError(callback: (error: Error) => void): void {
    void callback
  }

  onStatus(_callback: (status: 'connected' | 'disconnected' | 'reconnecting') => void): void {
    // TODO: Implement when OpenAI provider is ready
  }
}
