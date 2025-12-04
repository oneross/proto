import { TranscriptionProvider } from './TranscriptionProvider'
import '../types/speech-recognition.d.ts'

export class WebSpeechProvider implements TranscriptionProvider {
  private recognition: SpeechRecognition | null = null
  private interimCallback: ((text: string) => void) | null = null
  private finalCallback: ((text: string) => void) | null = null
  private errorCallback: ((error: Error) => void) | null = null
  private isRunning = false
  private shouldRestart = false

  constructor() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    console.log('[WebSpeech] SpeechRecognition available:', !!SpeechRecognition)

    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition()
      this.recognition.continuous = true
      this.recognition.interimResults = true
      this.recognition.lang = 'en-US'
      console.log('[WebSpeech] Recognition configured')

      this.recognition.onstart = () => {
        console.log('[WebSpeech] Recognition started')
      }

      this.recognition.onaudiostart = () => {
        console.log('[WebSpeech] Audio capture started')
      }

      this.recognition.onspeechstart = () => {
        console.log('[WebSpeech] Speech detected')
      }

      this.recognition.onspeechend = () => {
        console.log('[WebSpeech] Speech ended')
      }

      this.recognition.onresult = (event: SpeechRecognitionEvent) => {
        console.log('[WebSpeech] Got result event:', event.results.length, 'results')
        let interimTranscript = ''
        let finalTranscript = ''

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          console.log('[WebSpeech] Result', i, ':', transcript, 'isFinal:', event.results[i].isFinal)
          if (event.results[i].isFinal) {
            finalTranscript += transcript
          } else {
            interimTranscript += transcript
          }
        }

        if (interimTranscript && this.interimCallback) {
          console.log('[WebSpeech] Calling interim callback:', interimTranscript)
          this.interimCallback(interimTranscript)
        }

        if (finalTranscript && this.finalCallback) {
          console.log('[WebSpeech] Calling final callback:', finalTranscript)
          this.finalCallback(finalTranscript)
        }
      }

      this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.log('[WebSpeech] Error:', event.error, event.message)
        // Don't treat 'no-speech' as a fatal error - just restart
        if (event.error === 'no-speech') {
          return
        }

        if (this.errorCallback) {
          this.errorCallback(new Error(`Speech recognition error: ${event.error}`))
        }
      }

      this.recognition.onend = () => {
        console.log('[WebSpeech] Recognition ended, shouldRestart:', this.shouldRestart)
        this.isRunning = false
        // Auto-restart if we should still be listening
        if (this.shouldRestart) {
          setTimeout(() => {
            if (this.shouldRestart) {
              console.log('[WebSpeech] Restarting...')
              this.startRecognition()
            }
          }, 100)
        }
      }
    }
  }

  private startRecognition() {
    console.log('[WebSpeech] startRecognition called, isRunning:', this.isRunning)
    if (this.recognition && !this.isRunning) {
      try {
        this.recognition.start()
        this.isRunning = true
        console.log('[WebSpeech] recognition.start() called')
      } catch (e) {
        console.log('[WebSpeech] start error (probably already running):', e)
      }
    }
  }

  isSupported(): boolean {
    return this.recognition !== null
  }

  start(): void {
    this.shouldRestart = true
    this.startRecognition()
  }

  stop(): void {
    this.shouldRestart = false
    if (this.recognition && this.isRunning) {
      this.recognition.stop()
      this.isRunning = false
    }
  }

  onInterim(callback: (text: string) => void): void {
    this.interimCallback = callback
  }

  onFinal(callback: (text: string) => void): void {
    this.finalCallback = callback
  }

  onError(callback: (error: Error) => void): void {
    this.errorCallback = callback
  }

  onStatus(_callback: (status: 'connected' | 'disconnected' | 'reconnecting') => void): void {
    // Web Speech API doesn't have explicit connection status
    // Status is implicit in start/stop calls
  }
}
