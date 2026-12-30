import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import Street from './Street'

type Phase = 'IDLE' | 'INTERACTING' | 'ALL_STARS_LIT' | 'CELEBRATION' | 'SCROLL_REVEAL' | 'GREETING'
const wishes = [
  { name: 'Happiness', message: 'For a year filled with happiness...', position: 'left-[22%] top-[56%] sm:left-[30%] sm:top-[54%]', size: 'w-[clamp(88px,26vw,125px)] sm:w-[clamp(132px,15vw,211px)]' },
  { name: 'Prosperity', message: 'For new beginnings and prosperity...', position: 'left-1/2 top-[44%] sm:top-[43%]', size: 'w-[clamp(78px,23vw,105px)] sm:w-[clamp(118px,12vw,175px)]' },
  { name: 'Good Health', message: 'For good health and beautiful moments...', position: 'left-[78%] top-[53%] sm:left-[70%] sm:top-[50%]', size: 'w-[clamp(88px,26vw,125px)] sm:w-[clamp(132px,14vw,202px)]' },
]
const star = 'M50 4 62.1 35.9 96 37.4 69.4 58.5 78.6 92 50 73.2 21.4 92 30.6 58.5 4 37.4 37.9 35.9Z'
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const seed = (i: number) => { const n = Math.sin(i * 127.1 + 19) * 43758.5453; return n - Math.floor(n) }

function MiniStar({ filled = false, className = 'size-4' }: { filled?: boolean; className?: string }) {
  return <svg viewBox="0 0 100 100" className={className} aria-hidden="true"><path d={star} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="6" strokeLinejoin="round" /></svg>
}

function Ornament({ index, lit, reduced }: { index: number; lit: boolean; reduced: boolean }) {
  return <svg aria-hidden="true" viewBox="-12 -11 124 124" className="relative block w-full overflow-visible">
    <path d={star} fill={lit ? '#eab66c' : 'none'} fillOpacity={.2} stroke={lit ? '#efca8f' : '#bda27b'} strokeWidth="1.2" strokeLinejoin="round" className="transition-colors duration-500" />
    {!lit && !reduced && <motion.path d="M50 4 62.1 35.9 96 37.4" fill="none" stroke="#ffdfab" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
      initial={{ opacity: 0, pathLength: .13, pathOffset: 0 }}
      animate={{ opacity: [0, .85, 0], pathOffset: [0, .83] }}
      transition={{ duration: 1.35, delay: .8 + index * .7, repeat: Infinity, repeatDelay: 4.3 }} />}
  </svg>
}

