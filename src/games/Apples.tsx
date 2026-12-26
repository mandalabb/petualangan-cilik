import { useRounds, type GameProps } from '../core/engine'
import { Pic } from '../ui/Pic'
import { Round } from './Round'
import { appleRounds } from './bank'
import s from './Games.module.css'

export function Apples(props: GameProps) {
  const { level } = props
  const round = useRounds(() => appleRounds(level), props)
  const { a, b, total, options } = round.item
  const prompt = ['Ada berapa apel?', a + ' + ' + b + ' = ?', a + ' − ' + b + ' = ?'][level]
  return (
    <Round
      round={round}
      hint={level === 2 ? 'Hitung apel yang tidak dicoret.' : 'Ikuti nomor pada apel, yuk!'}
      fact={'Hebat! Ada ' + total + ' apel.'}
    >
      <h3>{prompt}</h3>
      <div className={s.orchard}>
        {Array.from({ length: level === 1 ? total : a }, (_, i) => (
          <span key={i} className={i >= total ? s.removed : undefined}>
            {i === a && <strong>+</strong>}
            <Pic icon="🍎" alt={i >= total ? 'Apel diambil' : 'Apel'} />
            {(round.retry || round.correct) && i < total && <b>{i + 1}</b>}
          </span>
        ))}
      </div>
      <div className={s.choices}>
        {options.map((n) => (
          <button
            key={n}
            disabled={round.correct}
            data-good={round.correct && n === total}
            onClick={() => round.answer(n === total)}
          >
            {n}
          </button>
        ))}
      </div>
    </Round>
  )
}
