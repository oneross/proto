import { useState } from 'react'
import { CreatePoll } from './components/CreatePoll'
import { VotePoll } from './components/VotePoll'
import { Results } from './components/Results'

type Screen = 'create' | 'vote' | 'results'

interface Poll {
  question: string
  options: string[]
  votes: number[]
}

const PHRASES = [
  "New Poll, Yo! 🎯",
  "What's the Vibe? 🤔",
  "Decision Time! ⚡",
  "Let's Settle This! 🎲"
]

export default function App() {
  const [screen, setScreen] = useState<Screen>('create')
  const [poll, setPoll] = useState<Poll | null>(null)

  const handleCreatePoll = (question: string, options: string[]) => {
    setPoll({
      question,
      options,
      votes: options.map(() => 0)
    })
    setScreen('vote')
  }

  const handleVote = (optionIndex: number) => {
    if (poll) {
      const newVotes = [...poll.votes]
      newVotes[optionIndex]++
      setPoll({ ...poll, votes: newVotes })
      setScreen('results')
    }
  }

  const handleBackToCreate = () => {
    setPoll(null)
    setScreen('create')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-4">
      <div className="max-w-md mx-auto">
        {screen === 'create' && (
          <CreatePoll
            onSubmit={handleCreatePoll}
            randomPhrase={PHRASES[Math.floor(Math.random() * PHRASES.length)]}
          />
        )}
        {screen === 'vote' && poll && (
          <VotePoll
            question={poll.question}
            options={poll.options}
            onVote={handleVote}
          />
        )}
        {screen === 'results' && poll && (
          <Results
            question={poll.question}
            options={poll.options}
            votes={poll.votes}
            onNewPoll={handleBackToCreate}
          />
        )}
      </div>
    </div>
  )
}
