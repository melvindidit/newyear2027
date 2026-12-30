const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const rand = (n: number) => { const r = Math.sin(n * 127.1 + 31.7) * 43758.5453; return r - Math.floor(r) }

const houses = [
  { x: 480, y: 495, w: 135, h: 158, roof: 45, color: '#26364f', floors: 1 },
  { x: 333, y: 422, w: 172, h: 273, roof: 64, color: '#26344a', floors: 2 },
  { x: 170, y: 339, w: 197, h: 411, roof: 80, color: '#1d2c44', floors: 2 },
  { x: -58, y: 260, w: 267, h: 581, roof: 104, color: '#17253c', floors: 2 },
]

function Window({ x, y, w, h, level, arch = false }: { x: number; y: number; w: number; h: number; level: number; arch?: boolean }) {
  const shape = arch ? `M0 ${h}V${w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${h}Z` : `M0 0H${w}V${h}H0Z`
  return <g transform={`translate(${x} ${y})`}>
    <path d={shape} fill="#101a2b" />
    <rect x={-w * .75} y={-h * .45} width={w * 2.5} height={h * 1.9} fill="url(#street-halo)" opacity={level * .35} className="transition-opacity duration-1000" />
    <path d={shape} fill="url(#street-window)" opacity={level} className="transition-opacity duration-1000" />
    <path d={`M${w / 2} ${arch ? 2 : 0}V${h}M0 ${h * .52}H${w}`} stroke="#282333" strokeWidth="2" />
  </g>
}

function House({ house, index, right, lit }: { house: typeof houses[number]; index: number; right: boolean; lit: boolean[] }) {
  const { x, y, w, h, roof, color, floors } = house
  const peak = w * (index % 2 ? .49 : .39)
  const shop = h * .23
  const active = lit[right ? 2 : 0]
  const level = (j: number) => active ? .67 + rand(j + index) * .18 : index < 2 && lit[1] ? .68 : (j + index + (right ? 0 : 1)) % 5 === 0 ? .32 : .025
  return <g transform={`translate(${x} ${y})`}>
    {index % 2 === 1 && <path d={`M${w * .22} -${roof * .38}v-${roof * .43}h${w * .1}v${roof * .57}`} fill={color} />}
    <path d={`M0 0L${peak} -${roof}L${w} 0V${h}H0Z`} fill={color} />
    <path d={`M0 0L${peak} -${roof}L${w} 0V${h}H0Z`} fill="url(#street-facade)" />
    <path d={`M-3 0L${peak} -${roof + 1}L${w + 3} 0`} fill="none" stroke="#778ba7" strokeWidth="2.5" strokeLinecap="round" opacity=".36" />
    {range(floors).map(i => {
      const yy = 28 + i * ((h - shop - 30) / floors)
      return <g key={i}>{range(2).map(j => <Window key={j} x={w * (.23 + j * .41)} y={yy} w={w * .16} h={(h - shop) * .17} level={level(i * 3 + j)} arch={i === 0} />)}</g>
    })}
    <Window x={w * .23} y={h - shop * .85} w={w * .51} h={shop * .66} level={level(4)} arch />
  </g>
}

