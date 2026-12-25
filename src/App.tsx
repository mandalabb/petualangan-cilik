import { useCallback, useEffect, useState } from 'react'
import {
  House,
  UsersRound,
  Settings2,
  Volume2,
  VolumeX,
  Pause,
  Map,
  RotateCcw,
  Play,
  Star,
} from 'lucide-react'
import { Welcome, ProfileForm, WorldMap } from './ui/Adventure'
import { Modal, Briefing, Settings, Parent } from './ui/Controls'
import { Pic } from './ui/Pic'
import { games } from './games/registry'
import { activateAudio, audioScene, configureAudio, effect, pop, syncAudioVisibility } from './core/audio'
import { createProgress, reward, totalStars, type Progress } from './core/progress'
import { progressStore, preferences, savePreferences, type Preferences } from './core/storage'
import { worlds, type GameId } from './core/worlds'
import { useBreak } from './core/useBreak'
import s from './App.module.css'

type Screen = 'home' | 'map' | 'play' | 'reward'
type Panel = 'profile' | 'parent' | 'settings' | 'start' | 'pause' | 'break'

export function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [panel, setPanel] = useState<Panel>()
  const [id, setId] = useState<GameId>('apple')
  const [level, setLevel] = useState(0)
  const [data, setData] = useState<Progress>()
  const [prefs, setPrefs] = useState(preferences)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [volatile, setVolatile] = useState(false)
  const [message, setMessage] = useState('')
  const pause = useCallback((due: boolean) => setPanel(due ? 'break' : 'pause'), [])
  const resetTime = useBreak(screen === 'play' && !panel, prefs.minutes, pause)

  useEffect(() => {
    let alive = true
    progressStore()
      .then((value) => {
        if (alive) setData(value)
      })
      .catch(() => {
        if (alive) setVolatile(true)
      })
      .finally(() => {
        if (alive) setBusy(false)
      })
    return () => {
      alive = false
    }
  }, [])
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 3500)
    return () => clearTimeout(timer)
  }, [message])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen, panel])
  useEffect(() => configureAudio(prefs), [prefs])
  useEffect(() => audioScene(screen === 'play' ? id : 'home'), [screen, id])
  useEffect(() => {
    document.addEventListener('visibilitychange', syncAudioVisibility)
    return () => document.removeEventListener('visibilitychange', syncAudioVisibility)
  }, [])
  function change(next: Preferences) {
    if (next.sound && !prefs.sound) pop()
    if (!savePreferences(next)) setMessage('Pengaturan hanya berlaku sementara.')
    setPrefs(next)
  }
  function go(next: Screen) {
    if (panel === 'break') resetTime()
    setPanel(undefined)
    effect('navigation')
    setScreen(next)
  }
  async function save(update: (current?: Progress) => Progress, next: Screen) {
    if (busy) return
    setBusy(true)
    try {
      const result = volatile ? update(data) : await progressStore(update)
      setData(result)
      if (panel === 'parent')
        setMessage(
          volatile ? 'Cadangan dipulihkan untuk sesi ini saja.' : 'Cadangan berhasil dipulihkan.',
        )
      if (prefs.sound) pop()
      go(next)
    } catch {
      setError('Belum bisa menyimpan. Periksa ruang penyimpanan dan coba lagi.')
    } finally {
      setBusy(false)
    }
  }
  const back = () => {
    if (panel === 'break') resetTime()
    setPanel(undefined)
  }
  const Game = games[id]
  const playing = screen === 'play'
  const parentButton = (
    <button aria-label="Orang Tua" disabled={busy} onClick={() => setPanel('parent')}>
      <UsersRound />
      <span>Orang Tua</span>
    </button>
  )
  const settings = { prefs, change }
  return (
    <main onClickCapture={event => {
      activateAudio()
      if ((event.target as Element).closest('button')) effect('tap')
    }} className={s.app} data-reduced={prefs.reduced} data-screen={screen}>
      <header className={s.header}>
        {screen === 'home' ? (
          parentButton
        ) : screen === 'map' && data ? (
          <div>
            <button aria-label="Beranda" onClick={() => go('home')}>
              <House />
            </button>
            <button aria-label="Ubah profil" onClick={() => setPanel('profile')}>
              <Pic icon={data.profile.avatar} size="1.7em" />
              <strong>{data.profile.name}</strong>
            </button>
            <output aria-label="Total bintang">
              <Star fill="#ffce17" color="#ba6800" />
              {totalStars(data)}
            </output>
          </div>
        ) : (
          <button aria-label="Peta" onClick={() => (playing ? pause(false) : go('map'))}>
            <Map />
            <span>Peta</span>
          </button>
        )}
        <div>
          {screen === 'map' && parentButton}
          <button
            aria-label={prefs.sound ? 'Matikan suara' : 'Aktifkan suara'}
            onClick={() => change({ ...prefs, sound: !prefs.sound })}
          >
            {prefs.sound ? <Volume2 /> : <VolumeX />}
          </button>
          {playing ? (
            <button aria-label="Jeda" onClick={() => pause(false)}>
              <Pause fill="currentColor" />
            </button>
          ) : (
            <button aria-label="Pengaturan" onClick={() => setPanel('settings')}>
              <Settings2 />
            </button>
          )}
        </div>
      </header>
      {screen === 'home' && (
        <Welcome
          returning={!!data}
          busy={busy}
          start={() => {
            if (busy) return
            if (prefs.sound) pop()
            if (data) go('map')
            else setPanel('profile')
          }}
        />
      )}
      {screen === 'map' && (
        <WorldMap
          stars={(key) => data?.games[key]?.stars ?? 0}
          open={(key) => {
            setId(key)
            setPanel('start')
          }}
        />
      )}
      {playing && (
        <section className={s.game}>
          <h2>{worlds[id].game}</h2>
          <Game
            level={level}
            paused={!!panel}
            sound={prefs.sound}
            finish={() => save((current) => reward(current ?? data!, id), 'reward')}
          />
        </section>
      )}
      {screen === 'reward' && data && (
        <section className={s.game}>
          <Pic icon="🌟" size="110px" />
          <h2>Hebat, {data.profile.name}!</h2>
          <p>{worlds[id].game} selesai.</p>
          <h3>+1 bintang</h3>
          <button className="primary" onClick={() => go('map')}>
            <Map />
            Kembali ke peta
          </button>
          <button onClick={() => go('play')}>
            <RotateCcw />
            Main lagi
          </button>
        </section>
      )}
      {panel && (
        <Modal
          key={panel}
          label={panel === 'start' ? worlds[id].name : 'Petualangan Cilik'}
          close={panel === 'break' || busy ? undefined : back}
        >
          {panel === 'profile' && (
            <ProfileForm
              profile={data?.profile}
              save={(profile) =>
                save((current) => ({ ...(current ?? createProgress(profile)), profile }), 'map')
              }
            />
          )}
          {panel === 'settings' && <Settings {...settings} />}
          {panel === 'parent' && (
            <Parent {...settings} data={data} restore={(value) => save(() => value, 'map')} />
          )}
          {panel === 'start' && (
            <Briefing
              id={id}
              start={(n) => {
                setLevel(n)
                go('play')
              }}
            />
          )}
          {(panel === 'pause' || panel === 'break') && (
            <>
              <Pic icon="🌴" size="80px" />
              <h2>{panel === 'break' ? 'Waktunya istirahat!' : 'Jeda dulu, yuk!'}</h2>
              <p>Regangkan tangan dan lihat ke kejauhan.</p>
              <button className="primary" onClick={back}>
                <Play fill="currentColor" />
                Lanjut bermain
              </button>
              <button onClick={() => go('map')}>
                <Map />
                Kembali ke peta
              </button>
              <small>Jika kembali ke peta, ronde ini akan dimulai ulang.</small>
            </>
          )}
        </Modal>
      )}
      {error && (
        <Modal label="Penyimpanan" close={() => setError('')}>
          <p role="alert">{error}</p>
        </Modal>
      )}
      {(volatile || message) && (
        <p role="status" className={s.notice}>
          {message || 'Penyimpanan tidak tersedia. Progres sementara akan hilang saat ditutup.'}
        </p>
      )}
    </main>
  )
}
