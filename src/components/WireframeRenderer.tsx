import { useEffect, useState, useMemo } from 'react'

interface WireframeRendererProps {
  className?: string
}

export function WireframeRenderer({ className = '' }: WireframeRendererProps) {
  const [wireframeHtml, setWireframeHtml] = useState<string>('')
  const [version, setVersion] = useState(0)

  // Create a simple hash of the content to detect changes
  const contentHash = useMemo(() => {
    if (!wireframeHtml) return 0
    let hash = 0
    for (let i = 0; i < Math.min(wireframeHtml.length, 1000); i++) {
      hash = ((hash << 5) - hash) + wireframeHtml.charCodeAt(i)
      hash = hash & hash
    }
    return hash
  }, [wireframeHtml])

  useEffect(() => {
    const fetchWireframe = async () => {
      try {
        // Fetch from file server to avoid Vite script injection
        const response = await fetch(`http://localhost:3001/file/WIREFRAME.html?t=${Date.now()}`)
        if (response.ok) {
          const html = await response.text()
          // Only update if content actually changed
          setWireframeHtml(prevHtml => {
            if (prevHtml !== html) {
              setVersion(v => v + 1)
              return html
            }
            return prevHtml
          })
        }
      } catch {
        // File doesn't exist yet
      }
    }

    fetchWireframe()
    const interval = setInterval(fetchWireframe, 2000)

    return () => clearInterval(interval)
  }, [])

  if (!wireframeHtml) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <div className="text-center text-gray-500">
          <svg
            className="w-16 h-16 mx-auto mb-4 opacity-50"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
            />
          </svg>
          <p>Wireframe generating...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`h-full overflow-auto bg-white ${className}`}>
      <iframe
        key={`wireframe-${version}-${contentHash}`}
        srcDoc={wireframeHtml}
        className="w-full h-full border-0"
        title="Wireframe Preview"
        sandbox="allow-scripts"
        tabIndex={-1}
      />
    </div>
  )
}
