"use client"

import { LetterStatus } from "@/lib/wordLogic"

type Props = {
    onKey: (key: string) => void
    usedKeys: Record<string, LetterStatus>
}

const rows = [
    "QWERTYUIOP",
    "ASDFGHJKL",
    "ZXCVBNM",
]

export default function Keyboard({ onKey, usedKeys }: Props) {
    function getKeyColor(letter: string) {
        const status = usedKeys[letter.toLowerCase()]

        if (status === "correct") return "bg-green-500 text-white"
        if (status === "present") return "bg-yellow-500 text-white"
        if (status === "absent") return "bg-gray-700 text-white"

        return "bg-gray-500 text-white"
    }

    return (
        <div className="mt-10 space-y-2">
            {rows.map((row, i) => (
                <div key={i} className="flex justify-center gap-2">
                    {i === 2 && (
                        <button
                            onClick={() => onKey("Enter")}
                            // className="px-4 py-2 bg-gray-600 rounded text-sm font-bold"
                            className="px-3 py-3 rounded font-bold text-base active:scale-95 transition"
                        >
                            Enter
                        </button>
                    )}

                    {row.split("").map(letter => (
                        <button
                            key={letter}
                            onClick={() => onKey(letter)}
                            // className={`px-3 py-2 rounded font-bold ${getKeyColor(letter)}`}
                            className={`px-3 py-3 rounded font-bold text-base active:scale-95 transition ${getKeyColor(letter)}`}
                        >
                            {letter}
                        </button>
                    ))}

                    {i === 2 && (
                        <button
                            onClick={() => onKey("Backspace")}
                            // className="px-4 py-2 bg-gray-600 rounded text-sm font-bold"
                            className="px-3 py-3 rounded font-bold text-base active:scale-95 transition"
                        >
                            ⌫
                        </button>
                    )}
                </div>
            ))}
        </div>
    )
}