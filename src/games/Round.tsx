import type { ReactNode } from 'react'
import { ArrowRight, Lightbulb, CheckCircle } from 'lucide-react'
import type { useRounds } from '../core/engine'
import s from './Games.module.css'

export function Round({
  round,
  children,
  hint,
  fact,
}: {
  round: ReturnType<typeof useRounds>
  children: ReactNode
  hint: string
  fact: string
}) {
  return (
    <>
      <div className={s.track} aria-label={'Soal ' + (round.index + 1) + ' dari ' + round.total}>
        {Array.from({ length: round.total }, (_, i) => (
          <i
            key={i}
            data-done={i < round.index || (i === round.index && round.correct)}
            data-active={i === round.index}
          />
        ))}
      </div>
      {children}
      <div className={s.feedback} role="status">
        {round.retry && (
          <p>
            <Lightbulb />
            {hint}
          </p>
        )}
        {round.correct && (
          <>
            <p>
              <CheckCircle />
              {fact}
            </p>
            <button className="primary" onClick={round.next}>
              {round.last ? 'Selesai' : 'Lanjut'}
              <ArrowRight />
            </button>
          </>
        )}
      </div>
    </>
  )
}
