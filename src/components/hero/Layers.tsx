import {useEffect, useRef} from 'react';
import {useReducedMotion} from '../../hooks/useReducedMotion';
import {onFrame} from '../../lib/scroll';

/**
 * The hero's drawn layers. Each one fills the stage and is moved as a whole
 * by Hero.tsx; nothing in here knows about scroll. The scenery is drawn on a
 * 1600×900 canvas and cropped with `slice`, anchored to the bottom so the
 * horizon sits at the same height on every screen.
 */

const SCENE = '0 0 1600 900';

/** Small deterministic PRNG so the stars and ridges are the same on every load. */
function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/* ------------------------------------------------------------------ */
/* Sky: deep space, two nebula clouds in the brand colours, star field  */
/* ------------------------------------------------------------------ */

const STARS = (() => {
  const r = seeded(7);
  return Array.from({length: 190}, (_, i) => ({
    x: r() * 1600,
    y: r() * 640,
    r: r() < 0.08 ? 1.6 : 0.5 + r() * 0.8,
    o: 0.2 + r() * 0.7,
    tw: i % 6 === 0,
    d: (r() * 3).toFixed(2),
  }));
})();

export function Sky() {
  return (
    <svg viewBox={SCENE} preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id="sky-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#04050a" />
          <stop offset="0.62" stopColor="#0a0f20" />
          <stop offset="1" stopColor="#101632" />
        </linearGradient>
        <filter id="sky-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="70" />
        </filter>
      </defs>
      <rect width="1600" height="900" fill="url(#sky-fill)" />
      <g filter="url(#sky-blur)">
        <ellipse cx="420" cy="260" rx="380" ry="150" fill="#3fa9f5" opacity="0.16" />
        <ellipse cx="1180" cy="200" rx="420" ry="170" fill="#8b7cf6" opacity="0.18" />
        <ellipse cx="900" cy="560" rx="520" ry="110" fill="#3fa9f5" opacity="0.14" />
      </g>
      <g fill="#ffffff">
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.o} className={s.tw ? 'twinkle' : undefined} style={s.tw ? {animationDelay: `${s.d}s`} : undefined} />
        ))}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Nova: the Evernova globe — a wireframe planet that turns on its own, */
/* with network nodes on its surface and a satellite on an orbit.       */
/* ------------------------------------------------------------------ */

const R = 150;
const MERIDIANS = 8;
const LATITUDES = [-62, -40, -20, 0, 20, 40, 62];
const NODES = [
  [24, 0.2], [-18, 1.1], [42, 2.0], [6, 2.9], [-36, 3.7], [30, 4.6], [-6, 5.4], [52, 0.9], [-50, 2.4],
].map(([lat, lon]) => ({lat: (lat * Math.PI) / 180, lon}));
const ORBIT = {rx: 222, ry: 58, tilt: (-16 * Math.PI) / 180};