function Lantern({ x, y, size, bright }: { x: number; y: number; size: number; bright: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <ellipse cx="0" cy="10" rx="91" ry="100" fill="url(#street-halo)" opacity={bright ? .74 : .26} className="transition-opacity duration-1000" />
    <path d="M0 26v166m-7 0H7" fill="none" stroke="#121b2b" strokeWidth="4" />
    <path d="M-16 0L0 -17L16 0L10 27H-10Z" fill="url(#street-window)" stroke="#262329" strokeWidth="2" />
    <path d="M-18 1H18M0 1v25M-11 28H11M-5 33H5" fill="none" stroke="#27232a" strokeWidth="2" />
  </g>
}

export default function Street({ lit, mobile, lifted }: { lit: boolean[]; mobile: boolean; lifted: boolean }) {
  const count = lit.filter(Boolean).length
  return <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full transition-transform duration-[2200ms] ease-out" style={{ transform: lifted ? 'translateY(1.3%) scale(1.025)' : undefined }} viewBox={mobile ? '140 -30 1160 930' : '0 0 1440 900'} preserveAspectRatio="none">
    <defs>
      <linearGradient id="street-sky" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#081228" /><stop offset=".6" stopColor="#172945" /><stop offset=".81" stopColor="#2b3c58" /><stop offset="1" stopColor="#17243b" /></linearGradient>
      <linearGradient id="street-ground" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#55576b" /><stop offset=".45" stopColor="#293346" /><stop offset="1" stopColor="#101b30" /></linearGradient>
      <linearGradient id="street-facade" x1="0" x2="1" y1="0" y2=".17" gradientUnits="objectBoundingBox"><stop stopColor="#071120" stopOpacity=".52" /><stop offset=".57" stopColor="#334156" stopOpacity=".04" /><stop offset="1" stopColor="#a98167" stopOpacity=".21" /></linearGradient>
      <linearGradient id="street-window" x2=".15" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#a96037" /><stop offset=".47" stopColor="#f0ac62" /><stop offset=".83" stopColor="#ffe0a1" /><stop offset="1" stopColor="#b47040" /></linearGradient>
      <radialGradient id="street-halo"><stop stopColor="#ffbd6a" stopOpacity=".62" /><stop offset=".35" stopColor="#e69a50" stopOpacity=".26" /><stop offset="1" stopColor="#e69a50" stopOpacity="0" /></radialGradient>
      <radialGradient id="street-dusk"><stop stopColor="#7a7790" stopOpacity=".6" /><stop offset="1" stopColor="#7a7790" stopOpacity="0" /></radialGradient>
      <radialGradient id="street-vignette" cx=".5" cy=".43" r=".66"><stop offset=".43" stopColor="#050b17" stopOpacity="0" /><stop offset="1" stopColor="#030911" stopOpacity=".72" /></radialGradient>
      <mask id="street-moon"><circle cx="1053" cy="126" r="29" fill="white" /><circle cx="1067" cy="117" r="26" fill="black" /></mask>
    </defs>
    <path d="M0 -50H1440V900H0Z" fill="url(#street-sky)" />
    <ellipse cx="719" cy="562" rx="510" ry="255" fill="url(#street-dusk)" opacity=".52" />
    {range(30).map(i => <circle key={i} cx={rand(i + 34) * 1440} cy={rand(i + 300) * 550} r={.55 + rand(i + 101) * 1.15} fill="#d3dcea" opacity={.2 + rand(i + 701) * .38} />)}
    <circle cx="1053" cy="126" r="30" fill="#f9dca0" opacity=".58" mask="url(#street-moon)" />
    <path d="M0 777L350 650L685 578H754L1110 660L1440 780V900H0Z" fill="url(#street-ground)" />
    <path d="M0 867L683 584L208 900H0Zm1440 0L757 584L1232 900h208Z" fill="#657590" opacity=".2" />
    <ellipse cx="720" cy="681" rx="465" ry="118" fill="url(#street-halo)" opacity={.05 + count * .23} className="transition-opacity duration-1000" />
    <path d="M621 618v-56l23-24 25 24v-17l28-33 27 33v-15l31-34 30 34v30l21-22 25 22v58Z" fill="#2a3850" opacity=".72" />
    <Window x={750} y={542} w={10} h={15} level={lit[1] ? .8 : .14} arch />
    {houses.map((house, index) => <House key={index} {...{ house, index, lit }} right={false} />)}
    <g transform="translate(1440 4) scale(-1 1)">{houses.map((house, index) => <House key={index} house={{ ...house, y: house.y + (index % 2 ? 18 : -20) }} {...{ index, lit }} right />)}</g>
    {[{ x: 450, y: 604, size: .66 }, { x: 1003, y: 594, size: .71 }].map(p => <Lantern key={p.x} {...p} bright={lit[p.x < 700 ? 0 : 2]} />)}
    {range(12).map(i => {
      const t = i / 11
      return <g key={i} transform={`translate(${482 + 476 * t} ${536 + 102 * t * (1 - t)})`} opacity={count === 3 ? 1 : lit[1] ? .55 : 0} className="transition-opacity duration-700" style={{ transitionDelay: `${i * 40}ms` }}>
        <circle r="12" fill="url(#street-halo)" /><circle r="2.1" fill="#ffdb91" />
      </g>
    })}
    <path d="M0 -50H1440V900H0Z" fill="url(#street-vignette)" />
  </svg>
}
