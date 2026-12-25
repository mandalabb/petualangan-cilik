import { useState } from 'react'
import { effect } from './audio'

export type GameProps = { level: number; sound: boolean; paused: boolean; finish: () => void }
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

export function useRounds<T>(make: () => T[], { sound, finish }: GameProps) {
  const [rounds] = useState(make)
  const [index, setIndex] = useState(0)
  const [state, setState] = useState<'ready' | 'retry' | 'correct'>('ready')
  const correct = state === 'correct'
  const last = index === rounds.length - 1
  function answer(ok: boolean) {
    if (correct) return
    if (sound) effect(ok ? 'correct' : 'retry')
    setState(ok ? 'correct' : 'retry')
  }
  function next() {
    if (!correct) return
    if (last) finish()
    else {
      setIndex((i) => i + 1)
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