function Wish({ index, lit, fresh, reduced, activate, buttonRef }: { index: number; lit: boolean; fresh: boolean; reduced: boolean; activate: () => void; buttonRef?: React.Ref<HTMLButtonElement> }) {
  const wish = wishes[index]
  return <div className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 text-center ${wish.position}`}>
    <span aria-hidden="true" className="pointer-events-none absolute bottom-[86%] left-1/2 h-[clamp(25px,7vh,75px)] w-px bg-linear-to-b from-[#b48b5c]/0 to-[#bda27b]/55" />
    <motion.button ref={buttonRef} type="button" aria-label={`${wish.name}${lit ? ' illuminated' : ': light this star'}`} aria-pressed={lit} aria-disabled={lit} onClick={activate}
      initial={false} animate={lit && !reduced ? { scale: [1, 1.035, 1] } : { scale: 1 }} transition={{ duration: .5 }}
      whileHover={!lit && !reduced ? { scale: 1.025 } : undefined}
      className={`relative block min-h-12 min-w-12 rounded-full text-[#ffdda0] outline-offset-4 ${lit ? 'cursor-default' : 'cursor-pointer'} ${wish.size}`}>
      <Ornament index={index} lit={lit} reduced={reduced} />
    </motion.button>
    <AnimatePresence>{fresh && <motion.span initial={{ opacity: 0, y: reduced ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`pointer-events-none absolute top-[91%] z-10 w-[min(34vw,208px)] rounded-2xl bg-[#0c1524] px-2 py-2 font-display text-base leading-tight text-[#fff0cc] shadow-[0_0_18px_#0b1224] sm:text-xl ${index === 0 ? 'left-0 sm:left-1/2 sm:-translate-x-1/2' : index === 2 ? 'right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2' : 'left-1/2 -translate-x-1/2'}`}>{wish.message}</motion.span>}</AnimatePresence>
  </div>
}

function Snow({ reduced, festive }: { reduced: boolean; festive: boolean }) {
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
    {range(reduced ? 12 : 32).map(i => {
      const time = 12 + seed(i + 30) * 24
      const size = .9 + seed(i + 92) * 2.3
      return <span key={i} className="absolute rounded-full motion-safe:animate-[snow_linear_infinite]" style={{ left: `${seed(i + 1) * 100}%`, top: reduced ? `${seed(i + 98) * 100}%` : 0, width: size, height: size, opacity: .17 + seed(i + 120) * .51, background: festive && i % 5 === 0 ? '#ffcb78' : '#d7e4f6', filter: size > 4 ? 'blur(1px)' : undefined, animationDuration: `${time}s`, animationDelay: `${-seed(i + 335) * time}s`, animationDirection: festive && i % 5 === 0 ? 'reverse' : 'normal' }} />
    })}
  </div>
}

function Fireworks({ reduced }: { reduced: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current, ctx = el?.getContext('2d')
    if (!el || !ctx) return
    let w = 0, h = 0, frame = 0, next = 0
    const start = performance.now()
    const times = [.12, 1.45, 2.65]
    const layout = [[.5, .23], [.27, .31], [.72, .21], [.4, .12], [.79, .34], [.19, .18]]
    const colors = ['255, 201, 109', '255, 230, 176', '225, 230, 245', '238, 169, 155']
    type Spark = { vx: number; vy: number; age: number; shimmer: number }
    const bursts: { x: number; y: number; t: number; color: string; sparks: Spark[] }[] = []
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.75)
      w = el.clientWidth; h = el.clientHeight
      el.width = Math.round(w * dpr); el.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)
    const draw = (now: number) => {
      const t = (now - start) / 1000
      ctx.clearRect(0, 0, w, h)
      const scheduled = next < times.length ? times[next] : 8 + (next - times.length) * 6
      if (t >= scheduled && (!reduced || next === 0)) {
        const [x, y] = layout[next % layout.length]
        const sparkCount = next === 0 ? 72 : 48
        bursts.push({ x, y, t, color: colors[next % colors.length], sparks: range(sparkCount).map(i => {
          const angle = (i / sparkCount) * 2 * Math.PI + seed(i + next * 110) * .19
          const v = (38 + seed(i + 71) * 145) * (next === 0 ? 1.25 : .9) * Math.min(w / 690, 1.25)
          return { vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, age: 1.25 + seed(i + 340) * 1.55, shimmer: seed(i + 62) }
        }) })
        next++
      }
      ctx.globalCompositeOperation = 'lighter'
      for (let i = bursts.length - 1; i >= 0; i--) {
        const burst = bursts[i], age = reduced ? .8 : t - burst.t
        if (age > 3) { bursts.splice(i, 1); continue }
        const cx = burst.x * w, cy = burst.y * h
        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 95 + age * 28)
        glow.addColorStop(0, `rgba(${burst.color},${.15 * Math.max(0, 1 - age / 1.6)})`)
        glow.addColorStop(1, `rgba(${burst.color},0)`)
        ctx.fillStyle = glow; ctx.fillRect(cx - 181, cy - 181, 362, 362)
        for (const s of burst.sparks) {
          if (age > s.age) continue
          const drag = (a: number) => (1 - Math.exp(-a * 1.55)) / 1.55
          const prev = Math.max(0, age - .105 - .1 * s.shimmer)
          const x = cx + s.vx * drag(age), y = cy + s.vy * drag(age) + 17 * age ** 2
          const alpha = Math.max(0, 1 - age / s.age) * (.62 + .38 * s.shimmer)
          ctx.strokeStyle = `rgba(${burst.color},${alpha * .67})`
          ctx.lineWidth = .65 + s.shimmer * .7
          ctx.beginPath(); ctx.moveTo(cx + s.vx * drag(prev), cy + s.vy * drag(prev) + 17 * prev ** 2); ctx.lineTo(x, y); ctx.stroke()
          ctx.fillStyle = `rgba(${burst.color},${alpha})`
          ctx.beginPath(); ctx.arc(x, y, .7 + s.shimmer * .65, 0, 2 * Math.PI); ctx.fill()
        }
      }
      ctx.globalCompositeOperation = 'source-over'
      if (!reduced || next === 0) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize) }
  }, [reduced])
  return <canvas aria-hidden="true" ref={canvas} className="pointer-events-none absolute inset-0 z-10 h-full w-full" />
}

