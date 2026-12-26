import { useRef, useState } from 'react'
import { answerSound, stopVoice } from './audio'

export type GameProps = {
  level: number
  sound: boolean
  paused: boolean
  finish: () => void
  attempt?: (correct: boolean, first: boolean, hint?: boolean) => void
}
export function shuffle<T>(input: readonly T[]) {
  const result = [...input]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
export function choices<T>(answer: T, all: T[]) {
  return shuffle([answer, ...shuffle(all.filter((x) => x !== answer)).slice(0, 2)])
}

export function useRounds<T>(make: () => T[], { sound, finish, attempt }: GameProps) {
  const [rounds] = useState(make)
  const [index, setIndex] = useState(0)
  const [state, setState] = useState<'ready' | 'retry' | 'correct'>('ready')
  const tried = useRef(false)
  const correct = state === 'correct'
  const last = index === rounds.length - 1
  function answer(ok: boolean) {
    if (correct) return
    attempt?.(ok, !tried.current, !ok)
    tried.current = true
    if (sound) answerSound(ok)
    setState(ok ? 'correct' : 'retry')
  }
  function next() {
    if (!correct) return
    stopVoice()
    if (last) finish()
    else {
      setIndex((i) => i + 1)
      tried.current = false
      setState('ready')
    }
  }
  return {
    item: rounds[index],
    index,
    total: rounds.length,
    correct,
    retry: state === 'retry',
    last,
    answer,
    next,
  }
}
