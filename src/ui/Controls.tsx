import { dayKey, recommendation } from '../core/adventure'
import { narrate } from '../core/audio'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Download, Upload, Star, Play, X, Volume2, Wind, Timer } from 'lucide-react'
import { catalog, difficulties, gameIds, regions, worlds, type GameId } from '../core/worlds'
import { migrate, totalStars, type Progress } from '../core/progress'
import {
  downloadBackup,
  graphicsModes,
  limits,
  type GraphicsMode,
  type Preferences,
} from '../core/storage'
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
          <input
            type="range"
            min="0"
            max="1"
            step=".05"
            value={prefs[key]}
            onChange={(e) => change({ ...prefs, [key]: Number(e.target.value) })}
          />
        </label>
      ))}
      <label className={s.setting}>
        Mode grafis
        <select
          value={prefs.graphics}
          onChange={(e) => change({ ...prefs, graphics: e.target.value as GraphicsMode })}
        >
          {Object.entries(graphicsModes).map(([mode, label]) => (
            <option key={mode} value={mode}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {!prefs.pin && <Limit prefs={prefs} change={change} />}
      <small>Waktu dihitung saat bermain. Setelah jeda, kamu bisa melanjutkan permainan.</small>
      <small>Petualangan Cilik · Alpha v0.3.1</small>
    </>
  )
}
export function Parent({
  data,
  restore,
  ...settings
}: SettingsProps & { data?: Progress; restore: (p: Progress) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [authorized, authorize] = useState(!settings.prefs.pin)
  const [entered, enter] = useState('')
  const [newPin, setPin] = useState('')
  const [invalidPin, setInvalidPin] = useState(false)
  const sessions = Object.values(data?.sessions ?? {})
  const seconds = sessions.reduce((total, session) => total + session.seconds, 0)
  const completed = sessions.filter((session) => !session.abandoned)
  const attempts = completed.reduce((total, session) => total + session.attempts, 0)
  const correct = completed.reduce((total, session) => total + session.correct, 0)
  const first = completed.reduce((total, session) => total + session.first, 0)
  const percent = (numerator: number, denominator: number) =>
    denominator ? Math.round((100 * numerator) / denominator) + '%' : '—'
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
  if (!authorized)
    return (
      <>
        <h2>Ruang Orang Tua</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (entered === settings.prefs.pin) authorize(true)
            else setInvalidPin(true)
          }}
        >
          <label>
            PIN orang tua{' '}
            <input
              inputMode="numeric"
              type="password"
              maxLength={4}
              value={entered}
              onChange={(e) => enter(e.target.value)}
            />
          </label>
          <button>Buka</button>
          {invalidPin && <p role="alert">PIN belum tepat.</p>}
        </form>
      </>
    )
  return (
    <>
      <h2>Ruang Orang Tua</h2>
      {data ? (
        <>
          <h3>
            {data.profile.name} · {totalStars(data)} bintang
          </h3>
          <p>
            {Math.floor(seconds / 60)} menit {seconds % 60} detik aktif ·{' '}
            {Object.values(data.games).reduce((total, game) => total + game.completed, 0)} sesi
            tuntas
          </p>
          <p>
            Jawaban pertama {percent(first, correct)} · Seluruh percobaan{' '}
            {percent(correct, attempts)}
          </p>
          <small>
            Estimasi berdasarkan aktivitas aplikasi. Hasil sebelum Alpha v0.3 tidak memiliki rincian
            jawaban atau durasi.
          </small>
          <table className={s.progress}>
            <thead>
              <tr>
                <th>Permainan</th>
                <th>Tuntas</th>
                <th>
                  <Star fill="#ffc333" aria-label="Bintang" />
                </th>
                <th>Saran</th>
              </tr>
            </thead>
            <tbody>
              {gameIds.map((id) => (
                <tr key={id}>
                  <td>{catalog[id].game}</td>
                  <td>{data.games[id]?.completed ?? 0}</td>
                  <td>{data.games[id]?.stars ?? 0}</td>
                  <td>
                    {completed.some((s) => s.game === id)
                      ? difficulties[recommendation(completed, id)]
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <p>Belum ada profil. Buat profil lewat Mulai Main atau pulihkan cadangan.</p>
      )}
      <details>
        <summary>Riwayat terbaru</summary>
        <ol>
          {[...sessions]
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 12)
            .map((session, i) => (
              <li key={i}>
                {dayKey(new Date(session.date))} · {catalog[session.game].game} ·{' '}
                {difficulties[session.level]} · {session.seconds} detik · {session.first}/
                {session.correct} benar pertama · {session.attempts} percobaan ·{' '}
                {session.abandoned ? 'Berhenti' : 'Tuntas'}
              </li>
            ))}
        </ol>
      </details>
      <Limit {...settings} />
      <label className={s.setting}>
        Batas harian
        <select
          value={settings.prefs.daily}
          onChange={(e) => settings.change({ ...settings.prefs, daily: Number(e.target.value) })}
        >
          {[0, 15, 30, 45, 60].map((n) => (
            <option key={n} value={n}>
              {n ? n + ' menit' : 'Nonaktif'}
            </option>
          ))}
        </select>
      </label>
      <fieldset className={s.parentRegions}>
        <legend>Wilayah yang boleh dimainkan</legend>
        {regions.map((id) => (
          <label key={id}>
            <input
              type="checkbox"
              checked={!settings.prefs.disabled.includes(id)}
              onChange={(e) =>
                settings.change({
                  ...settings.prefs,
                  disabled: e.target.checked
                    ? settings.prefs.disabled.filter((x) => x !== id)
                    : [...settings.prefs.disabled, id],
                })
              }
            />
            {worlds[id].name}
          </label>
        ))}
      </fieldset>
      <div className={s.actions}>
        <label>
          PIN lokal opsional{' '}
          <input
            inputMode="numeric"
            type="password"
            maxLength={4}
            value={newPin}
            onChange={(e) => setPin(e.target.value)}
          />
        </label>
        <button
          disabled={!/^\d{4}$/.test(newPin)}
          onClick={() => {
            settings.change({ ...settings.prefs, pin: newPin })
            setPin('')
          }}
        >
          Atur PIN
        </button>
        {settings.prefs.pin && (
          <button onClick={() => settings.change({ ...settings.prefs, pin: '' })}>Hapus PIN</button>
        )}
      </div>
      <small>PIN hanya membatasi akses di antarmuka perangkat ini.</small>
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
export function Briefing({
  id,
  suggested,
  start,
}: {
  id: GameId
  suggested: number
  start: (n: number) => void
}) {
  const world = catalog[id]
  const [level, setLevel] = useState(suggested)
  const [voiceMissing, setVoiceMissing] = useState(false)
  return (
    <>
      <Pic icon={world.icon} size="90px" />
      <h2>{world.game}</h2>
      <p>{world.intro}</p>
      <button onClick={async () => setVoiceMissing(!(await narrate('instruction-' + id)))}>
        <Volume2 /> Dengarkan petunjuk
      </button>
      {voiceMissing && (
        <small role="status">Audio belum bisa diputar. Petunjuk bisa dibaca di atas.</small>
      )}
      {
        <div className={s.actions}>
          {('levels' in world ? world.levels : difficulties).map((name, i) => (
            <button key={name} aria-pressed={level === i} onClick={() => setLevel(i)}>
              {name}
            </button>
          ))}
        </div>
      }
      <small>Saran latihan · {difficulties[suggested]}</small>
      <button className="primary" onClick={() => start(level)}>
        <Play fill="currentColor" />
        Mulai
      </button>
    </>
  )
}
