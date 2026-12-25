import { useEffect, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { useRounds, type GameProps } from '../core/engine'
import { pronounce, stopSpeech } from '../core/audio'
import { Pic } from '../ui/Pic'
import { Round } from './Round'
import { quiz, words, sky } from './bank'
import s from './Games.module.css'

export function English(props: GameProps) {
  const round = useRounds(() => quiz(words, 4), props)
  const [fallback, setFallback] = useState(false)
  const { entry, options } = round.item
  const [word, , translation] = entry
  const { sound, paused } = props
  useEffect(() => {
    if (sound && !paused && !fallback) pronounce(word, () => setFallback(true))
    return stopSpeech
  }, [word, sound, paused, fallback])
  return (
    <Round
      round={round}
      hint={'Cari gambar ' + translation + '.'}
      fact={word + ' berarti ' + translation + '.'}
    >
      <h3>Pilih gambar yang cocok</h3>
      {sound && !fallback ? (
        <button className={s.listen} onClick={() => pronounce(word, () => setFallback(true))}>
          <Volume2 />
          <span lang="en">{word}</span>
        </button>
      ) : (
        <h2 lang="en">{word}</h2>
      )}
      {sound && fallback && <small>Suara Inggris belum tersedia. Baca katanya, ya!</small>}
      <div className={s.choices}>
        {options.map((option) => (
          <button
            key={option[0]}
            disabled={round.correct}
            data-good={round.correct && option === entry}
            onClick={() => round.answer(option === entry)}
          >
            <Pic icon={option[1]} alt={option[2]} size="80%" />
          </button>
        ))}
      </div>
    </Round>
  )
}

export function Planets(props: GameProps) {
  const round = useRounds(() => quiz(sky, sky.length), props)
  const { entry, options } = round.item
  const [name, , clue, fact] = entry
  return (
    <Round round={round} hint={'Coba cari ' + name + '.'} fact={name + '! ' + fact}>
      <div className={s.space}>
        <h3>{clue}</h3>
        <div className={s.choices}>
          {options.map((option) => (
            <button
              key={option[0]}
              disabled={round.correct}
              data-good={round.correct && option === entry}
              onClick={() => round.answer(option === entry)}
            >
              {option[1].length > 2 ? (
                <i className={s[option[1]]} />
              ) : (
                <Pic icon={option[1]} size="75%" />
              )}
              <span>{option[0]}</span>
            </button>
          ))}
        </div>
      </div>
    </Round>
  )
}
