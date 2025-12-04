import { useState } from 'react'

interface CreatePollProps {
  onSubmit: (question: string, options: string[]) => void
  randomPhrase: string
}

export function CreatePoll({ onSubmit, randomPhrase }: CreatePollProps) {
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(['', ''])

  const addOption = () => {
    if (options.length < 6) {
      setOptions([...options, ''])
    }
  }

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options]
    newOptions[index] = value
    setOptions(newOptions)
  }

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index))
    }
  }

  const handleSubmit = () => {
    const validOptions = options.filter(o => o.trim())
    if (question.trim() && validOptions.length >= 2) {
      onSubmit(question.trim(), validOptions)
    }
  }

  const isValid = question.trim() && options.filter(o => o.trim()).length >= 2

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6">
      <h1 className="text-2xl font-bold text-center text-gray-800">
        {randomPhrase}
      </h1>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-2">
          Your Question
        </label>
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="What should we decide?"
          className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:outline-none transition-colors text-lg"
        />
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-600">
          Options
        </label>
        {options.map((option, index) => (
          <div key={index} className="flex gap-2">
            <input
              type="text"
              value={option}
              onChange={(e) => updateOption(index, e.target.value)}
              placeholder={`Option ${index + 1}`}
              className="flex-1 px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:outline-none transition-colors"
            />
            {options.length > 2 && (
              <button
                onClick={() => removeOption(index)}
                className="px-3 text-gray-400 hover:text-red-500 transition-colors"
              >
                ✕
              </button>
            )}
          </div>
        ))}

        {options.length < 6 && (
          <button
            onClick={addOption}
            className="w-full py-2 text-blue-500 hover:text-blue-600 font-medium transition-colors"
          >
            + Add Option
          </button>
        )}
      </div>

      <button
        onClick={handleSubmit}
        disabled={!isValid}
        className={`w-full py-4 rounded-xl text-white text-lg font-bold transition-all transform
          ${isValid
            ? 'bg-gradient-to-r from-blue-500 to-purple-500 hover:scale-[1.02] active:scale-[0.98] shadow-lg'
            : 'bg-gray-300 cursor-not-allowed'
          }`}
      >
        🚀 Let's Gooo!
      </button>
    </div>
  )
}
