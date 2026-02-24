export type LetterStatus = "correct" | "present" | "absent"

export function evaluateGuess(
    guess: string,
    solution: string
): LetterStatus[] {
    const length = solution.length
    const result: LetterStatus[] = Array(length).fill("absent")
    const solutionLetters = solution.split("")

    // First pass: correct
    for (let i = 0; i < length; i++) {
        if (guess[i] === solution[i]) {
            result[i] = "correct"
            solutionLetters[i] = ""
        }
    }

    // Second pass: present
    for (let i = 0; i < length; i++) {
        if (result[i] === "correct") continue

        const index = solutionLetters.indexOf(guess[i])
        if (index !== -1) {
            result[i] = "present"
            solutionLetters[index] = ""
        }
    }

    return result
}