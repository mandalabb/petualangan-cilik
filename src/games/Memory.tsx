import { useEffect, useState } from 'react'
import { Gem } from 'lucide-react'
import { makeDeck } from './bank'
import { Pic } from '../ui/Pic'
import { answerSound, effect } from '../core/audio'
import type { GameProps } from '../core/engine'
import s from './Games.module.css'

export function Memory({ level, sound, finish, paused, attempt }: GameProps) {
  const [deck] = useState(() => makeDeck(level))
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<number[]>([])
  const [missed, setMissed] = useState<string[]>([])
  const done = matched.length === deck.length
  useEffect(() => {
    if (paused || open.length !== 2) return
    const id = setTimeout(() => setOpen([]), 1000)
    return () => clearTimeout(id)
  }, [paused, open])
  function flip(index: number) {
    if (open.length === 2 || matched.includes(index) || open.includes(index)) return
    if (sound) effect('card')
    if (open.length === 1 && deck[open[0]] === deck[index]) {
      attempt?.(true, !missed.includes(deck[index]))
      setMatched([...matched, ...open, index])
      if (sound) answerSound(true)
      setOpen([])
    } else {
      if (open.length) {
        attempt?.(false, false)
        setMissed([...missed, deck[open[0]], deck[index]])
        if (sound) answerSound(false)
      }
      setOpen([...open, index])
    }
  }
  return (
    <>
      <h3>{done ? 'Semua cocok!' : 'Cari kartu kembar'}</h3>
      <div className={s.deck} data-small={level === 0}>
        {deck.map((icon, i) => {
          const visible = matched.includes(i) || open.includes(i)
          return (
            <button
              key={i}
              aria-label={'Kartu ' + (i + 1) + (visible ? ' ' + icon : '')}
              aria-pressed={visible}
              disabled={visible || open.length === 2}
              data-good={matched.includes(i)}
              onClick={() => flip(i)}
            >
              {visible ? <Pic icon={icon} size="70%" /> : <Gem size="49%" />}
            </button>
          )
        })}
      </div>
      <div role="status">
        {open.length === 2
          ? 'Ingat letaknya, yuk!'
          : matched.length / 2 + ' dari ' + deck.length / 2 + ' pasang'}
      </div>
      {done && (
        <button className="primary" onClick={finish}>
          Selesai
        </button>
      )}
    </>
  )
}