export function Nova() {
  const svgRef = useRef<SVGSVGElement>(null);
  const meridianRefs = useRef<SVGEllipseElement[]>([]);
  const nodeRefs = useRef<SVGGElement[]>([]);
  const satRef = useRef<SVGGElement>(null);
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  useEffect(() => {
    let t = 0;
    let last = 0;
    const draw = (phase: number, orbit: number) => {
      meridianRefs.current.forEach((el, i) => {
        const a = phase + (i * Math.PI) / MERIDIANS;
        const s = Math.sin(a);
        el.setAttribute('rx', (Math.abs(s) * R).toFixed(2));
        el.setAttribute('stroke-opacity', (0.1 + Math.abs(Math.cos(a)) * 0.16).toFixed(3));
      });
      nodeRefs.current.forEach((el, i) => {
        const n = NODES[i];
        const a = n.lon + phase;
        const x = R * Math.cos(n.lat) * Math.sin(a);
        const y = -R * Math.sin(n.lat);
        const z = Math.cos(n.lat) * Math.cos(a);
        el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
        el.style.opacity = z > 0 ? String(0.35 + z * 0.65) : '0';
      });
      const ox = ORBIT.rx * Math.cos(orbit);
      const oy = ORBIT.ry * Math.sin(orbit);
      const x = ox * Math.cos(ORBIT.tilt) - oy * Math.sin(ORBIT.tilt);
      const y = ox * Math.sin(ORBIT.tilt) + oy * Math.cos(ORBIT.tilt);
      const behind = Math.sin(orbit) < 0 && Math.hypot(x, y) < R;
      satRef.current?.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      if (satRef.current) satRef.current.style.opacity = behind ? '0' : '1';
    };
    draw(0.4, 0.6);

    return onFrame((time) => {
      const dt = last ? Math.min(0.1, (time - last) / 1000) : 0;
      last = time;
      if (reducedRef.current) return;
      const svg = svgRef.current;
      if (!svg) return;
      const r = svg.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight || r.width === 0) return;
      t += dt;
      draw(0.4 + t * 0.18, 0.6 + t * 0.55);
    });
  }, []);

  return (
    <svg ref={svgRef} viewBox="-250 -250 500 500" aria-hidden="true" className="size-full overflow-visible">
      <defs>
        <radialGradient id="nova-body" cx="36%" cy="30%" r="78%">
          <stop offset="0" stopColor="#c6e7ff" />
          <stop offset="0.28" stopColor="#3fa9f5" />
          <stop offset="0.68" stopColor="#5546d6" />
          <stop offset="1" stopColor="#120c33" />
        </radialGradient>
        <radialGradient id="nova-glow">
          <stop offset="0.55" stopColor="#3fa9f5" stopOpacity="0.5" />
          <stop offset="0.74" stopColor="#8b7cf6" stopOpacity="0.16" />
          <stop offset="1" stopColor="#8b7cf6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nova-shade" cx="78%" cy="80%" r="80%">
          <stop offset="0" stopColor="#05070c" stopOpacity="0.85" />
          <stop offset="0.55" stopColor="#05070c" stopOpacity="0.3" />
          <stop offset="1" stopColor="#05070c" stopOpacity="0" />
        </radialGradient>
        <clipPath id="nova-clip">
          <circle r={R} />
        </clipPath>
      </defs>

      <circle r="248" fill="url(#nova-glow)" />
      {/* Back half of the orbit, behind the planet. */}
      <ellipse rx={ORBIT.rx} ry={ORBIT.ry} transform="rotate(-16)" fill="none" stroke="#7cc4fa" strokeOpacity="0.18" strokeWidth="1.2" strokeDasharray="2 7" />

      <circle r={R} fill="url(#nova-body)" />
      <g clipPath="url(#nova-clip)" fill="none" stroke="#ffffff">
        {LATITUDES.map((lat) => {
          const a = (lat * Math.PI) / 180;
          const rx = R * Math.cos(a);
          return <ellipse key={lat} cx="0" cy={-R * Math.sin(a)} rx={rx} ry={rx * 0.1} strokeOpacity="0.16" strokeWidth="0.9" />;
        })}
        {Array.from({length: MERIDIANS}, (_, i) => (
          <ellipse
            key={i}
            ref={(el) => {
              if (el) meridianRefs.current[i] = el;
            }}
            rx="0"
            ry={R}
            strokeWidth="0.9"
            strokeOpacity="0.2"
          />
        ))}
        {NODES.map((_, i) => (
          <g
            key={i}
            ref={(el) => {
              if (el) nodeRefs.current[i] = el;
            }}
          >
            <circle r="7" fill="#7cc4fa" fillOpacity="0.18" stroke="none" />
            <circle r="2.6" fill="#ffffff" stroke="none" />
          </g>
        ))}
      </g>
      <circle r={R} fill="url(#nova-shade)" />
      <circle r={R} fill="none" stroke="#9fd3ff" strokeOpacity="0.55" strokeWidth="1.4" />

      {/* Front half of the orbit, then the satellite riding it. */}
      <path
        d={`M ${-ORBIT.rx} 0 A ${ORBIT.rx} ${ORBIT.ry} 0 0 0 ${ORBIT.rx} 0`}
        transform="rotate(-16)"
        fill="none"
        stroke="#7cc4fa"
        strokeOpacity="0.5"
        strokeWidth="1.4"
      />
      <g ref={satRef}>
        <circle r="10" fill="#3fa9f5" opacity="0.3" />
        <circle r="4" fill="#ffffff" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Horizon: a low ridge of "data terrain" with server beacons on it,    */
/* and a perspective grid running out to it. The globe sets behind it.  */
/* ------------------------------------------------------------------ */

const RIDGE = (() => {
  const pts: [number, number][] = [];
  for (let x = -20; x <= 1620; x += 32) {
    const dip = 34 * Math.exp(-(((x - 1040) / 330) ** 2)); // lower where the globe rises
    const y = 600 - (26 * Math.sin(x * 0.0105) + 16 * Math.sin(x * 0.027 + 1.3) + 9 * Math.sin(x * 0.063 + 2.1)) + dip;
    pts.push([x, Math.round(y)]);
  }
  return pts;
})();
const RIDGE_LINE = RIDGE.map(([x, y]) => `${x},${y}`).join(' ');
const BEACONS = [3, 9, 17, 22, 31, 38, 46].map((i) => RIDGE[i]);

export function Horizon() {
  const vp = {x: 800, y: 560};
  const verticals = Array.from({length: 33}, (_, k) => k - 16);
  const horizontals = [6, 7, 8, 9, 10, 11, 12];
  return (
    <svg viewBox={SCENE} preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id="ridge-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1428" />
          <stop offset="0.35" stopColor="#070a14" />
          <stop offset="1" stopColor="#05070c" />
        </linearGradient>
        <linearGradient id="ridge-edge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3fa9f5" stopOpacity="0.15" />
          <stop offset="0.5" stopColor="#3fa9f5" />
          <stop offset="0.75" stopColor="#8b7cf6" />
          <stop offset="1" stopColor="#8b7cf6" stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id="grid-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id="grid-mask">
          <rect x="0" y="600" width="1600" height="300" fill="url(#grid-fade)" />
        </mask>
        <filter id="edge-glow" x="-10%" y="-200%" width="120%" height="500%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      <polygon points={`${RIDGE_LINE} 1620,900 -20,900`} fill="url(#ridge-fill)" />
      <polyline points={RIDGE_LINE} fill="none" stroke="url(#ridge-edge)" strokeWidth="6" opacity="0.5" filter="url(#edge-glow)" />
      <polyline points={RIDGE_LINE} fill="none" stroke="url(#ridge-edge)" strokeWidth="1.4" />

      <g mask="url(#grid-mask)" stroke="#3fa9f5" strokeOpacity="0.26" strokeWidth="1">
        {verticals.map((i) => {
          const bx = vp.x + i * 230;
          const t = (640 - vp.y) / (900 - vp.y);
          return <line key={`v${i}`} x1={vp.x + (bx - vp.x) * t} y1="640" x2={bx} y2="900" />;
        })}
        {horizontals.map((k) => {
          const y = vp.y + 340 * (k / 12) ** 2;
          return <line key={`h${k}`} x1="0" y1={y} x2="1600" y2={y} />;
        })}
      </g>

      {BEACONS.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y - 4})`}>
          <rect x="-1" y="0" width="2" height="10" fill="#3fa9f5" opacity="0.5" />
          <circle r="2.6" fill="#7cc4fa" className="beacon" style={{animationDelay: `${i * 0.37}s`}} />
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Ground: the near foreground. Carries a black apron below it so when  */
/* it climbs it fills the screen and hands over to the page below.      */
/* ------------------------------------------------------------------ */

export function Ground() {
  const edge = 'M-20 792 L180 772 L360 786 L560 766 L780 790 L1000 770 L1220 794 L1420 774 L1620 788';
  return (
    <>
      <svg viewBox={SCENE} preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="ground-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a0e1a" />
            <stop offset="0.5" stopColor="#05070c" />
          </linearGradient>
        </defs>
        <path d={`${edge} L1620 900 L-20 900 Z`} fill="url(#ground-fill)" />
        <path d={edge} fill="none" stroke="#7cc4fa" strokeOpacity="0.35" strokeWidth="1.2" />
        <g stroke="#3fa9f5" strokeOpacity="0.08">
          {Array.from({length: 17}, (_, i) => (
            <line key={i} x1={i * 100} y1="800" x2={i * 100 + (i - 8) * 40} y2="900" />
          ))}
        </g>
      </svg>
      <div className="absolute inset-x-0 top-full h-[110vh] bg-void" />
    </>
  );
}
