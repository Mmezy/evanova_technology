import {useEffect, useRef, useState} from 'react';
import {process as trajectory} from '../content';
import {clamp, easeOutCubic, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';

/**
 * Process: idea → live, drawn as you scroll. The section pins while the four
 * stages ink themselves one after another, a marker riding the stage being
 * drawn; progress ticks up to 100%. The idea is a small Evernova globe, the
 * finished project a violet world with a live beacon.
 *
 * (File keeps the template's name; it's the Process section now.)
 */

const SECTION_VH = 380;
const WINDOW = [0.06, 0.92] as const;

const EARTH = {cx: 230, cy: 320, r: 92};
const MOON = {cx: 985, cy: 300, r: 46};

const LEGS = [
  // Parking orbit: a lap and a bit around the Earth.
  `M${EARTH.cx} ${EARTH.cy - 128} a128 128 0 1 1 -0.1 0 a128 128 0 0 1 106 57`,
  // Trans-lunar coast.
  `M${EARTH.cx + 106} ${EARTH.cy - 71} C 520 40, 820 70, ${MOON.cx - 20} ${MOON.cy - 84}`,
  // Capture into lunar orbit.
  `M${MOON.cx - 20} ${MOON.cy - 84} a86 86 0 1 1 -0.1 0.2 a86 86 0 0 1 20 1`,
  // Descent to the surface.
  `M${MOON.cx} ${MOON.cy - 86} Q ${MOON.cx + 40} ${MOON.cy - 70} ${MOON.cx + 30} ${MOON.cy - 36}`,
];


export function Trajectory() {
  const rootRef = useRef<HTMLElement>(null);
  const legRefs = useRef<SVGPathElement[]>([]);
  const capsuleRef = useRef<SVGGElement>(null);
  const kmRef = useRef<HTMLSpanElement>(null);
  const [leg, setLeg] = useState(0);

  useEffect(() => {
    let lastP = -1;
    let current = 0;
    return onFrame(() => {
      const root = rootRef.current;
      if (!root) return;
      const {p, rect, vh} = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const u = range(p, ...WINDOW) * LEGS.length;
      const s = clamp(Math.floor(u), 0, LEGS.length - 1);
      if (s !== current) {
        current = s;
        setLeg(s);
      }
      legRefs.current.forEach((path, i) => {
        const k = easeOutCubic(clamp(u - i));
        path.style.strokeDashoffset = String(1 - k);
        if (i === s) {
          const pt = path.getPointAtLength(path.getTotalLength() * k);
          capsuleRef.current!.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
        }
      });
      kmRef.current!.textContent = `${Math.round(clamp(u / LEGS.length) * 100)}%`;
    });
  }, []);

  const current = trajectory.legs[leg];

  return (
    <section ref={rootRef} id="trajectory" aria-labelledby="trajectory-title" className="relative bg-void" style={{height: `${SECTION_VH}svh`}}>
      <div className="sticky top-0 flex h-screen-s flex-col overflow-hidden px-4 pt-20 pb-8 sm:px-6 md:px-[6vw] md:pt-24">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-label text-nova uppercase">{trajectory.eyebrow}</p>
            <h2 id="trajectory-title" className="mt-3 max-w-[20ch] font-display text-display text-white">
              {trajectory.heading}
            </h2>
          </div>
          <p className="font-mono text-label text-ink/60 uppercase" aria-live="off">
            Progress <span ref={kmRef} className="text-white tabular-nums">0%</span>
          </p>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center">
          <svg viewBox="0 0 1200 600" className="h-auto max-h-full w-full" role="img" aria-label="The path from your idea to a live product, drawn in four stages: discover, design, build, launch.">
            <defs>
              <clipPath id="earth-clip">
                <circle cx={EARTH.cx} cy={EARTH.cy} r={EARTH.r} />
              </clipPath>
              <radialGradient id="moon-shade" cx="35%" cy="32%" r="78%">
                <stop offset="0" stopColor="#d9d2ff" />
                <stop offset="0.45" stopColor="#8b7cf6" />
                <stop offset="1" stopColor="#1d1450" />
              </radialGradient>
              <radialGradient id="idea-body" cx="36%" cy="30%" r="78%">
                <stop offset="0" stopColor="#c6e7ff" />
                <stop offset="0.3" stopColor="#3fa9f5" />
                <stop offset="0.72" stopColor="#5546d6" />
                <stop offset="1" stopColor="#120c33" />
              </radialGradient>
              <radialGradient id="earth-glow">
                <stop offset="0.78" stopColor="#3fa9f5" stopOpacity="0.38" />
                <stop offset="1" stopColor="#3fa9f5" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="live-glow">
                <stop offset="0.6" stopColor="#8b7cf6" stopOpacity="0.4" />
                <stop offset="1" stopColor="#8b7cf6" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Faint star field. */}
            <g fill="#fff">
              {Array.from({length: 70}, (_, i) => (
                <circle key={i} cx={(i * 173) % 1200} cy={(i * 97) % 600} r={i % 7 === 0 ? 1.4 : 0.7} opacity={0.15 + ((i * 37) % 50) / 100} />
              ))}
            </g>

            <circle cx={EARTH.cx} cy={EARTH.cy} r={EARTH.r * 1.18} fill="url(#earth-glow)" />
            <circle cx={EARTH.cx} cy={EARTH.cy} r={EARTH.r} fill="url(#idea-body)" />
            <g clipPath="url(#earth-clip)" fill="none" stroke="#fff" strokeOpacity="0.18">
              {[-0.6, -0.3, 0, 0.3, 0.6].map((k) => (
                <ellipse key={`la${k}`} cx={EARTH.cx} cy={EARTH.cy + k * EARTH.r} rx={EARTH.r * Math.sqrt(1 - k * k)} ry={EARTH.r * 0.1 * Math.sqrt(1 - k * k)} />
              ))}
              {[0.25, 0.6, 0.9].map((k) => (
                <ellipse key={`lo${k}`} cx={EARTH.cx} cy={EARTH.cy} rx={EARTH.r * k} ry={EARTH.r} />
              ))}
            </g>
            <circle cx={EARTH.cx} cy={EARTH.cy} r={EARTH.r} fill="none" stroke="#9fd3ff" strokeOpacity="0.5" />
            <circle cx={MOON.cx} cy={MOON.cy} r={MOON.r * 1.7} fill="url(#live-glow)" />
            <circle cx={MOON.cx} cy={MOON.cy} r={MOON.r} fill="url(#moon-shade)" />
            <circle cx={MOON.cx} cy={MOON.cy} r={MOON.r} fill="none" stroke="#d9d2ff" strokeOpacity="0.5" />
            {/* Live beacon where the descent lands. */}
            <g transform={`translate(${MOON.cx + 30} ${MOON.cy - 36})`}>
              <circle r="9" fill="#3ddc97" opacity="0.25" className="beacon" />
              <circle r="3.5" fill="#3ddc97" />
            </g>

            {/* Ghost of the full route, then the inked legs over it. */}
            {LEGS.map((d, i) => (
              <path key={`g${i}`} d={d} fill="none" stroke="#fff" strokeOpacity="0.08" strokeWidth="1.5" strokeDasharray="3 6" />
            ))}
            {LEGS.map((d, i) => (
              <path
                key={i}
                ref={(el) => {
                  if (el) legRefs.current[i] = el;
                }}
                d={d}
                pathLength={1}
                fill="none"
                stroke={i === 1 ? '#3fa9f5' : i === 3 ? '#3ddc97' : '#c9d3e3'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="1 1"
                strokeDashoffset="1"
              />
            ))}

            <g ref={capsuleRef} transform={`translate(${EARTH.cx} ${EARTH.cy - 128})`}>
              <circle r="11" fill="#3fa9f5" opacity="0.3" />
              <circle r="4.5" fill="#fff" />
            </g>

            <g fontFamily="IBM Plex Mono, monospace" fontSize="13" letterSpacing="2" fill="#8a93a8">
              <text x={EARTH.cx} y={EARTH.cy + EARTH.r + 58} textAnchor="middle">
                {trajectory.startLabel}
              </text>
              <text x={MOON.cx} y={MOON.cy + MOON.r + 70} textAnchor="middle">
                {trajectory.endLabel}
              </text>
            </g>
          </svg>
        </div>

        {/* Current leg. */}
        <div className="grid gap-4 border-t border-white/10 pt-5 md:grid-cols-[auto_1fr_auto] md:items-end md:gap-10">
          <p className="font-mono text-label text-nova uppercase">
            {current.day} · {leg + 1}/{trajectory.legs.length}
          </p>
          <div key={leg} className="animate-[leg-in_0.6s_cubic-bezier(0.2,0.7,0.1,1)]" aria-live="polite">
            <h3 className="font-display text-[1.125rem] tracking-[0.08em] text-white uppercase md:text-[1.375rem]">{current.title}</h3>
            <p className="mt-1.5 max-w-[40rem] text-body text-ink/70">{current.body}</p>
          </div>
          <div className="flex gap-1.5" aria-hidden="true">
            {trajectory.legs.map((_, i) => (
              <span key={i} className={`h-1 w-8 rounded-full transition-colors duration-500 ${i <= leg ? 'bg-nova' : 'bg-white/15'}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