function Greeting({ restart, reduced, onReveal }: { restart: () => void; reduced: boolean; onReveal: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [])
  const scroll = useRef<HTMLDivElement>(null)
  return <motion.div className="absolute inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#050b18]/55 px-4 py-9" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .5 }}>
    <motion.section aria-labelledby="greeting-title" initial={reduced ? false : { scale: .86, opacity: 0, clipPath: 'inset(47% -8% 47% -8%)' }} animate={{ scale: 1, opacity: 1, clipPath: 'inset(-15% -15% -15% -15%)' }} onAnimationComplete={onReveal} transition={{ duration: reduced ? 0 : 1.15, ease: [.23, 1, .32, 1] }}
      className="relative isolate w-[min(90vw,760px)] max-w-full text-center text-[#30251f] shadow-[0_0_65px_#f2b76655,0_20px_70px_#020510] sm:w-[min(65vw,760px)]">
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 h-full w-full" viewBox="0 0 600 550" preserveAspectRatio="none">
        <defs>
          <radialGradient id="paper"><stop stopColor="#fff8e9" /><stop offset=".73" stopColor="#fff1d5" /><stop offset="1" stopColor="#e7c58d" /></radialGradient>
        </defs>
        <path d="M1 6Q55 -1 118 4T250 5T387 4T528 4Q563 1 599 6L597 82 599 166 596 242 599 328 596 423 599 544Q552 550 497 546T356 546T211 546T83 546Q32 549 1 544L4 459 1 363 3 273 1 186 4 98Z" fill="url(#paper)" />
        <rect x="13" y="13" width="574" height="524" rx="5" fill="none" stroke="#a6783d" opacity=".62" />
      </svg>
      <motion.div ref={scroll} tabIndex={0} aria-label="New Year greeting" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : .65, delay: reduced ? 0 : .37 }} className="relative max-h-[calc(100dvh-4.5rem)] overflow-auto overscroll-contain px-6 py-9 sm:px-[11%] sm:py-11">
        <p className="font-display text-xl font-semibold italic text-[#684724] sm:text-2xl">A New Year. A Beautiful Beginning.</p>
        <h2 id="greeting-title" tabIndex={-1} ref={heading} className="mt-1 font-display text-[clamp(2rem,4.5vw,4.3rem)] leading-[.95] font-bold text-[#795019]">Happy New Year 2027!</h2>
        <div aria-hidden="true" className="mx-auto my-5 flex max-w-40 items-center gap-3 text-[#97682c]"><span className="h-px flex-1 bg-current/50" /><span className="size-1.5 rotate-45 bg-current" /><span className="h-px flex-1 bg-current/50" /></div>
        <div className="mx-auto max-w-[520px] space-y-3.5 font-display text-[clamp(1.06rem,1.65vw,1.34rem)] leading-[1.25] font-semibold">
          <p>As we step into another beautiful year, here's wishing you and your loved ones endless moments of happiness, good health, and prosperity.</p>
          <p>May this new year bring fresh beginnings, exciting opportunities, wonderful memories, and countless reasons to smile.</p>
          <p>Here's to a year filled with love, laughter, and everything that makes life beautiful.</p>
        </div>
        <p className="mt-5 font-display text-lg font-semibold italic">With love and warm wishes,</p>
        <p className="mt-1 font-signature text-[clamp(2rem,4vw,3.25rem)] leading-tight text-[#69451e]">Reeba &amp; Melvin</p>
        <MiniStar filled className="mx-auto mt-2 size-4 text-[#996a27]" />
        <div className="mt-2 font-sans text-sm font-semibold text-[#583b1c]">
          <button type="button" onClick={restart} className="min-h-12 cursor-pointer rounded-sm px-2 underline decoration-[#9f753f] underline-offset-4 hover:text-[#825523]">Relive the Magic</button>
        </div>
      </motion.div>
    </motion.section>
  </motion.div>
}

