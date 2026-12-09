import {useEffect, useRef, type MouseEvent, type ReactNode} from 'react';
import {novaHero as hero} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {clamp, easeOutCubic, lerp, pinProgress, range} from '../lib/math';
import {onFrame, scrollToHash} from '../lib/scroll';
import {Ground, Horizon, Nova, Sky} from './hero/Layers';

/**
 * The hero. Six layers stacked and pinned; one scroll range moves each at
 * its own rate (p = progress through the stage, 0 → 1):
 *
 *   0.00 – 0.18  a veil of code dust clears off the screen
 *   0.04 – 0.50  the Evernova globe rises from behind the horizon
 *   0.08 – 0.46  EVERNOVA resolves (tracking closes in), then steps aside
 *   0.28 – 0.58  a browser window closes in around the view — you're
 *                looking at the scene through a screen
 *   0.36 – 0.62  the terminal rises into the foreground and types a deploy
 *   0.48 – 0.72  the headline and calls to action come up inside the window
 *   0.74 – 1.00  everything lifts away and the ground swallows the frame
 *                to black, which is where the page continues
 *
 * A thin telemetry HUD rides on top: build clock, deploy progress, footnote.
 */

const STAGE_VH = 440;

type LayerName = 'sky' | 'nova' | 'horizon' | 'frame' | 'terminal' | 'ground';

type Glyph = {x: number; y: number; s: number; a: number; size: number; ch: string; blue: boolean};
const CHARS = '01{}<>/;=()[]#$*+'.split('');

