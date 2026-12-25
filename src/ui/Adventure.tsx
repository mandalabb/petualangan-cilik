import { useState } from 'react'
import { Play, ArrowRight, Check, Star } from 'lucide-react'
import { avatars, gameIds, worlds, type GameId, type Profile, type Avatar } from '../core/worlds'
import { Pic } from './Pic'
import s from './Adventure.module.css'

export function Welcome({
  start,
  returning,
  busy,
}: {
  start: () => void
  returning: boolean
  busy: boolean
}) {
  return (
    <section className={s.welcome}>
      <h1>
        <img alt="Petualangan Cilik" src="/art/logo.webp" />
      </h1>
      <button className={s.start} disabled={busy} onClick={start}>
        <Play fill="currentColor" strokeWidth={3} />
        {returning ? 'Lanjut Main' : 'Mulai Main'}
      </button>
    </section>
  )
}

export function ProfileForm({ profile, save }: { profile?: Profile; save: (p: Profile) => void }) {
  const [name, setName] = useState(profile?.name ?? '')
  const [avatar, setAvatar] = useState<Avatar>(profile?.avatar ?? '🐵')
  return (
    <form
      className={s.form}
      onSubmit={(e) => {
        e.preventDefault()
        if (name.trim()) save({ name: name.trim(), avatar })
      }}
    >
      <h2>{profile ? 'Profilku' : 'Halo, Petualang!'}</h2>
      <label>
        Nama panggilan
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={16}
          placeholder="Tulis namamu"
          required
          autoComplete="off"
        />
      </label>
      <fieldset>
        <legend>Pilih avatarmu</legend>
        <div className={s.avatars}>
          {(Object.keys(avatars) as Avatar[]).map((id) => (
            <button
              type="button"
              key={id}
              aria-pressed={id === avatar}
              onClick={() => setAvatar(id)}
            >
              <Pic icon={id} alt={avatars[id]} size="70%" />
              {id === avatar && <Check />}
            </button>
          ))}
        </div>
      </fieldset>
      <button className="primary" disabled={!name.trim()}>
        {profile ? 'Simpan' : 'Ayo Jelajahi'}
        <ArrowRight />
      </button>
    </form>
  )
}

export function WorldMap({
  open,
  stars,
}: {
  open: (id: GameId) => void
  stars: (id: GameId) => number
}) {
  return (
    <nav className={s.map} aria-label="Peta petualangan">
      {gameIds.map((id) => (
        <button key={id} className={s[id]} onClick={() => open(id)}>
          <span>{worlds[id].name}</span>
          <small>
            <Star size={15} fill="#ffcf27" color="#c4700f" />
            {stars(id)}
          </small>
        </button>
      ))}
    </nav>
  )
}
