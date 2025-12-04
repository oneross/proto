import { useState, useEffect, useRef } from 'react'

interface GuestAppFrameProps {
  className?: string
  port?: number
}

// Inline particle ring for building state
function BuildingAnimation({ progress }: { progress: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const size = 200
    canvas.width = size
    canvas.height = size

    const particles: { angle: number; radius: number; speed: number; size: number }[] = []
    for (let i = 0; i < 40; i++) {
      particles.push({
        angle: (i / 40) * Math.PI * 2,
        radius: 60 + Math.random() * 20,
        speed: 0.01 + Math.random() * 0.02,
        size: 2 + Math.random() * 3,
      })
    }

    let animationId: number
    const animate = () => {
      ctx.clearRect(0, 0, size, size)
      const cx = size / 2
      const cy = size / 2

      particles.forEach((p) => {
        p.angle += p.speed
        const x = cx + Math.cos(p.angle) * p.radius
        const y = cy + Math.sin(p.angle) * p.radius

        ctx.beginPath()
        ctx.arc(x, y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(99, 102, 241, ${0.3 + Math.sin(p.angle) * 0.3})`
        ctx.fill()
      })

      animationId = requestAnimationFrame(animate)
    }

    animate()
    return () => cancelAnimationFrame(animationId)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center gap-6">
      <canvas ref={canvasRef} className="w-48 h-48" />
      <div className="text-center">
        <p className="text-xl font-medium text-gray-700 mb-4">Building your app...</p>
        <div className="w-64 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-sm text-gray-500 mt-2">{Math.round(progress)}%</p>
      </div>
    </div>
  )
}

export function GuestAppFrame({ className = '', port = 5174 }: GuestAppFrameProps) {
  const [status, setStatus] = useState<'checking' | 'building' | 'ready'>('checking')
  const [progress, setProgress] = useState(0)
  const checkCountRef = useRef(0)

  const url = `http://localhost:${port}`

  useEffect(() => {
    const checkServer = async () => {
      try {
        const response = await fetch(url, { mode: 'no-cors' })
        void response
        setStatus('ready')
        setProgress(100)
      } catch {
        checkCountRef.current++
        setStatus('building')
        // Simulate progress based on check attempts (converges toward 90%)
        setProgress((prev) => Math.min(90, prev + (90 - prev) * 0.15))
      }
    }

    checkServer()
    const interval = setInterval(checkServer, 2000)

    return () => clearInterval(interval)
  }, [url])

  if (status === 'checking' || status === 'building') {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 ${className}`}>
        <BuildingAnimation progress={progress} />
      </div>
    )
  }

  return (
    <div className={`h-full ${className}`}>
      <iframe
        src={url}
        className="w-full h-full border-0 bg-white"
        title="Guest App"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        tabIndex={-1}
      />
    </div>
  )
}
