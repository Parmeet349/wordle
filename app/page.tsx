"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Board from "@/components/Board"
import Keyboard from "@/components/Keyboard"
import { evaluateGuess, LetterStatus } from "@/lib/wordLogic"
import dictionary from "@/lib/dictionary.json"
import validGuesses from "@/lib/validGuesses.json"
import confetti from "canvas-confetti"
import Image from "next/image"

type WordEntry = {
  word: string
  hint: string
  difficulty: "Easy" | "Medium" | "Hard"
}

const MAX_ATTEMPTS = 6

export default function Home() {
  const [wordLength, setWordLength] = useState(5)
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Easy")
  const [solution, setSolution] = useState<WordEntry | null>(null)
  const [currentGuess, setCurrentGuess] = useState("")
  const [guesses, setGuesses] = useState<
    { word: string; result: LetterStatus[] }[]
  >([])
  const [usedKeys, setUsedKeys] = useState<Record<string, LetterStatus>>({})
  const [message, setMessage] = useState("")
  const [gameOver, setGameOver] = useState(false)
  const [showWinModal, setShowWinModal] = useState(false)

  useEffect(() => {
    restartGame()
  }, [wordLength, difficulty])

  function restartGame() {
    const words = dictionary[wordLength.toString() as keyof typeof dictionary] as WordEntry[]
    if (!words) return

    const filtered = words.filter(w => w.difficulty === difficulty)
    if (filtered.length === 0) return

    const randomWord = filtered[Math.floor(Math.random() * filtered.length)]

    setSolution(randomWord)
    setCurrentGuess("")
    setGuesses([])
    setUsedKeys({})
    setMessage("")
    setGameOver(false)
    setShowWinModal(false)
  }

  function handleKey(key: string) {
    if (!solution || gameOver) return

    if (key === "Enter") {
      if (currentGuess.length !== wordLength) return

      const validWords =
        dictionary[wordLength.toString() as keyof typeof dictionary] as WordEntry[]

      const allValidGuesses = validGuesses[wordLength.toString() as keyof typeof validGuesses] as string[]

      const isValidGuess =
        validWords.some(w => w.word === currentGuess) ||
        allValidGuesses.includes(currentGuess)

      if (!isValidGuess) {
        setMessage("Word not in dictionary")
        setTimeout(() => setMessage(""), 1500)
        return
      }

      const result = evaluateGuess(currentGuess, solution.word)

      setGuesses(prev => {
        const newGuesses = [...prev, { word: currentGuess, result }]

        // WIN
        if (currentGuess === solution.word) {
          setGameOver(true)
          setShowWinModal(true)

          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 }
          })

          return newGuesses
        }

        // LOSE
        if (newGuesses.length >= MAX_ATTEMPTS) {
          setMessage(`Game Over! Word was "${solution.word}"`)
          setGameOver(true)
        }

        return newGuesses
      })

      setUsedKeys(prev => {
        const updated = { ...prev }

        result.forEach((status, i) => {
          const letter = currentGuess[i]
          const currentStatus = updated[letter]

          if (currentStatus === "correct") return
          if (currentStatus === "present" && status === "absent") return

          updated[letter] = status
        })

        return updated
      })

      setCurrentGuess("")
      return
    }

    if (key === "Backspace") {
      setCurrentGuess(prev => prev.slice(0, -1))
      return
    }

    if (/^[a-zA-Z]$/.test(key)) {
      setCurrentGuess(prev =>
        prev.length < wordLength
          ? prev + key.toLowerCase()
          : prev
      )
    }
  }

  useEffect(() => {
    function listener(e: KeyboardEvent) {
      if (gameOver) return
      if (e.key === "Enter") handleKey("Enter")
      else if (e.key === "Backspace") handleKey("Backspace")
      else if (/^[a-zA-Z]$/.test(e.key)) handleKey(e.key)
    }

    window.addEventListener("keydown", listener)
    return () => window.removeEventListener("keydown", listener)
  }, [currentGuess, guesses, solution, gameOver])

  const showHint = guesses.length >= 3 && !gameOver

  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center pt-12 relative">
      <div className="flex items-center gap-4">
        <Image src="/logo.svg" alt="Wordle Logo" width={48} height={48} className="rounded-xl" />
        <h1 className="text-4xl font-bold">Wordle</h1>
      </div>

      {/* Word Length */}
      <div className="mt-6 flex gap-6">
        <div>
          <label className="mr-2 font-semibold">Length:</label>
          <select
            value={wordLength}
            onChange={e => setWordLength(Number(e.target.value))}
            className="bg-gray-800 border border-gray-600 px-3 py-1 rounded"
          >
            {[5, 6, 7].map(length => (
              <option key={length} value={length}>
                {length}
              </option>
            ))}
          </select>
        </div>

        {/* Difficulty Selector */}
        <div>
          <label className="mr-2 font-semibold">Difficulty:</label>
          <select
            value={difficulty}
            onChange={e =>
              setDifficulty(e.target.value as "Easy" | "Medium" | "Hard")
            }
            className="bg-gray-800 border border-gray-600 px-3 py-1 rounded"
          >
            {["Easy", "Medium", "Hard"].map(level => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Hint unlock */}
      {solution && showHint && (
        <div className="mt-4 text-gray-300 italic max-w-md text-center">
          💡 Hint: {solution.hint}
        </div>
      )}

      {message && (
        <div className="mt-4 text-red-400 font-semibold">
          {message}
        </div>
      )}

      <Board
        guesses={guesses}
        currentGuess={currentGuess}
        wordLength={wordLength}
        maxAttempts={MAX_ATTEMPTS}
      />

      <Keyboard onKey={handleKey} usedKeys={usedKeys} />

      <button
        onClick={restartGame}
        className="mt-8 px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-bold transition"
      >
        Restart Game
      </button>

      {/* Animated Win Modal */}
      <AnimatePresence>
        {showWinModal && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/70 flex items-center justify-center"
          >
            <motion.div
              initial={{ y: -50 }}
              animate={{ y: 0 }}
              className="bg-gray-900 p-8 rounded-xl text-center shadow-xl"
            >
              <h2 className="text-2xl font-bold mb-4">
                🎉 You Won!
              </h2>
              <p className="mb-6">
                The word was "{solution?.word}"
              </p>
              <button
                onClick={restartGame}
                className="px-6 py-2 bg-green-600 hover:bg-green-700 rounded font-bold"
              >
                Play Again
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}