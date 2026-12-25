import { useState } from 'react'
import {
  catalogItems,
  claimKey,
  dayKey,
  missionCount,
  missionIds,
  missions,
  petTypes,
  rank,
  type Item,
  type PetType,
} from '../core/adventure'
import { badges, claim, equip, purchase, totalStars, type Progress } from '../core/progress'
import { effect } from '../core/audio'
import { Pic } from './Pic'
import s from './Treehouse.module.css'

type Update = (action: (p: Progress) => Progress, sound?: 'mission' | 'unlock') => void
export function Missions({
  data,
  update,
  busy,
}: {
  data: Progress
  update: Update
  busy: boolean
}) {
  const day = dayKey()
  const sessions = Object.values(data.sessions)
  const pendingDays = [
    ...new Set(
      sessions
        .filter((session) => !session.abandoned)
        .map((session) => dayKey(new Date(session.date))),
    ),
  ]
    .filter((date) => date !== day && !data.claims.includes(claimKey('daily', date)))
    .sort()
    .reverse()
  return (
    <>
      <h2>Misi Petualang</h2>
      <ul className={s.tiles}>
        {missionIds.map((id) => {
          const task = missions[id]
          const count = Math.min(task.target, missionCount(id, sessions, data.leaves, day))
          const claimed = data.claims.includes(claimKey(id, day))
          return (
            <li key={id}>
              <small>{task.kind}</small>
              <strong>{task.title}</strong>
              <progress value={count} max={task.target} aria-label={task.title} />
              <span>
                {count} / {task.target} · {task.coins} koin
              </span>
              {id === 'leaves' && count < task.target && (
                <button
                  disabled={busy}
                  onClick={() => update((p) => ({ ...p, leaves: Math.min(3, p.leaves + 1) }))}
                >
                  Catat satu daun
                </button>
              )}
              <button
                disabled={busy || claimed || count < task.target}
                onClick={() => update((p) => claim(p, id, day), 'mission')}
              >
                {claimed ? 'Sudah ditukar' : 'Tukar hadiah'}
              </button>
            </li>
          )
        })}
      </ul>
      {pendingDays.length > 0 && (
        <details>
          <summary>Hadiah harian yang belum ditukar</summary>
          {pendingDays.map((date) => (
            <p key={date}>
              <button
                disabled={busy}
                onClick={() => update((p) => claim(p, 'daily', date), 'mission')}
              >
                Tukar hadiah {date}
              </button>
            </p>
          ))}
        </details>
      )}
    </>
  )
}

