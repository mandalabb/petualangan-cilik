import { useState } from 'react'
import { useRounds, type GameProps } from '../core/engine'
import { answerSound } from '../core/audio'
import { Pic } from '../ui/Pic'
import { Round } from './Round'
import { animals, categories, safariRounds } from './bank'
import s from './Games.module.css'

type Animal = (typeof animals)[number]
export function Safari(props: GameProps) {
  const sequence = useRounds(() => safariRounds(props.level), { ...props, attempt: undefined })
  return (
    <Round round={sequence} fact="Semua pasangan tepat!" hint="Coba pasangan lain, yuk!">
      <Pairs key={sequence.index} sequence={sequence} sound={props.sound} attempt={props.attempt} />
    </Round>
  )
}

function Pairs({
  sequence,
  sound,
  attempt,
}: {
  sequence: ReturnType<typeof useRounds<ReturnType<typeof safariRounds>[number]>>
  sound: boolean
  attempt?: GameProps['attempt']
}) {
  const [selected, select] = useState<Animal>()
  const [matched, setMatched] = useState<Animal[]>([])
  const [message, setMessage] = useState('Pilih satwa di kiri dahulu.')
  const [missed, setMissed] = useState<Animal[]>([])
  const { item } = sequence
  const index = item.category
  function pair(animal: Animal) {
    if (animal !== selected) {
      attempt?.(false, false, true)
      if (sound) answerSound(false)
      if (selected) setMissed([...missed, selected])
      setMessage('Hampir! Pilih yang lain, ya.')
      return
    }
    attempt?.(true, !missed.includes(animal))
    const next = [...matched, animal]
    setMatched(next)
    setMessage(animal.facts[index])
    select(undefined)
    if (next.length === item.left.length) sequence.answer(true)
    else if (sound) answerSound(true)
  }
  return (
    <>
      <h3>Cocokkan {categories[index].toLowerCase()} satwa</h3>
      <div className={s.pairs}>
        <div>
          {item.left.map((a) => (
            <button
              key={a.name}
              aria-pressed={a === selected}
              aria-label={a.name}
              disabled={matched.includes(a)}
              data-good={matched.includes(a)}
              onClick={() => {
                select(a)
                setMessage('Pilih pasangannya di kanan.')
              }}
            >
              <span className={s.animal} style={{ backgroundPosition: a.position }} />
              {matched.includes(a) && <b>{matched.indexOf(a) + 1}</b>}
            </button>
          ))}
        </div>
        <div>
          {item.right.map(({ animal, label, icon }) => (
            <button
              key={label}
              disabled={!selected || matched.includes(animal)}
              data-good={matched.includes(animal)}
              onClick={() => pair(animal)}
            >
              {icon && <Pic icon={icon} size="1.65em" />}
              {label}
              {matched.includes(animal) && <b>{matched.indexOf(animal) + 1}</b>}
            </button>
          ))}
        </div>
      </div>
      <p role="status">{message}</p>
    </>
  )
}
