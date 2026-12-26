import { useEffect, useRef, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { useRounds, type GameProps } from '../core/engine'
import { playWord } from '../core/audio'
import { Pic } from '../ui/Pic'
import { chooseOptions } from './random'
import { Round } from './Round'
import { quiz, words, sky } from './bank'
import s from './Games.module.css'

export function English(props: GameProps) {
  const round = useRounds(
    () =>
      quiz(words, 4 + props.level).map((round) =>
        props.level === 0
          ? round
          : { ...round, options: chooseOptions(round.entry, words, 3 + props.level) },
      ),
    props,
  )
  const [fallback, setFallback] = useState(false)
  const { entry, options } = round.item
  const [word, , translation] = entry
  const { sound, paused } = props
  const audio = useRef<HTMLAudioElement>(null)
  useEffect(() => {
    const player = audio.current
    if (!player) return
    if (sound && !paused) playWord(player)
    return () => player.pause()
  }, [word, sound, paused])
  return (
    <Round
      round={round}
      hint={'Cari gambar ' + translation + '.'}
      fact={word + ' berarti ' + translation + '.'}
    >
      <h3>Pilih gambar yang cocok</h3>
      {sound && (
        <audio
          ref={audio}
          key={word}
          src={'/words/' + word + '.mp3'}
          onError={() => setFallback(true)}
          onCanPlay={() => setFallback(false)}
        />
      )}
      {sound && !fallback ? (
        <button
          className={s.listen}
          aria-label="Dengarkan lagi"
          onClick={() => audio.current && playWord(audio.current)}
        >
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
  const round = useRounds(
    () =>
      quiz(sky, sky.length).map((round) =>
        props.level === 0
          ? round
          : { ...round, options: chooseOptions(round.entry, sky, 3 + props.level) },
      ),
    props,
  )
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
