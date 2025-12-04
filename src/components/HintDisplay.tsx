import { useAppStore } from '../stores/appStore'

interface HintDisplayProps {
  className?: string
}

export function HintDisplay({ className = '' }: HintDisplayProps) {
  const currentHint = useAppStore((state) => state.currentHint)

  return (
    <div className={`flex items-center justify-center p-6 ${className}`}>
      <div className="text-center">
        <p className="text-xl md:text-2xl font-medium text-white leading-relaxed max-w-md">
          {currentHint}
        </p>
        <p className="mt-4 text-sm text-gray-500">
          Discuss this to improve the spec
        </p>
      </div>
    </div>
  )
}
