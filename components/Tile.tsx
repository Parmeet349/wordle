"use client"

import { LetterStatus } from "@/lib/wordLogic"
import { motion } from "framer-motion"

type Props = {
    letter?: string
    status?: LetterStatus
    reveal: boolean
}

export default function Tile({ letter, status, reveal }: Props) {
    const bg =
        status === "correct"
            ? "bg-green-500 border-green-500"
            : status === "present"
                ? "bg-yellow-500 border-yellow-500"
                : status === "absent"
                    ? "bg-gray-700 border-gray-700"
                    : "bg-gray-900 border-gray-700"

    return (
        <motion.div
            initial={{ scale: 1 }}
            animate={{
                scale: reveal ? [1, 1.1, 1] : 1,
            }}
            transition={{ duration: 0.3 }}
            className={`w-14 h-14 border-2 flex items-center justify-center text-xl font-bold uppercase ${bg}`}
        >
            {letter}
        </motion.div>
    )
}