export function Treehouse({
  data,
  update,
  busy,
  profile,
  missions: openMissions,
}: {
  data: Progress
  update: Update
  busy: boolean
  profile: () => void
  missions: () => void
}) {
  const [tab, setTab] = useState('Album')
  const [type, setType] = useState<PetType>('elephant')
  const [name, setName] = useState('')
  const current = rank(data.xp)
  const accessory = data.equipped.find((id) => catalogItems[id].kind === 'avatar')
  const petAccessory = data.equipped.find((id) => catalogItems[id].kind === 'pet')
  return (
    <section className={s.base}>
      <header className={s.tree}>
        <h2>Markas Petualang</h2>
        <button onClick={profile}>
          <Pic icon={data.profile.avatar} size="2em" />
          {data.profile.name}
          {accessory && catalogItems[accessory].icon}
        </button>
        <p>
          Level {current.level} · {current.title} · {data.xp} XP
        </p>
        <p>
          ⭐ {totalStars(data)} · 🪙 {data.coins}
        </p>
        <div className={s.decorations}>
          {data.equipped
            .filter((id) => catalogItems[id].kind === 'base')
            .map((id) => (
              <span key={id} aria-label={catalogItems[id].name}>
                {catalogItems[id].icon}
              </span>
            ))}
        </div>
      </header>
      <div className={s.actions}>
        {['Album', 'Inventaris', 'Toko', 'Peliharaan', 'Ensiklopedia'].map((label) => (
          <button aria-pressed={label === tab} key={label} onClick={() => setTab(label)}>
            {label}
          </button>
        ))}
        <button onClick={openMissions}>Misi</button>
      </div>
      {tab === 'Album' && (
        <div className={s.card}>
          <h3>Piala dan lencana</h3>
          <p>
            {totalStars(data) >= 10
              ? '🏆 Piala Rimba'
              : totalStars(data) >= 3
                ? '🏆 Piala Perunggu'
                : 'Raih 3 bintang untuk Piala Perunggu.'}
          </p>
          {badges(data).map((badge) => (
            <p key={badge}>🏅 {badge}</p>
          ))}
          <p>{data.claims.length} hadiah misi sudah ditukar</p>
        </div>
      )}
      {(tab === 'Toko' || tab === 'Inventaris') && (
        <ul className={s.tiles}>
          {(tab === 'Toko' ? (Object.keys(catalogItems) as Item[]) : data.items).map((id) => {
            const item = catalogItems[id]
            return (
              <li key={id}>
                <span className={s.icon}>{item.icon}</span>
                <strong>{item.name}</strong>
                {tab === 'Toko' ? (
                  <button
                    disabled={busy || data.items.includes(id) || data.coins < item.price}
                    onClick={() => update((p) => purchase(p, id), 'unlock')}
                  >
                    {data.items.includes(id) ? 'Dimiliki' : item.price + ' koin'}
                  </button>
                ) : (
                  <button
                    disabled={busy}
                    aria-pressed={data.equipped.includes(id)}
                    onClick={() => update((p) => equip(p, id))}
                  >
                    {data.equipped.includes(id) ? 'Lepas' : 'Pasang'}
                  </button>
                )}
              </li>
            )
          })}
          {tab === 'Inventaris' && !data.items.length && (
            <li>Belum ada koleksi. Pilih barang di toko.</li>
          )}
        </ul>
      )}
      {tab === 'Peliharaan' && (
        <div className={s.card}>
          {data.pet ? (
            <>
              <div className={s.icon}>
                <span
                  className={s.petArt}
                  data-pet={data.pet.type}
                  role="img"
                  aria-label={petTypes[data.pet.type].label}
                />
                {petAccessory && catalogItems[petAccessory].icon}
              </div>
              <h3>{data.pet.name}</h3>
              <p>
                {data.pet.plays} kali bermain · {data.pet.treats} kudapan
              </p>
              <div className={s.actions}>
                <button
                  disabled={busy}
                  onClick={() =>
                    update((p) => (p.pet ? { ...p, pet: { ...p.pet, plays: p.pet.plays + 1 } } : p))
                  }
                >
                  Ajak bermain
                </button>
                <button
                  disabled={busy}
                  onClick={() =>
                    update((p) =>
                      p.pet ? { ...p, pet: { ...p.pet, treats: p.pet.treats + 1 } } : p,
                    )
                  }
                >
                  Beri kudapan
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (name.trim())
                    update((p) => (p.pet ? { ...p, pet: { ...p.pet, name: name.trim() } } : p))
                }}
              >
                <label>
                  Ganti nama{' '}
                  <input maxLength={16} value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <button disabled={busy || !name.trim()}>Simpan nama</button>
              </form>
            </>
          ) : (
            <>
              <h3>Pilih sahabatmu</h3>
              <div className={s.actions}>
                {(Object.keys(petTypes) as PetType[]).map((id) => (
                  <button key={id} aria-pressed={type === id} onClick={() => setType(id)}>
                    <span className={s.petArt} data-pet={id} />
                    {petTypes[id].label}
                  </button>
                ))}
              </div>
              <label>
                Nama peliharaan{' '}
                <input maxLength={16} value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <button
                disabled={busy || !name.trim()}
                onClick={() => {
                  effect('unlock')
                  update((p) =>
                    p.pet ? p : { ...p, pet: { type, name: name.trim(), plays: 0, treats: 0 } },
                  )
                  setName('')
                }}
              >
                Adopsi
              </button>
            </>
          )}
        </div>
      )}
      {tab === 'Ensiklopedia' && (
        <ul className={s.tiles}>
          {[
            ['🦧', 'Orangutan', 'Orangutan membantu menyebarkan biji buah di hutan.'],
            ['🐯', 'Harimau sumatra', 'Belang membantunya menyatu dengan bayang-bayang semak.'],
            ['🐢', 'Penyu hijau', 'Penyu dewasa mencari lamun di laut dangkal.'],
            ['🌴', 'Kelapa', 'Buah kelapa dapat mengapung dan terbawa arus.'],
            ['🌿', 'Pakis', 'Pakis berkembang biak dengan spora.'],
            ['🌺', 'Kembang sepatu', 'Bunganya memiliki putik yang menonjol di tengah.'],
          ].map(([icon, title, fact]) => (
            <li key={title}>
              <span className={s.icon}>{icon}</span>
              <strong>{title}</strong>
              {fact}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
