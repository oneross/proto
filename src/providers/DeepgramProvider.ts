import { TranscriptionProvider } from './TranscriptionProvider'

interface DeepgramResult {
  channel: {
    alternatives: Array<{
      transcript: string
      confidence: number
      words?: Array<{
        word: string
        start: number
        end: number
        confidence: number
      }>
    }>
  }
  is_final: boolean
  speech_final: boolean
}

interface DeepgramMessage {
  type: string
  channel?: DeepgramResult['channel']
  is_final?: boolean
  speech_final?: boolean
}

export class DeepgramProvider implements TranscriptionProvider {
  private apiKey: string
  private socket: WebSocket | null = null
  private stream: MediaStream | null = null
  private interimCallback: ((text: string) => void) | null = null
  private finalCallback: ((text: string) => void) | null = null
  private errorCallback: ((error: Error) => void) | null = null
  private statusCallback: ((status: 'connected' | 'disconnected' | 'reconnecting') => void) | null = null
  private isRunning = false
  private shouldReconnect = false
  private reconnectAttempts = 0
  private maxReconnectAttempts = 10
  private reconnectDelay = 500
  private keepAliveInterval: ReturnType<typeof setInterval> | null = null

  constructor(apiKey: string) {
    this.apiKey = apiKey
    console.log('[Deepgram] Provider initialized, key present:', !!apiKey)
  }

  onStatus(callback: (status: 'connected' | 'disconnected' | 'reconnecting') => void): void {
    this.statusCallback = callback
  }

