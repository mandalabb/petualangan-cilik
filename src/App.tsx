import { encouragement } from './core/narration'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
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
import { FullscreenButton } from './ui/FullscreenButton'
import { Pic } from './ui/Pic'
import { games } from './games/registry'
import {
  activateAudio,
  audioScene,
  configureAudio,
  narrate,
  stopVoice,
  effect,
  pop,
  syncAudioVisibility,
} from './core/audio'
import { createProgress, reward, totalStars, type Progress } from './core/progress'
import { progressStore, preferences, savePreferences, type Preferences } from './core/storage'
import { catalog, gameIds, worlds, type GameId, type Region } from './core/worlds'
import { Missions, Treehouse } from './ui/Treehouse'
import { dayKey, recommendation, rank, type Session } from './core/adventure'
import { installUpdate, useOffline } from './core/offline'
import { useBreak } from './core/useBreak'
import s from './App.module.css'

type Screen = 'home' | 'map' | 'play' | 'reward' | 'base'
type Panel = 'profile' | 'parent' | 'settings' | 'start' | 'pause' | 'break' | 'mission'

export function App() {
  const offline = useOffline()
  const [screen, setScreen] = useState<Screen>('home')
  const [panel, setPanel] = useState<Panel>()
  const [id, setId] = useState<GameId>('apple')
  const [region, setRegion] = useState<Region>('apple')
  const session = useRef<{ id: string; stats: Session; start: number } | undefined>(undefined)
  const saving = useRef(false)
  const [level, setLevel] = useState(0)
  const [data, setData] = useState<Progress>()
  const [prefs, setPrefs] = useState(preferences)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [volatile, setVolatile] = useState(false)
  const [message, setMessage] = useState('')
  const today = dayKey()
  const usedToday = useMemo(() => {
    if (!prefs.daily) return 0
    return Object.values(data?.sessions ?? {}).reduce(
      (sum, item) => sum + (dayKey(new Date(item.date)) === today ? item.seconds : 0),
      0,
    )
  }, [data?.sessions, prefs.daily, today])
  const [dailyStop, setDailyStop] = useState(false)
  const pause = useCallback((due: boolean) => {
    stopVoice()
    setPanel(due ? 'break' : 'pause')
  }, [])
  useEffect(() => {
    if (screen !== 'play' || panel || !session.current) return
    const current = session.current
    const start = performance.now()
    current.start = start
    return () => {
      if (current.start === start) {
        current.stats.seconds += (performance.now() - start) / 1000
        current.start = 0
      }
    }
  }, [screen, panel])
  useEffect(() => {
    if (screen !== 'play' || panel || !prefs.daily || !session.current) return
    const remaining = prefs.daily * 60 - usedToday - session.current.stats.seconds
    const timeout = window.setTimeout(
      () => {
        stopVoice()
        setDailyStop(true)
        setPanel('break')
      },
      Math.max(0, remaining * 1000),
    )
    return () => clearTimeout(timeout)
  }, [screen, panel, prefs.daily, usedToday])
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
  useEffect(
    () => audioScene(screen === 'play' ? catalog[id].region : screen === 'base' ? 'base' : 'home'),
    [screen, id],
  )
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
    stopVoice()
    if (panel === 'break') resetTime()
    setPanel(undefined)
    effect('navigation')
    setScreen(next)
  }
  function begin(n: number) {
    if (
      prefs.disabled.includes(catalog[id].region) ||
      (prefs.daily && usedToday >= prefs.daily * 60)
    ) {
      setMessage('Waktunya bermain sudah habis atau wilayah dijeda oleh orang tua.')
      return
    }
    setDailyStop(false)
    session.current = {
      id: crypto.randomUUID(),
      start: 0,
      stats: {
        game: id,
        date: new Date().toISOString(),
        seconds: 0,
        level: n,
        first: 0,
        correct: 0,
        attempts: 0,
        hints: 0,
      },
    }
    setLevel(n)
    go('play')
  }
  function attempt(correct: boolean, first: boolean, hint?: boolean) {
    const stats = session.current?.stats
    if (!stats) return
    stats.attempts++
    if (correct) stats.correct++
    if (correct && first) stats.first++
    if (hint) stats.hints++
  }
  function leave() {
    const current = session.current
    if (!current || !data) {
      go('map')
      return
    }
    const abandoned: Session = {
      ...current.stats,
      date: new Date().toISOString(),
      abandoned: true,
      seconds: Math.ceil(current.stats.seconds),
    }
    void save((p) => {
      const latest = p ?? data
      if (Object.hasOwn(latest.sessions, current.id)) return latest
      return { ...latest, sessions: { ...latest.sessions, [current.id]: abandoned } }
    }, 'map')
  }
  function finish() {
    if (!session.current || !data) return
    const { id: sessionId, stats, start } = session.current
    const entry = {
      id: sessionId,
      session: {
        ...stats,
        date: new Date().toISOString(),
        seconds: Math.round(stats.seconds + (start ? (performance.now() - start) / 1000 : 0)),
      },
    }
    void save((current) => reward(current ?? data, id, entry), 'reward', 'reward')
  }
  async function save(
    update: (current?: Progress) => Progress,
    next?: Screen,
    cue?: 'reward' | 'mission' | 'unlock',
  ) {
    if (busy || saving.current) return
    saving.current = true
    setBusy(true)
    try {
      const result = volatile ? update(data) : await progressStore(update)
      setData(result)
      if (panel === 'parent')
        setMessage(
          volatile ? 'Cadangan dipulihkan untuk sesi ini saja.' : 'Cadangan berhasil dipulihkan.',
        )
      if (cue) effect(cue)
      if (cue === 'mission' && result && result.claims.length > (data?.claims.length ?? 0))
        void narrate('mission')
      if (result && data && rank(result.xp).level > rank(data.xp).level) effect('level')
      if (next) go(next)
    } catch {
      setError('Belum bisa menyimpan. Periksa ruang penyimpanan dan coba lagi.')
    } finally {
      saving.current = false
      setBusy(false)
    }
  }
  const back = () => {
    stopVoice()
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
    <main
      onClickCapture={(event) => {
        activateAudio()
        if ((event.target as Element).closest('button')) effect('tap')
      }}
      className={s.app}
      data-reduced={prefs.reduced}
      data-graphics={prefs.graphics}
      data-screen={screen}
    >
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
          <FullscreenButton notice={setMessage} />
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
        <>
          <WorldMap
            stars={(key) => data?.games[key]?.stars ?? 0}
            open={(key) => {
              if (prefs.disabled.includes(key)) {
                setMessage('Wilayah ini dijeda oleh orang tua.')
                return
              }
              setRegion(key)
              setId(key)
              setPanel('start')
            }}
          />
          <div className={s.mapExtras}>
            <button onClick={() => go('base')}>🌳 Markas Petualang</button>
            <button onClick={() => setPanel('mission')}>📜 Misi</button>
          </div>
        </>
      )}
      {screen === 'base' && data && (
        <Treehouse
          data={data}
          busy={busy}
          profile={() => setPanel('profile')}
          missions={() => setPanel('mission')}
          update={(action, cue) => save((p) => action(p ?? data), undefined, cue)}
        />
      )}
      {playing && (
        <section className={s.game}>
          <h2>{catalog[id].game}</h2>
          <Suspense fallback={<p role="status">Memuat permainan…</p>}>
            <Game
              level={level}
              paused={!!panel}
              sound={prefs.sound}
              finish={finish}
              attempt={attempt}
            />
          </Suspense>
        </section>
      )}
      {screen === 'reward' && data && (
        <section className={s.game}>
          <div className={s.celebration} aria-hidden="true">
            <Pic icon="🌟" size="94px" />
            <Pic icon="🦧" size="60px" />
            {prefs.graphics !== 'lite' && (
              <>
                <i />
                <i />
                <i />
              </>
            )}
            {prefs.graphics === 'high' && (
              <>
                <i />
                <i />
              </>
            )}
          </div>
          <h2>Hebat, {data.profile.name}!</h2>
          <p>{catalog[id].game} selesai.</p>
          <h3>+1 bintang</h3>
          <p className={s.coin}>🪙 +3 koin · +10 XP</p>
          <p>{encouragement[totalStars(data) % encouragement.length].text}</p>
          <button
            onClick={async () => {
              if (!(await narrate(encouragement[totalStars(data) % encouragement.length].clip)))
                setMessage('Kata penyemangat dapat dibaca di layar.')
            }}
          >
            <Volume2 size={18} /> Dengarkan semangat
          </button>
          <small>
            Level {rank(data.xp).level} · {rank(data.xp).title}
          </small>
          <div className={s.rewardActions}>
            <button className="primary" onClick={() => go('map')}>
              <Map /> Kembali ke peta
            </button>
            <button onClick={() => begin(level)}>
              <RotateCcw /> Main lagi
            </button>
          </div>
        </section>
      )}
      {panel && (
        <Modal
          key={panel}
          label={panel === 'start' ? worlds[region].name : 'Petualangan Cilik'}
          close={panel === 'break' || busy ? undefined : back}
        >
          {panel === 'profile' && (
            <ProfileForm
              profile={data?.profile}
              save={(profile) =>
                save(
                  (current) => ({ ...(current ?? createProgress(profile)), profile }),
                  screen === 'base' ? 'base' : 'map',
                )
              }
            />
          )}
          {panel === 'mission' && data && (
            <Missions
              data={data}
              busy={busy}
              update={(action, cue) => save((p) => action(p ?? data), undefined, cue)}
            />
          )}
          {panel === 'settings' && (
            <>
              <Settings {...settings} />
              <small>
                {offline.ready
                  ? 'Permainan dan aset bundel siap dimainkan offline.'
                  : 'Akses offline disiapkan saat aplikasi dibuka melalui HTTPS.'}
              </small>
              {offline.waiting && (
                <button onClick={() => installUpdate(offline.waiting!)}>Muat versi terbaru</button>
              )}
            </>
          )}
          {panel === 'parent' && (
            <Parent {...settings} data={data} restore={(value) => save(() => value, 'map')} />
          )}
          {panel === 'start' && (
            <>
              <div className={s.regionGames} aria-label="Permainan wilayah">
                {gameIds
                  .filter((key) => catalog[key].region === region)
                  .map((key) => (
                    <button key={key} aria-pressed={key === id} onClick={() => setId(key)}>
                      {catalog[key].game}
                    </button>
                  ))}
              </div>
              <Briefing
                key={id}
                id={id}
                suggested={recommendation(Object.values(data?.sessions ?? {}), id)}
                start={begin}
              />
            </>
          )}
          {(panel === 'pause' || panel === 'break') && (
            <>
              <Pic icon="🌴" size="80px" />
              <h2>{panel === 'break' ? 'Waktunya istirahat!' : 'Jeda dulu, yuk!'}</h2>
              <p>
                {dailyStop
                  ? 'Batas bermain hari ini tercapai.'
                  : 'Regangkan tangan dan lihat ke kejauhan.'}
              </p>
              <button className="primary" disabled={dailyStop} onClick={back}>
                <Play fill="currentColor" />
                Lanjut bermain
              </button>
              <button onClick={leave}>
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
