"use client"

import Tile from "./Tile"
import { LetterStatus } from "@/lib/wordLogic"

type GuessRow = {
    word: string
    result: LetterStatus[]
}

type Props = {
    guesses: GuessRow[]
    currentGuess: string
    wordLength: number
    maxAttempts: number
}

export default function Board({
    guesses,
    currentGuess,
    wordLength,
    maxAttempts,
}: Props) {
    return (
        <div className="grid gap-2 mt-8">
            {Array.from({ length: maxAttempts }).map((_, rowIndex) => {
                const guess = guesses[rowIndex]

                return (
                    <div key={rowIndex} className="flex gap-2">
                        {Array.from({ length: wordLength }).map((_, colIndex) => {
                            const letter =
                                guess?.word[colIndex] ??
                                (rowIndex === guesses.length
                                    ? currentGuess[colIndex]
                                    : "")

                            const status = guess?.result[colIndex]

                            return (
                                <Tile
                                    key={colIndex}
                                    letter={letter}
                                    status={status}
                                    reveal={!!guess}
                                />
                            )
                        })}
                    </div>
                )
            })}
        </div>
    )
}