import { useEffect, useRef, useCallback } from 'react'
import { useAppStore } from '../stores/appStore'

export function useAudioAnalyser() {
  const setAudioLevel = useAppStore((state) => state.setAudioLevel)
  const isListening = useAppStore((state) => state.isListening)

  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null)
  const animationFrameRef = useRef<number | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const updateLevel = useCallback(() => {
    if (analyserRef.current) {
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
      analyserRef.current.getByteFrequencyData(dataArray)

      // Calculate average volume level (0-1)
      const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length
      const normalizedLevel = average / 255

      setAudioLevel(normalizedLevel)
    }

    animationFrameRef.current = requestAnimationFrame(updateLevel)
  }, [setAudioLevel])

  const startAnalyser = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      audioContextRef.current = new AudioContext()
      analyserRef.current = audioContextRef.current.createAnalyser()
      analyserRef.current.fftSize = 256

      sourceRef.current = audioContextRef.current.createMediaStreamSource(stream)
      sourceRef.current.connect(analyserRef.current)

      updateLevel()
    } catch (error) {
      console.error('Failed to start audio analyser:', error)
    }
  }, [updateLevel])

  const stopAnalyser = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }

    if (sourceRef.current) {
      sourceRef.current.disconnect()
      sourceRef.current = null
    }

    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }

    analyserRef.current = null
    setAudioLevel(0)
  }, [setAudioLevel])

  useEffect(() => {
    if (isListening) {
      startAnalyser()
    } else {
      stopAnalyser()
    }

    return () => {
      stopAnalyser()
    }
  }, [isListening, startAnalyser, stopAnalyser])
}
