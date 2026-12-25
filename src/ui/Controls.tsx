import { narrate } from '../core/audio'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Download, Upload, Star, Play, X, Volume2, Wind, Timer } from 'lucide-react'
import { catalog, difficulties, gameIds, type GameId } from '../core/worlds'
import { migrate, totalStars, type Progress } from '../core/progress'
import { downloadBackup, limits, type Preferences } from '../core/storage'
import { Pic } from './Pic'
import s from './Controls.module.css'

export function Modal({
  children,
  close,
  label,
}: {
  children: ReactNode
  close?: () => void
  label: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-label={label}
      className={s.modal}
      onCancel={(e) => {
        e.preventDefault()
        close?.()
      }}
    >
      {close && (
        <button className={s.close} aria-label="Tutup" onClick={close}>
          <X />
        </button>
      )}
      <div className={s.content}>{children}</div>
    </dialog>
  )
}

type SettingsProps = { prefs: Preferences; change: (p: Preferences) => void }
function Limit({ prefs, change }: SettingsProps) {
  return (
    <label className={s.setting}>
      <Timer />
      Jeda otomatis
      <select
        aria-label="Jeda otomatis"
        value={prefs.minutes}
        onChange={(e) => change({ ...prefs, minutes: Number(e.target.value) })}
      >
        {limits.map((n) => (
          <option key={n} value={n}>
            {n ? n + ' menit' : 'Nonaktif'}
          </option>
        ))}
      </select>
    </label>
  )
}
export function Settings({ prefs, change }: SettingsProps) {
  return (
    <>
      <h2>Pengaturan</h2>
      {(['sound', 'reduced'] as const).map((key) => (
        <div className={s.setting} key={key}>
          {key === 'sound' ? (
            <>
              <Volume2 />
              Suara
            </>
          ) : (
            <>
              <Wind />
              Kurangi gerak
            </>
          )}
          <button
            role="switch"
            aria-checked={prefs[key]}
            aria-label={key === 'sound' ? 'Suara' : 'Kurangi gerak'}
            onClick={() => change({ ...prefs, [key]: !prefs[key] })}
          >
            {prefs[key] ? 'Aktif' : 'Mati'}
          </button>
        </div>
      ))}
      {(['master', 'music', 'effects', 'voice'] as const).map((key, i) => (
        <label className={s.setting} key={key}>
          {['Volume utama', 'Musik', 'Efek suara', 'Narasi'][i]}
          <input type="range" min="0" max="1" step=".05" value={prefs[key]}
            onChange={e => change({ ...prefs, [key]: Number(e.target.value) })} />
        </label>
      ))}
      <Limit prefs={prefs} change={change} />
      <small>Waktu dihitung saat bermain. Setelah jeda, kamu bisa melanjutkan permainan.</small>
      <small>Petualangan Cilik · Alpha v0.3</small>
    </>
  )
}
export function Parent({
  data,
  restore,
  ...settings
}: SettingsProps & { data?: Progress; restore: (p: Progress) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<Progress>()
  const [error, setError] = useState(false)
  async function load(file?: File) {
    if (!file) return
    setPending(undefined)
    setError(false)
    try {
      if (file.size > 20000000) throw Error()
      setPending(migrate(JSON.parse(await file.text())))
    } catch {
      setError(true)
    }
  }
  return (
    <>
      <h2>Ruang Orang Tua</h2>
      {data ? (
        <>
          <h3>
            {data.profile.name} · {totalStars(data)} bintang
          </h3>
          <table className={s.progress}>
            <thead>
              <tr>
                <th>Permainan</th>
                <th>Tuntas</th>
                <th>
                  <Star fill="#ffc333" aria-label="Bintang" />
                </th>
              </tr>
            </thead>
            <tbody>
              {gameIds.map((id) => (
                <tr key={id}>
                  <td>{catalog[id].game}</td>
                  <td>{data.games[id]?.completed ?? 0}</td>
                  <td>{data.games[id]?.stars ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <p>Belum ada profil. Buat profil lewat Mulai Main atau pulihkan cadangan.</p>
      )}
      <Limit {...settings} />
      <small>
        Profil dan progres disimpan di browser ini. Simpan cadangan sebelum membersihkan data
        browser.
      </small>
      <div className={s.actions}>
        {data && (
          <button onClick={() => downloadBackup(data)}>
            <Download />
            Cadangkan
          </button>
        )}
        <button onClick={() => input.current?.click()}>
          <Upload />
          Pulihkan
        </button>
        <input
          ref={input}
          hidden
          aria-label="Berkas cadangan"
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            void load(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>
      {error && <p role="alert">Cadangan tidak valid. Data tetap aman.</p>}
      {pending && (
        <div className={s.content}>
          <p>
            Pulihkan {pending.profile.name} dengan {totalStars(pending)} bintang? Profil dan progres
            saat ini akan diganti.
          </p>
          <div className={s.actions}>
            <button onClick={() => setPending(undefined)}>Batal</button>
            <button className="primary" onClick={() => restore(pending)}>
              Ya, pulihkan
            </button>
          </div>
        </div>
      )}
    </>
  )
}
export function Briefing({ id, suggested, start }: { id: GameId; suggested: number; start: (n: number) => void }) {
  const world = catalog[id]
  const [level, setLevel] = useState(suggested)
  const [voiceMissing, setVoiceMissing] = useState(false)
  return (
    <>
      <Pic icon={world.icon} size="90px" />
      <h2>{world.game}</h2>
      <p>{world.intro}</p>
      <button onClick={() => setVoiceMissing(!narrate(world.intro))}><Volume2 /> Dengarkan petunjuk</button>
      {voiceMissing && <small role="status">Suara Indonesia lokal belum tersedia. Petunjuk bisa dibaca di atas.</small>}
      {(
        <div className={s.actions}>
          {('levels' in world ? world.levels : difficulties).map((name, i) => (
            <button key={name} aria-pressed={level === i} onClick={() => setLevel(i)}>
              {name}
            </button>
          ))}
        </div>
      )}
      <small>Saran latihan · {difficulties[suggested]}</small>
      <button className="primary" onClick={() => start(level)}>
        <Play fill="currentColor" />
        Mulai
      </button>
    </>
  )
}
