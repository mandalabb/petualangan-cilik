import { Pic } from '../ui/Pic'
import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Volume2 } from 'lucide-react'
import { answerSound, playWord } from '../core/audio'
import { shuffle, useRounds, type GameProps } from '../core/engine'
import { chooseOptions, randomInt } from './random'
import {
  colors,
  englishSpelling,
  floatObjects,
  mazeGrid,
  patternRounds,
  patternLabels,
  subjects,
  trainRounds,
} from './challenges'
import { Round } from './Round'
import s from './Activity.module.css'

export function Train(props: GameProps) {
  const round = useRounds(() => trainRounds(props.level), props)
  const { sequence, slot, answer, options } = round.item
  return (
    <Round
      round={round}
      hint={'Hitung selisih antar angka. Besarnya ' + (props.level + 1) + '.'}
      fact={'Gerbong yang tepat berisi ' + answer + '.'}
    >
      <h3>Isi gerbong kosong</h3>
      <div className={s.sequence} aria-label="Urutan gerbong">
        <Pic icon="🚂" size="1.3em" />
        {sequence.map((n, i) => (
          <b key={n}>{i === slot && !round.correct ? '?' : n}</b>
        ))}
      </div>
      <div className={s.actions}>
        {options.map((n) => (
          <button key={n} disabled={round.correct} onClick={() => round.answer(n === answer)}>
            {n}
          </button>
        ))}
      </div>
    </Round>
  )
}

export function Pattern(props: GameProps) {
  const round = useRounds(() => patternRounds(props.level), props)
  const { sequence, answer, options } = round.item
  return (
    <Round
      round={round}
      hint="Cari bagian yang berulang dari awal."
      fact={'Pola dilanjutkan dengan ' + patternLabels[answer].toLowerCase() + '.'}
    >
      <h3>Bentuk apa berikutnya?</h3>
      <div className={s.sequence} aria-label="Urutan pola">
        {sequence.map((symbol, i) => (
          <Pic key={i} icon={symbol} alt={patternLabels[symbol]} />
        ))}
        <b>{round.correct ? <Pic icon={answer} alt={patternLabels[answer]} /> : '?'}</b>
      </div>
      <div className={s.actions}>
        {options.map((n) => (
          <button key={n} disabled={round.correct} onClick={() => round.answer(n === answer)}>
            <Pic icon={n} alt={patternLabels[n]} size="1.65em" />
          </button>
        ))}
      </div>
    </Round>
  )
}

export function Shop(props: GameProps) {
  const round = useRounds(
    () =>
      Array.from({ length: 3 + props.level }, (_, i) => ({
        price: 3 + props.level * 4 + randomInt(5),
        product: ['🍎', '🍊', '🍌', '🍉', '🍍'][i],
      })),
    props,
  )
  return (
    <Round
      round={round}
      hint="Jumlah belum pas. Tambah koin atau kosongkan baki."
      fact="Pembayaran pas!"
    >
      <ShopCounter
        key={round.index}
        price={round.item.price}
        product={round.item.product}
        level={props.level}
        resolved={round.correct}
        pay={round.answer}
      />
    </Round>
  )
}
function ShopCounter({
  price,
  product,
  level,
  resolved,
  pay,
}: {
  price: number
  product: string
  level: number
  resolved: boolean
  pay: (ok: boolean) => void
}) {
  const [coins, setCoins] = useState<number[]>([])
  const sum = coins.reduce((a, b) => a + b, 0)
  return (
    <>
      <h3>
        <Pic icon={product} size="1.25em" /> Harga {price} koin
      </h3>
      <output>Baki berisi {sum} koin</output>
      <div className={s.actions}>
        {[1, 2, 5].slice(0, level + 1).map((n) => (
          <button
            key={n}
            disabled={resolved || sum > price + 5}
            onClick={() => setCoins([...coins, n])}
          >
            +{n} koin
          </button>
        ))}
      </div>
      <div className={s.actions}>
        <button disabled={resolved || !coins.length} onClick={() => setCoins(coins.slice(0, -1))}>
          Ambil kembali
        </button>
        <button disabled={resolved || !coins.length} onClick={() => pay(sum === price)}>
          Bayar
        </button>
      </div>
    </>
  )
}

