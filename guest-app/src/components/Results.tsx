interface ResultsProps {
  question: string
  options: string[]
  votes: number[]
  onNewPoll: () => void
}

export function Results({ question, options, votes, onNewPoll }: ResultsProps) {
  const totalVotes = votes.reduce((a, b) => a + b, 0)
  const maxVotes = Math.max(...votes)

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6">
      <h1 className="text-2xl font-bold text-center text-gray-800">
        {question}
      </h1>

      <div className="space-y-4">
        {options.map((option, index) => {
          const percent = totalVotes > 0 ? Math.round((votes[index] / totalVotes) * 100) : 0
          const isWinner = votes[index] === maxVotes && maxVotes > 0

          return (
            <div key={index} className="space-y-1">
              <div className="flex justify-between items-center">
                <span className={`font-medium ${isWinner ? 'text-purple-600' : 'text-gray-600'}`}>
                  {percent}%
                </span>
                <span className={`text-sm ${isWinner ? 'text-purple-600 font-medium' : 'text-gray-500'}`}>
                  {option} {isWinner && '👑'}
                </span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isWinner
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500'
                      : 'bg-gradient-to-r from-blue-400 to-blue-500'
                  }`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      <p className="text-center text-gray-500">
        {totalVotes} vote{totalVotes !== 1 ? 's' : ''} total
      </p>

      <div className="flex gap-3">
        <button
          onClick={copyLink}
          className="flex-1 py-3 rounded-xl border-2 border-gray-200
            hover:border-blue-400 hover:bg-blue-50
            transition-all font-medium text-gray-600"
        >
          📋 Yoink!
        </button>
        <button
          onClick={onNewPoll}
          className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500
            text-white font-bold hover:scale-[1.02] active:scale-[0.98]
            transition-all shadow-lg"
        >
          New Poll
        </button>
      </div>
    </div>
  )
}
