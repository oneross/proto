import { useState } from 'react'
import { useAppStore, Mode } from './stores/appStore'
import { useFileWatcher } from './hooks/useFileWatcher'
import { useAudioAnalyser } from './hooks/useAudioAnalyser'
import { TranscriptionPanel } from './components/TranscriptionPanel'
import { ParticleRing } from './components/ParticleRing'
import { SpecViewer } from './components/SpecViewer'
import { HintDisplay } from './components/HintDisplay'
import { WireframeRenderer } from './components/WireframeRenderer'
import { GuestAppFrame } from './components/GuestAppFrame'

function TopPanel() {
  const mode = useAppStore((state) => state.mode)

  switch (mode) {
    case 'START':
      return (
        <div className="w-full h-full">
          <ParticleRing />
        </div>
      )

    case 'SPEC':
      return (
        <div className="w-full h-full flex">
          {/* Left: Spec */}
          <div className="w-1/2 h-full border-r border-dark-border">
            <SpecViewer />
          </div>
          {/* Right: Ring + Hints */}
          <div className="w-1/2 h-full flex flex-col">
            <div className="h-3/5">
              <ParticleRing />
            </div>
            <div className="h-2/5 border-t border-dark-border">
              <HintDisplay />
            </div>
          </div>
        </div>
      )

    case 'WIREFRAME':
      return (
        <div className="w-full h-full flex">
          {/* Left: Spec */}
          <div className="w-1/2 h-full border-r border-dark-border">
            <SpecViewer />
          </div>
          {/* Right: Wireframe */}
          <div className="w-1/2 h-full">
            <WireframeRenderer />
          </div>
        </div>
      )

    case 'DEMO':
      return (
        <div className="w-full h-full flex">
          {/* Left: Spec (narrower) */}
          <div className="w-2/5 h-full border-r border-dark-border">
            <SpecViewer />
          </div>
          {/* Right: Live app */}
          <div className="w-3/5 h-full">
            <GuestAppFrame />
          </div>
        </div>
      )

    case 'SHIP':
      return (
        <div className="w-full h-full flex items-center justify-center">
          <div className="text-center">
            <svg
              className="w-20 h-20 mx-auto mb-6 text-accent-green"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h2 className="text-2xl font-medium text-white mb-4">Ready to Ship</h2>
            <p className="text-gray-400 mb-6 max-w-md">
              Your app has been generated and is ready for download.
            </p>
            <button
              onClick={() => {
                // TODO: Trigger download of zip
                alert('Download functionality coming soon')
              }}
              className="px-6 py-3 bg-accent-green hover:bg-green-600 text-white font-medium rounded-xl transition-all hover:scale-105"
            >
              Download Project
            </button>
          </div>
        </div>
      )

    default:
      return null
  }
}

function ModeIndicator() {
  const mode = useAppStore((state) => state.mode)
  const setMode = useAppStore((state) => state.setMode)
  const [isOpen, setIsOpen] = useState(false)

  const modes: Array<{ name: Mode; color: string }> = [
    { name: 'START', color: 'bg-gray-500' },
    { name: 'SPEC', color: 'bg-accent-blue' },
    { name: 'WIREFRAME', color: 'bg-accent-purple' },
    { name: 'DEMO', color: 'bg-accent-green' },
    { name: 'SHIP', color: 'bg-green-500' },
  ]

  const currentMode = modes.find(m => m.name === mode) || modes[0]

  const handleModeSelect = async (newMode: Mode) => {
    setIsOpen(false)
    if (newMode !== mode) {
      // Update local state
      setMode(newMode)
      // Write to file server
      try {
        await fetch('http://localhost:3001/file/MODE.md', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: newMode }),
        })
      } catch (e) {
        console.error('Failed to update MODE.md:', e)
      }
    }
  }

  return (
    <div className="absolute top-4 left-4 z-20">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-dark-card transition-colors cursor-pointer"
      >
        <div className={`w-2 h-2 rounded-full ${currentMode.color}`} />
        <span className="text-xs font-mono text-gray-400 uppercase tracking-wider">
          {mode}
        </span>
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          {/* Dropdown */}
          <div className="absolute top-full left-0 mt-1 py-1 bg-dark-card border border-dark-border rounded-lg shadow-xl z-20 min-w-[140px]">
            {modes.map((m) => (
              <button
                key={m.name}
                onClick={() => handleModeSelect(m.name)}
                className={`w-full flex items-center gap-2 px-3 py-2 hover:bg-dark-border/50 transition-colors text-left ${
                  m.name === mode ? 'bg-dark-border/30' : ''
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${m.color}`} />
                <span className="text-xs font-mono text-gray-300 uppercase tracking-wider">
                  {m.name}
                </span>
                {m.name === mode && (
                  <svg className="w-3 h-3 text-accent-green ml-auto" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default function App() {
  // Initialize hooks
  useFileWatcher()
  useAudioAnalyser()

  return (
    <div className="h-screen w-screen bg-dark-bg flex flex-col overflow-hidden">
      {/* Top panel - flex grow */}
      <div className="flex-1 relative min-h-0">
        <ModeIndicator />
        <TopPanel />
      </div>

      {/* Bottom panel - fixed height, compact */}
      <div className="h-44 shrink-0">
        <TranscriptionPanel />
      </div>
    </div>
  )
}