export function Builder(props: GameProps) {
  const round = useRounds(
    () =>
      shuffle(
        englishSpelling.filter((e) =>
          props.level === 0 ? e[2].length <= 4 : props.level === 1 ? e[2].length >= 4 : true,
        ),
      )
        .slice(0, 3 + props.level)
        .map((entry) => ({
          entry,
          letters: shuffle(
            [...entry[2], ...['x', 'z'].slice(0, props.level)].map((letter, i) => ({ letter, i })),
          ),
        })),
    props,
  )
  const [[emoji, label, word], letters] = [round.item.entry, round.item.letters]
  return (
    <Round
      round={round}
      hint={'Coba mulai dari huruf ' + word[0].toUpperCase() + '.'}
      fact={word + ' berarti ' + label + '.'}
    >
      <h3>
        <Pic icon={emoji} size="1.25em" /> {label}
      </h3>
      <Spell
        key={round.index}
        word={word}
        letters={letters}
        check={round.answer}
        done={round.correct}
      />
    </Round>
  )
}
function Spell({
  word,
  letters,
  check,
  done,
}: {
  word: string
  letters: { letter: string; i: number }[]
  check: (ok: boolean) => void
  done: boolean
}) {
  const [placed, setPlaced] = useState<number[]>([])
  const value = placed.map((id) => letters.find((l) => l.i === id)?.letter).join('')
  return (
    <>
      <output className={s.sequence} lang="en">
        {value.toUpperCase()}
        {'□'.repeat(word.length - value.length)}
      </output>
      <div className={s.actions}>
        {letters.map(({ letter, i }) => (
          <button
            key={i}
            draggable={!done && !placed.includes(i)}
            onDragStart={(e) => e.dataTransfer.setData('text/plain', String(i))}
            onClick={() => setPlaced([...placed, i])}
            disabled={done || placed.includes(i) || placed.length === word.length}
          >
            {letter.toUpperCase()}
          </button>
        ))}
      </div>
      <button
        className={s.drop}
        disabled={done}
        onClick={() => setPlaced(placed.slice(0, -1))}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const index = Number(e.dataTransfer.getData('text/plain'))
          if (
            !done &&
            letters.some((l) => l.i === index) &&
            !placed.includes(index) &&
            placed.length < word.length
          )
            setPlaced([...placed, index])
        }}
      >
        Lepas huruf di sini atau ketuk untuk hapus huruf terakhir
      </button>
      <button
        disabled={done || placed.length !== word.length}
        onClick={() => check(value === word)}
      >
        Periksa kata
      </button>
    </>
  )
}

export function Colors(props: GameProps) {
  const round = useRounds(
    () =>
      shuffle(colors)
        .slice(0, 3 + props.level)
        .map((color) => ({
          color,
          options: chooseOptions(color, colors, 3 + props.level),
        })),
    props,
  )
  const { color, options } = round.item
  const voice = useRef<HTMLAudioElement>(null)
  useEffect(() => {
    const player = voice.current
    return () => player?.pause()
  }, [round.index, props.paused, props.sound])
  return (
    <Round
      round={round}
      hint={'Cari warna ' + color[1].toLowerCase() + '.'}
      fact={color[0] + ' berarti ' + color[1].toLowerCase() + '.'}
    >
      <h3>
        Cari warna <span lang="en">{color[0]}</span>
      </h3>
      {props.sound && (
        <>
          <audio ref={voice} preload="none" src={'/words/' + color[0] + '.mp3'} />
          <button onClick={() => voice.current && playWord(voice.current)}>
            <Volume2 /> Dengarkan warna
          </button>
        </>
      )}
      <div className={s.actions}>
        {options.map((option) => (
          <button
            className={s.swatch}
            key={option[0]}
            aria-label={option[1]}
            style={{ backgroundColor: option[2] }}
            disabled={round.correct}
            onClick={() => round.answer(option === color)}
          />
        ))}
      </div>
    </Round>
  )
}

function Match({ kind, ...props }: GameProps & { kind: keyof typeof subjects }) {
  const data = subjects[kind]
  const [selected, setSelected] = useState('')
  const round = useRounds(
    () =>
      shuffle(data)
        .slice(0, 3 + props.level)
        .map((entry) => ({
          entry,
          options: chooseOptions(
            entry[2],
            data.map((x) => x[2]),
            3 + props.level,
          ),
        })),
    props,
  )
  const { entry, options } = round.item
  return (
    <Round
      round={round}
      hint={'Petunjuknya ' + entry[2].toLowerCase() + '.'}
      fact={entry[1] + ' → ' + entry[2]}
    >
      <h3>
        <Pic icon={entry[0]} size="1.25em" /> {entry[1]}
      </h3>
      <div className={s.actions}>
        {options.map((label) => (
          <button
            key={label}
            disabled={round.correct}
            aria-pressed={selected === label}
            onClick={() => setSelected(label)}
          >
            {label}
          </button>
        ))}
      </div>
      <button
        disabled={round.correct || !selected}
        onClick={() => {
          round.answer(selected === entry[2])
          setSelected('')
        }}
      >
        Pasangkan
      </button>
    </Round>
  )
}
export function Body(props: GameProps) {
  return <Match {...props} kind="body" />
}
export function Recycle(props: GameProps) {
  return <Match {...props} kind="recycle" />
}
export function Habitat(props: GameProps) {
  return <Match {...props} kind="habitat" />
}