export default function App() {
  const reduced = !!useReducedMotion()
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 639px)').matches)
  const [lit, setLit] = useState([false, false, false])
  const [fresh, setFresh] = useState([false, false, false])
  const [phase, setPhase] = useState<Phase>('IDLE')
  const [anticipate, setAnticipate] = useState(false)
  const [toast, setToast] = useState(false)
  const activated = useRef(new Set<number>())
  const wishTimers = useRef<number[]>([])
  const firstStar = useRef<HTMLButtonElement>(null)
  const count = lit.filter(Boolean).length
  const greeting = phase === 'SCROLL_REVEAL' || phase === 'GREETING'
  const fireworks = phase === 'CELEBRATION' || greeting

  useEffect(() => {
    const query = window.matchMedia('(max-width: 639px)')
    const update = () => setMobile(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (count !== 3) return
    const timers = [
      window.setTimeout(() => { setToast(false); setAnticipate(true) }, reduced ? 400 : 1500),
      window.setTimeout(() => setPhase('CELEBRATION'), reduced ? 480 : 2500),
      window.setTimeout(() => setPhase('SCROLL_REVEAL'), reduced ? 800 : 5500),
    ]
    return () => timers.forEach(clearTimeout)
  }, [count, reduced])
  useEffect(() => () => wishTimers.current.forEach(clearTimeout), [])

  function activate(index: number) {
    if (activated.current.has(index)) return
    activated.current.add(index)
    setLit(wishes.map((_, i) => activated.current.has(i)))
    setFresh(previous => previous.map((value, i) => i === index || value))
    wishTimers.current.push(window.setTimeout(() => setFresh(previous => previous.map((value, i) => i === index ? false : value)), 2000))
    if (activated.current.size === 3) { setPhase('ALL_STARS_LIT'); setToast(true) }
    else setPhase('INTERACTING')
  }

  function restart() {
    wishTimers.current.forEach(clearTimeout)
    wishTimers.current = []
    activated.current.clear()
    setLit([false, false, false]); setFresh([false, false, false]); setAnticipate(false); setToast(false); setPhase('IDLE')
    requestAnimationFrame(() => firstStar.current?.focus({ preventScroll: true }))
  }

  return <main data-phase={phase} className="relative isolate h-dvh min-h-[320px] w-full overflow-hidden bg-[#071225] text-[#fff0cc]">
    <Street lit={lit} mobile={mobile} lifted={anticipate && !reduced} />
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[37%] bg-linear-to-t from-[#050b17] via-[#07101f]/90 to-transparent" />
    <Snow reduced={reduced} festive={count === 3} />
    {fireworks && <Fireworks reduced={reduced} />}
    <div aria-hidden={greeting || undefined} inert={greeting || undefined}>
      <motion.div animate={{ opacity: count === 3 ? 0 : 1 }} transition={{ duration: reduced ? 0 : .8 }} className="pointer-events-none absolute inset-x-6 top-[8%] z-20 text-center sm:top-[11%]">
        <p className="mb-[1.5vh] font-sans text-sm font-semibold tracking-[.36em] text-[#f0c889]">2027</p>
        <h1 className="font-display text-[clamp(2.75rem,min(8vw,10vh),6.5rem)] leading-[.9] font-medium tracking-[-.045em] text-[#fff2dc]">Light Up the <span className="block text-[#ffda97] italic sm:inline">New Year</span></h1>
      </motion.div>
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-[11] h-full w-full" viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d={mobile ? 'M0 343Q130 405 220 405Q355 405 500 329Q650 335 780 378Q870 374 1000 312' : 'M0 286Q160 350 300 374Q395 372 500 300Q588 319 700 347Q841 338 1000 265'} stroke="#b28e61" strokeOpacity=".28" vectorEffect="non-scaling-stroke" fill="none" /></svg>
      {wishes.map((wish, index) => <Wish key={wish.name} index={index} lit={lit[index]} fresh={fresh[index]} reduced={reduced} activate={() => activate(index)} buttonRef={index === 0 ? firstStar : undefined} />)}
      <div className="pointer-events-none absolute inset-x-5 bottom-[7%] z-20 text-center sm:bottom-[7.5%]">
        <AnimatePresence mode="wait">
          {count < 3 && <motion.div key="instructions" initial={false} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .28 }}>
            <p className="font-display text-[clamp(1.5rem,3vw,2.35rem)] leading-tight font-medium text-[#ffedd0] italic">Tap the three stars to light up the New Year.</p>
          </motion.div>}
          {toast && <motion.p key="toast" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mx-auto max-w-[680px] font-display text-[clamp(1.65rem,4vw,3.25rem)] leading-tight font-medium text-[#fff0cc] italic">And just like that, you've made the world a little brighter.</motion.p>}
        </AnimatePresence>
        <div role="status" className={`mt-[1.8vh] flex items-center justify-center gap-2.5 font-sans text-sm font-medium text-[#e9c68e] ${count === 3 ? 'sr-only' : ''}`}><span className="flex gap-1.5">{lit.map((value, i) => <MiniStar key={i} filled={value} className="size-3.5" />)}</span><span>{count} / 3 stars illuminated</span></div>
      </div>
      <span className="sr-only" role="status">{fresh.flatMap((value, i) => value ? [wishes[i].message] : []).join(' ')}</span>
    </div>
    <AnimatePresence>{greeting && <Greeting reduced={reduced} restart={restart} onReveal={() => setPhase(p => p === 'SCROLL_REVEAL' ? 'GREETING' : p)} />}</AnimatePresence>
  </main>
}