const go = (e: MouseEvent<HTMLAnchorElement>) => {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  scrollToHash(hash);
};

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const layerRefs = useRef<Partial<Record<LayerName, HTMLDivElement>>>({});
  const veilRef = useRef<HTMLDivElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const statementRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const clockRef = useRef<HTMLParagraphElement>(null);
  const deployRef = useRef<HTMLSpanElement>(null);
  const lineRefs = useRef<HTMLSpanElement[]>([]);
  const caretRefs = useRef<HTMLSpanElement[]>([]);
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  // Dust canvas size.
  useEffect(() => {
    const c = dustRef.current!;
    const sync = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = dustRef.current!;
    const ctx = canvas.getContext('2d')!;
    let seed = 11;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const glyphs: Glyph[] = Array.from({length: 130}, () => ({
      x: rand(),
      y: rand(),
      s: 0.3 + rand(),
      a: 0.15 + rand() * 0.55,
      size: 9 + rand() * 9,
      ch: CHARS[Math.floor(rand() * CHARS.length)],
      blue: rand() < 0.45,
    }));
    const lines = hero.terminal.map((l) => l.text);
    const total = lines.reduce((n, l) => n + l.length, 0);
    let lastP = -1;
    let lastTime = 0;

    const set = (name: LayerName, y: number, scale = 1, opacity = 1) => {
      const el = layerRefs.current[name];
      if (!el) return;
      el.style.transform = `translate3d(0, ${y}vh, 0) scale(${scale})`;
      el.style.opacity = String(opacity);
    };

    return onFrame((time) => {
      const dt = lastTime ? Math.min(0.1, (time - lastTime) / 1000) : 1 / 60;
      lastTime = time;
      const root = rootRef.current;
      if (!root) return;
      const {p, rect} = pinProgress(root);
      if (rect.bottom < 0) return;

      // Code dust drifts every frame while it's visible.
      const veil = 1 - range(p, 0, 0.18);
      if (veil > 0.001) {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const dpr = canvas.width / Math.max(1, w);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        for (const g of glyphs) {
          if (!reducedRef.current) {
            g.x += 0.005 * g.s * dt;
            g.y -= 0.006 * g.s * dt;
            if (g.x > 1) g.x -= 1;
            if (g.y < 0) g.y += 1;
          }
          ctx.globalAlpha = g.a * veil;
          ctx.fillStyle = g.blue ? '#7cc4fa' : '#dfe6f2';
          ctx.font = `${g.size * (1 + p * 3)}px "IBM Plex Mono", monospace`;
          ctx.fillText(g.ch, g.x * w, (g.y - p * 0.6) * h);
        }
        ctx.globalAlpha = 1;
      }

      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const exit = range(p, 0.74, 1);
      const settle = easeOutCubic(range(p, 0, 0.5));

      // Veil clears upward.
      veilRef.current!.style.opacity = String(veil);
      veilRef.current!.style.transform = `translate3d(0, ${-range(p, 0, 0.18) * 24}vh, 0) scale(${1 + range(p, 0, 0.18) * 0.25})`;
      veilRef.current!.style.visibility = veil < 0.01 ? 'hidden' : 'visible';
      canvas.style.opacity = String(veil);

      // Far → near, each faster than the one behind it.
      set('sky', lerp(0, -6, p), lerp(1.14, 1, settle));
      const rise = easeOutCubic(range(p, 0.04, 0.5));
      set('nova', lerp(38, 0, rise) - exit * 14, lerp(0.9, 1, rise));
      set('horizon', lerp(9, 0, settle) - exit * 26);
      const rim = easeOutCubic(range(p, 0.28, 0.58));
      set('frame', -exit * 44, lerp(1.6, 1, rim), rim * (1 - range(p, 0.84, 0.97)));
      const up = easeOutCubic(range(p, 0.36, 0.62));
      set('terminal', lerp(30, 0, up) - exit * 60, 1, clamp(up * 2) * (1 - range(p, 0.8, 0.92)));
      const ground = easeOutCubic(range(p, 0.34, 0.6));
      set('ground', lerp(36, 0, ground) - exit * 80);

      // Title: resolves (tracking closes in), then steps aside for the headline.
      const tIn = easeOutCubic(range(p, 0.08, 0.24));
      const tOut = range(p, 0.38, 0.46);
      const title = titleRef.current!;
      title.style.opacity = String(tIn * (1 - tOut));
      title.style.letterSpacing = `${lerp(0.6, 0.24, tIn)}em`;
      title.style.transform = `translate3d(0, ${-p * 6 - tOut * 4}vh, 0)`;
      title.style.filter = tIn < 0.99 ? `blur(${(1 - tIn) * 10}px)` : '';

      // Headline + calls to action, inside the window.
      const sIn = easeOutCubic(range(p, 0.48, 0.6));
      const sOut = range(p, 0.72, 0.8);
      const st = statementRef.current!;
      const sv = sIn * (1 - sOut);
      st.style.opacity = String(sv);
      st.style.transform = `translate3d(0, ${lerp(4, 0, sIn) - exit * 30}vh, 0)`;
      st.style.pointerEvents = sv > 0.6 ? 'auto' : 'none';
      st.style.visibility = sv < 0.01 ? 'hidden' : 'visible';

      // Terminal types itself out as the window settles.
      const typed = Math.floor(easeOutCubic(range(p, 0.4, 0.66)) * total);
      let left = typed;
      let active = 0;
      lineRefs.current.forEach((el, i) => {
        const n = clamp(left, 0, lines[i].length);
        el.textContent = lines[i].slice(0, n);
        el.parentElement!.style.visibility = n > 0 || i === 0 ? 'visible' : 'hidden';
        if (n > 0) active = i;
        left -= lines[i].length;
      });
      caretRefs.current.forEach((c, i) => {
        c.style.display = i === active ? 'inline-block' : 'none';
      });

      // Telemetry.
      hudRef.current!.style.opacity = String(range(p, 0.02, 0.1) * (1 - range(p, 0.3, 0.4)));
      const secs = p * 5400;
      clockRef.current!.textContent = `T+ ${String(Math.floor(secs / 3600)).padStart(2, '0')}:${String(Math.floor((secs % 3600) / 60)).padStart(2, '0')}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
      deployRef.current!.textContent = `${Math.round(range(p, 0.04, 0.66) * 100)}%`;
    });
  }, []);

  const layer = (name: LayerName, children: ReactNode, extra = '') => (
    <div
      ref={(el) => {
        if (el) layerRefs.current[name] = el;
      }}
      className={`absolute inset-0 will-change-transform ${extra}`}
    >
      {children}
    </div>
  );

  return (
    <section id="top" ref={rootRef} aria-label="Evernova Technologies" className="relative" style={{height: `${STAGE_VH}svh`}}>
      <div className="sticky top-0 h-screen-s overflow-hidden bg-void">
        {layer('sky', <Sky />)}
        {layer(
          'nova',
          <div className="absolute top-[47%] left-1/2 aspect-square w-[min(94vw,62svh)] -translate-x-1/2 -translate-y-1/2 md:top-[44%] md:left-[64%] md:w-[min(46vw,70svh)]">
            <Nova />
          </div>,
        )}
        {layer('horizon', <Horizon />)}

        {/* Title sits between the horizon and the window frame. */}
        <div ref={titleRef} className="pointer-events-none absolute inset-x-0 top-[30%] text-center md:top-[32%]" style={{opacity: 0}}>
          <h1 className="font-display text-hero text-white [text-shadow:0_4px_40px_rgb(0_0_0/0.55)]" style={{marginRight: '-0.24em'}}>
            {hero.title}
          </h1>
          <p className="mt-5 font-mono text-label text-ink/80 uppercase">{hero.tag}</p>
        </div>

        {/* Headline and calls to action. */}
        <div
          ref={statementRef}
          className="absolute inset-x-0 top-[17%] px-6 text-center sm:px-10 md:top-[24%] md:right-auto md:max-w-[min(46rem,52vw)] md:pl-[8vw] md:text-left"
          style={{opacity: 0, visibility: 'hidden'}}
        >
          <p className="font-mono text-label text-nova uppercase">{hero.eyebrow}</p>
          <h2 className="mt-4 font-display text-[clamp(1.45rem,3vw,2.9rem)] leading-[1.16] tracking-[0.01em] text-white [text-shadow:0_4px_30px_rgb(0_0_0/0.6)]">
            {hero.heading} <span className="text-grad">{hero.headingAccent}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-[34rem] text-[clamp(1rem,1.35vw,1.25rem)] leading-[1.55] text-ink/80 max-md:hidden md:mx-0">{hero.body}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
            <a href={hero.primary.href} onClick={go} className="rounded-[4px] bg-white px-5 py-3.5 font-mono text-label text-void uppercase transition-colors hover:bg-nova">
              {hero.primary.label} →
            </a>
            <a href={hero.secondary.href} onClick={go} className="rounded-[4px] px-5 py-3.5 font-mono text-label text-white uppercase ring-1 ring-white/30 backdrop-blur transition-colors hover:bg-white hover:text-void">
              {hero.secondary.label}
            </a>
          </div>
        </div>

        {/* The window: a browser frame that closes in around the scene. */}
        {layer(
          'frame',
          <div className="absolute inset-x-3 top-[11svh] bottom-[5svh] rounded-[18px] border border-white/15 shadow-[0_0_0_200vmax_rgba(5,7,12,0.88)] sm:inset-x-[4vw] md:top-[12svh] md:bottom-[7svh] md:rounded-[22px]">
            <div className="flex h-9 items-center gap-3 rounded-t-[18px] border-b border-white/10 bg-void/70 px-4 backdrop-blur md:rounded-t-[22px]">
              <span className="flex gap-1.5">
                <i className="size-2.5 rounded-full bg-[#ff5f57]" />
                <i className="size-2.5 rounded-full bg-[#febc2e]" />
                <i className="size-2.5 rounded-full bg-[#28c840]" />
              </span>
              <span className="mx-auto rounded-full bg-white/[0.06] px-4 py-1 font-mono text-[0.625rem] tracking-[0.08em] text-ink/70">
                <span className="text-live">●</span> evernova.tech
              </span>
              <span className="w-[42px]" />
            </div>
          </div>,
          'pointer-events-none',
        )}

        {/* The terminal: the foreground figure, typing a deploy. */}
        {layer(
          'terminal',
          <div
            className="absolute bottom-[16svh] left-1/2 w-[min(88vw,22rem)] -translate-x-1/2 overflow-hidden rounded-[10px] border border-white/15 bg-[#080b14]/90 shadow-[0_30px_80px_-20px_rgba(63,169,245,0.45)] backdrop-blur-md md:right-[7vw] md:bottom-[13svh] md:left-auto md:w-[24rem] md:translate-x-0"
            aria-hidden="true"
          >
            <div className="flex items-center gap-2 border-b border-white/10 px-3.5 py-2.5 font-mono text-[0.625rem] tracking-[0.08em] text-mute">
              <span className="flex gap-1">
                <i className="size-2 rounded-full bg-white/20" />
                <i className="size-2 rounded-full bg-white/20" />
                <i className="size-2 rounded-full bg-white/20" />
              </span>
              <span className="ml-1">~/evernova — deploy</span>
            </div>
            <div className="space-y-1.5 px-4 py-3.5 font-mono text-[0.75rem] leading-relaxed md:text-[0.8125rem]">
              {hero.terminal.map((l, i) => (
                <p key={i} className="flex gap-2 whitespace-nowrap" style={{visibility: i === 0 ? 'visible' : 'hidden'}}>
                  <span className={l.kind === 'cmd' ? 'text-violet' : l.kind === 'live' ? 'text-live' : 'text-nova'}>
                    {l.kind === 'cmd' ? '$' : l.kind === 'live' ? '●' : '✓'}
                  </span>
                  <span
                    ref={(el) => {
                      if (el) lineRefs.current[i] = el;
                    }}
                    className={l.kind === 'cmd' ? 'text-white' : l.kind === 'live' ? 'text-live' : 'text-ink/80'}
                  />
                  <span
                    ref={(el) => {
                      if (el) caretRefs.current[i] = el;
                    }}
                    className="caret -ml-1.5 h-[1em] w-[0.55em] translate-y-[0.2em] bg-nova"
                    style={{display: i === 0 ? 'inline-block' : 'none'}}
                  />
                </p>
              ))}
            </div>
          </div>,
          'pointer-events-none',
        )}

        {layer('ground', <Ground />, 'pointer-events-none')}

        {/* Code dust on the screen. */}
        <div
          ref={veilRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 50% at 30% 40%, rgba(63,169,245,0.32), transparent 70%), radial-gradient(50% 60% at 75% 60%, rgba(139,124,246,0.34), transparent 70%), radial-gradient(80% 80% at 50% 50%, rgba(12,16,30,0.88), rgba(5,7,12,0.97))',
          }}
        >
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center">
            <p className="font-mono text-label text-ink/80 uppercase">{hero.kicker}</p>
            <p className="mt-3 font-display text-[0.8125rem] tracking-[0.5em] text-white/90 uppercase" style={{marginRight: '-0.5em'}}>
              {hero.veilCta}
            </p>
            <span aria-hidden="true" className="mt-6 inline-block animate-bounce text-ink/70 motion-reduce:animate-none">
              ↓
            </span>
          </div>
        </div>
        <canvas ref={dustRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />

        {/* Telemetry HUD. */}
        <div
          ref={hudRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 font-mono text-[0.625rem] tracking-[0.14em] text-ink/75 uppercase sm:inset-6 md:text-label"
          style={{opacity: 0}}
        >
          <div className="brackets absolute inset-0 text-ink/35" />
          <div className="absolute top-16 left-3 space-y-1 md:top-20 md:left-4">
            <p ref={clockRef}>T+ 00:00:00</p>
            <p className="text-ink/50">Build clock</p>
          </div>
          <div className="absolute top-16 right-3 space-y-1 text-right md:top-20 md:right-4">
            <p>
              Deploy <span ref={deployRef} className="text-nova">0%</span>
            </p>
            <p className="text-ink/50">Pipeline</p>
          </div>
          <div className="absolute bottom-3 left-3 max-sm:hidden md:bottom-4 md:left-4">{hero.footnote}</div>
          <div className="absolute right-3 bottom-3 flex items-center gap-2 md:right-4 md:bottom-4">
            Scroll <span className="inline-block animate-bounce motion-reduce:animate-none">↓</span>
          </div>
        </div>
      </div>
    </section>
  );
}