export function FloatGame(props: GameProps) {
  const round = useRounds(() => shuffle(floatObjects).slice(0, 3 + props.level), props)
  const [prediction, predict] = useState<boolean>()
  const [trial, setTrial] = useState(0)
  const { id, label, floats, explanation } = round.item
  const position = trial ? (floats ? 'surface' : 'bottom') : 'above'
  return (
    <Round
      round={{
        ...round,
        next: () => {
          predict(undefined)
          setTrial(0)
          round.next()
        },
      }}
      hint={explanation + ' Coba pilih lagi.'}
      fact={explanation}
    >
      <h3>Apa yang terjadi pada {label.toLowerCase()}?</h3>
      <div className={s.tank} data-position={position}>
        <img
          key={trial}
          src={'/art/science/' + id + '.webp'}
          alt={label}
          draggable={false}
          width="70"
          height="70"
        />
      </div>
      <div className={s.actions}>
        {[true, false].map((choice) => (
          <button
            key={String(choice)}
            disabled={round.correct}
            aria-pressed={prediction === choice}
            onClick={() => predict(choice)}
          >
            {choice ? 'Terapung' : 'Tenggelam'}
          </button>
        ))}
      </div>
      <button
        disabled={prediction === undefined || round.correct}
        onClick={() => {
          setTrial((previous) => previous + 1)
          round.answer(prediction === floats)
        }}
      >
        Uji di air
      </button>
    </Round>
  )
}

export function Maze({ level, finish, sound, attempt }: GameProps) {
  const [maze] = useState(() => mazeGrid(level))
  const [cell, setCell] = useState(0)
  const [bumped, setBumped] = useState(false)
  const end = maze.size ** 2 - 1
  function move(dx: number, dy: number) {
    if (cell === end) return
    const x = (cell % maze.size) + dx,
      y = Math.floor(cell / maze.size) + dy
    const next = x + y * maze.size
    if (x < 0 || x >= maze.size || y < 0 || y >= maze.size || !maze.open.has(next)) {
      setBumped(true)
      attempt?.(false, false, true)
      if (sound) answerSound(false)
      return
    }
    setCell(next)
    if (next === end) {
      attempt?.(true, !bumped)
      if (sound) answerSound(true)
    }
  }
  const directions = [
    [0, -1, 'Atas', ArrowUp],
    [-1, 0, 'Kiri', ArrowLeft],
    [0, 1, 'Bawah', ArrowDown],
    [1, 0, 'Kanan', ArrowRight],
  ] as const
  return (
    <>
      <h3>Antar kelinci ke wortel</h3>
      <div
        className={s.maze}
        style={{ gridTemplateColumns: 'repeat(' + maze.size + ',1fr)' }}
        aria-label="Labirin"
      >
        {Array.from({ length: end + 1 }, (_, i) => (
          <span key={i} data-path={maze.open.has(i)}>
            {i === cell ? (
              <Pic icon="🐰" alt="Kelinci" size="65%" />
            ) : i === end ? (
              <Pic icon="🥕" alt="Wortel" size="65%" />
            ) : null}
          </span>
        ))}
      </div>
      <div className={s.actions}>
        {directions.map(([dx, dy, label, Icon]) => (
          <button
            key={label}
            aria-label={label}
            disabled={cell === end}
            onClick={() => move(dx, dy)}
          >
            <Icon />
          </button>
        ))}
      </div>
      <p role="status">
        {cell === end
          ? 'Wortel ditemukan!'
          : bumped
            ? 'Ikuti petak terang menuju wortel.'
            : 'Ketuk panah untuk bergerak.'}
      </p>
      {cell === end && (
        <button className="primary" onClick={finish}>
          Selesai
        </button>
      )}
    </>
  )
}
