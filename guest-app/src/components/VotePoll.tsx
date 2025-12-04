interface VotePollProps {
  question: string
  options: string[]
  onVote: (optionIndex: number) => void
}

export function VotePoll({ question, options, onVote }: VotePollProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6">
      <h1 className="text-2xl font-bold text-center text-gray-800">
        {question}
      </h1>

      <div className="space-y-3">
        {options.map((option, index) => (
          <button
            key={index}
            onClick={() => onVote(index)}
            className="w-full py-4 px-6 rounded-xl border-2 border-gray-200
              hover:border-blue-400 hover:bg-blue-50
              active:scale-[0.98] transition-all
              text-left text-lg font-medium text-gray-700
              flex items-center gap-3"
          >
            <span className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-400
              text-white flex items-center justify-center text-sm font-bold">
              {String.fromCharCode(65 + index)}
            </span>
            {option}
          </button>
        ))}
      </div>

      <p className="text-center text-gray-400 text-sm">
        Tap an option to vote
      </p>
    </div>
  )
}
