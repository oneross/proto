import { useAppStore } from '../stores/appStore'

export function SettingsDrawer() {
  const showTrace = useAppStore((state) => state.showTrace)
  const setShowTrace = useAppStore((state) => state.setShowTrace)
  const setShowSettings = useAppStore((state) => state.setShowSettings)

  return (
    <div className="absolute top-12 right-3 z-20 bg-dark-bg border border-dark-border rounded-lg p-4 shadow-xl min-w-[200px]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-white">Settings</h3>
        <button
          onClick={() => setShowSettings(false)}
          className="text-gray-400 hover:text-white"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="space-y-3">
        {/* Show Trace toggle */}
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm text-gray-300">Show Trace</span>
          <button
            onClick={() => setShowTrace(!showTrace)}
            className={`relative w-10 h-5 rounded-full transition-colors ${
              showTrace ? 'bg-accent-blue' : 'bg-dark-border'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                showTrace ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </label>

        {/* Transcription provider (future) */}
        <div className="pt-2 border-t border-dark-border">
          <label className="block text-sm text-gray-300 mb-2">Provider</label>
          <select
            className="w-full bg-dark-surface border border-dark-border rounded-lg px-3 py-2 text-sm text-white"
            defaultValue="webspeech"
            disabled
          >
            <option value="webspeech">Web Speech API</option>
            <option value="deepgram">Deepgram (coming soon)</option>
            <option value="openai">OpenAI Whisper (coming soon)</option>
          </select>
        </div>
      </div>
    </div>
  )
}