  isSupported(): boolean {
    return !!this.apiKey && typeof WebSocket !== 'undefined'
  }

  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('[Deepgram] Already running')
      return
    }

    if (!this.apiKey) {
      const error = new Error('Deepgram API key not configured')
      console.error('[Deepgram]', error.message)
      this.errorCallback?.(error)
      return
    }

    this.shouldReconnect = true
    this.reconnectAttempts = 0

    try {
      // Only request microphone if we don't have a stream
      if (!this.stream) {
        console.log('[Deepgram] Requesting microphone access...')
        this.stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            sampleRate: 16000,
          }
        })
        console.log('[Deepgram] Microphone access granted')
      }

      // Connect to Deepgram WebSocket
      const url = new URL('wss://api.deepgram.com/v1/listen')
      url.searchParams.set('model', 'nova-2')
      url.searchParams.set('language', 'en-US')
      url.searchParams.set('smart_format', 'true')
      url.searchParams.set('interim_results', 'true')
      url.searchParams.set('utterance_end_ms', '1000')
      url.searchParams.set('vad_events', 'true')
      url.searchParams.set('encoding', 'linear16')
      url.searchParams.set('sample_rate', '16000')

      console.log('[Deepgram] Connecting to WebSocket...')
      this.socket = new WebSocket(url.toString(), ['token', this.apiKey])

      this.socket.onopen = () => {
        console.log('[Deepgram] WebSocket connected')
        this.isRunning = true
        this.reconnectAttempts = 0
        this.statusCallback?.('connected')
        this.startRecording()
        this.startKeepAlive()
      }

      this.socket.onmessage = (event) => {
        try {
          const data: DeepgramMessage = JSON.parse(event.data)

          if (data.type === 'Results' && data.channel) {
            const transcript = data.channel.alternatives[0]?.transcript || ''

            if (transcript) {
              if (data.is_final) {
                console.log('[Deepgram] Final:', transcript)
                this.finalCallback?.(transcript)
              } else {
                console.log('[Deepgram] Interim:', transcript)
                this.interimCallback?.(transcript)
              }
            }
          } else if (data.type === 'UtteranceEnd') {
            console.log('[Deepgram] Utterance ended')
          } else if (data.type === 'Metadata') {
            console.log('[Deepgram] Metadata received')
          }
        } catch (e) {
          console.error('[Deepgram] Failed to parse message:', e)
        }
      }

      this.socket.onerror = (event) => {
        console.error('[Deepgram] WebSocket error:', event)
        this.errorCallback?.(new Error('Deepgram WebSocket error'))
      }

      this.socket.onclose = (event) => {
        console.log('[Deepgram] WebSocket closed:', event.code, event.reason)
        this.isRunning = false
        this.stopKeepAlive()

        // Don't stop recording on close - keep the stream alive for reconnection
        // Only stop the audio processing, not the stream itself
        this.stopAudioProcessing()

        // Auto-reconnect if we should still be running
        if (this.shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++
          const delay = Math.min(this.reconnectDelay * Math.pow(1.5, this.reconnectAttempts - 1), 5000) // Cap at 5s
          console.log(`[Deepgram] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`)
          this.statusCallback?.('reconnecting')
          setTimeout(() => {
            if (this.shouldReconnect) {
              this.reconnectWebSocket()
            }
          }, delay)
        } else if (this.shouldReconnect) {
          console.error('[Deepgram] Max reconnection attempts reached')
          this.statusCallback?.('disconnected')
          this.errorCallback?.(new Error('Connection lost - max reconnection attempts reached'))
        }
      }

    } catch (error) {
      console.error('[Deepgram] Failed to start:', error)
      this.errorCallback?.(error as Error)
    }
  }

  private startRecording(): void {
    if (!this.stream || !this.socket) return

    console.log('[Deepgram] Starting audio recording...')

    // Use AudioContext to get raw PCM data
    const audioContext = new AudioContext({ sampleRate: 16000 })
    const source = audioContext.createMediaStreamSource(this.stream)
    const processor = audioContext.createScriptProcessor(4096, 1, 1)

    processor.onaudioprocess = (event) => {
      if (this.socket?.readyState === WebSocket.OPEN) {
        const inputData = event.inputBuffer.getChannelData(0)
        // Convert float32 to int16
        const int16Data = new Int16Array(inputData.length)
        for (let i = 0; i < inputData.length; i++) {
          const s = Math.max(-1, Math.min(1, inputData[i]))
          int16Data[i] = s < 0 ? s * 0x8000 : s * 0x7FFF
        }
        this.socket.send(int16Data.buffer)
      }
    }

    source.connect(processor)
    processor.connect(audioContext.destination)

    // Store for cleanup
    ;(this as any)._audioContext = audioContext
    ;(this as any)._processor = processor
    ;(this as any)._source = source

    console.log('[Deepgram] Audio recording started')
  }

  private startKeepAlive(): void {
    this.stopKeepAlive()
    // Send keep-alive every 8 seconds to prevent timeout
    this.keepAliveInterval = setInterval(() => {
      if (this.socket?.readyState === WebSocket.OPEN) {
        this.socket.send(JSON.stringify({ type: 'KeepAlive' }))
      }
    }, 8000)
  }

  private stopKeepAlive(): void {
    if (this.keepAliveInterval) {
      clearInterval(this.keepAliveInterval)
      this.keepAliveInterval = null
    }
  }

  private stopAudioProcessing(): void {
    console.log('[Deepgram] Stopping audio processing...')

    const ctx = (this as any)._audioContext as AudioContext | undefined
    const proc = (this as any)._processor as ScriptProcessorNode | undefined
    const src = (this as any)._source as MediaStreamAudioSourceNode | undefined

    if (proc && src) {
      src.disconnect()
      proc.disconnect()
    }

    if (ctx && ctx.state !== 'closed') {
      ctx.close()
    }

    ;(this as any)._audioContext = undefined
    ;(this as any)._processor = undefined
    ;(this as any)._source = undefined

    console.log('[Deepgram] Audio processing stopped')
  }

  private stopRecording(): void {
    console.log('[Deepgram] Stopping audio recording...')

    this.stopAudioProcessing()

    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop())
      this.stream = null
    }

    console.log('[Deepgram] Audio recording stopped')
  }

  private async reconnectWebSocket(): Promise<void> {
    console.log('[Deepgram] Reconnecting WebSocket...')

    // Make sure we have a valid stream
    if (!this.stream || !this.stream.active) {
      console.log('[Deepgram] Stream inactive, requesting new microphone access...')
      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            sampleRate: 16000,
          }
        })
      } catch (error) {
        console.error('[Deepgram] Failed to get microphone:', error)
        this.statusCallback?.('disconnected')
        return
      }
    }

    // Connect to Deepgram WebSocket
    const url = new URL('wss://api.deepgram.com/v1/listen')
    url.searchParams.set('model', 'nova-2')
    url.searchParams.set('language', 'en-US')
    url.searchParams.set('smart_format', 'true')
    url.searchParams.set('interim_results', 'true')
    url.searchParams.set('utterance_end_ms', '1000')
    url.searchParams.set('vad_events', 'true')
    url.searchParams.set('encoding', 'linear16')
    url.searchParams.set('sample_rate', '16000')

    try {
      this.socket = new WebSocket(url.toString(), ['token', this.apiKey])

      this.socket.onopen = () => {
        console.log('[Deepgram] WebSocket reconnected')
        this.isRunning = true
        this.reconnectAttempts = 0
        this.statusCallback?.('connected')
        this.startRecording()
        this.startKeepAlive()
      }

      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (data.type === 'Results' && data.channel) {
            const transcript = data.channel.alternatives[0]?.transcript || ''
            if (transcript) {
              if (data.is_final) {
                this.finalCallback?.(transcript)
              } else {
                this.interimCallback?.(transcript)
              }
            }
          }
        } catch (e) {
          console.error('[Deepgram] Failed to parse message:', e)
        }
      }

      this.socket.onerror = () => {
        console.error('[Deepgram] WebSocket reconnection error')
      }

      this.socket.onclose = (event) => {
        console.log('[Deepgram] WebSocket closed during reconnection:', event.code)
        this.isRunning = false
        this.stopKeepAlive()
        this.stopAudioProcessing()

        if (this.shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++
          const delay = Math.min(this.reconnectDelay * Math.pow(1.5, this.reconnectAttempts - 1), 5000)
          console.log(`[Deepgram] Retrying in ${delay}ms...`)
          this.statusCallback?.('reconnecting')
          setTimeout(() => {
            if (this.shouldReconnect) {
              this.reconnectWebSocket()
            }
          }, delay)
        }
      }
    } catch (error) {
      console.error('[Deepgram] Reconnection failed:', error)
      this.statusCallback?.('disconnected')
    }
  }

  stop(): void {
    console.log('[Deepgram] Stopping...')
    this.isRunning = false
    this.shouldReconnect = false // Prevent auto-reconnect on explicit stop
    this.stopKeepAlive()

    if (this.socket) {
      // Send close message to Deepgram
      if (this.socket.readyState === WebSocket.OPEN) {
        this.socket.send(JSON.stringify({ type: 'CloseStream' }))
      }
      this.socket.close()
      this.socket = null
    }

    this.stopRecording()
    this.statusCallback?.('disconnected')
    console.log('[Deepgram] Stopped')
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
}
