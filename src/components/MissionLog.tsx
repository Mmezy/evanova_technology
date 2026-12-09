import {useEffect, useRef, type MouseEvent} from 'react';
import {projects, work} from '../content';
import {clamp, pinProgress, range} from '../lib/math';
import {onFrame, scrollToHash} from '../lib/scroll';
import {Screen} from './work/Screens';

/**
 * Our work, as a reel. The section pins and the reel slides sideways with
 * the scroll; the frame nearest the focus line is sharp, the rest dim back,
 * and each screen drifts against its frame.
 *
 * (File keeps the template's name; it's the Work section now.)
 */

const SECTION_VH = 340;

const go = (e: MouseEvent<HTMLAnchorElement>) => {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  scrollToHash(hash);
};

export function MissionLog() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const cardRefs = useRef<HTMLLIElement[]>([]);
  const imgRefs = useRef<HTMLDivElement[]>([]);
  const barRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let lastP = -1;
    return onFrame(() => {
      const root = rootRef.current;
      const track = trackRef.current;
      if (!root || !track) return;
      const {p, rect, vh} = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const vw = window.innerWidth;
      const k = range(p, 0.04, 0.96);
      // offsetLeft is the untransformed layout position, so this is stable
      // while the track itself is being translated.
      const travel = Math.max(0, track.offsetLeft + track.scrollWidth - vw * 0.94);
      track.style.transform = `translate3d(${-k * travel}px, 0, 0)`;

      let nearest = 0;
      let best = Infinity;
      cardRefs.current.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const off = (r.left + r.width / 2 - vw * 0.62) / vw; // focus line right of centre
        const a = clamp(Math.abs(off) * 1.6);
        card.style.opacity = String(1 - a * 0.55);
        card.style.transform = `scale(${1 - a * 0.07})`;
        imgRefs.current[i].style.transform = `translate3d(${off * -24}px, 0, 0) scale(1.04)`;
        if (Math.abs(off) < best) {
          best = Math.abs(off);
          nearest = i;
        }
      });
      barRef.current!.style.transform = `scaleX(${k})`;
      countRef.current!.textContent = `0${nearest + 1}`;
    });
  }, []);

  return (
    <section ref={rootRef} id="log" aria-labelledby="log-title" className="relative bg-void" style={{height: `${SECTION_VH}svh`}}>
      <div className="sticky top-0 flex h-screen-s flex-col justify-center overflow-hidden pt-16 md:flex-row md:items-center md:justify-start md:pt-0">
        <div className="relative z-10 shrink-0 px-4 sm:px-6 md:flex md:w-[34vw] md:flex-col md:justify-center md:self-stretch md:bg-[linear-gradient(90deg,#05070c_88%,transparent)] md:pl-[6vw] md:pr-12">
          <p className="font-mono text-label text-nova uppercase">{work.eyebrow}</p>
          <h2 id="log-title" className="mt-4 font-display text-[clamp(1.45rem,2.6vw,2.6rem)] leading-[1.14] text-white">
            {work.heading}
          </h2>
          <p className="mt-5 max-w-[26rem] text-body text-ink/70 max-md:hidden">{work.body}</p>
          <div className="mt-8 flex items-center gap-4 font-mono text-label text-ink/60 uppercase max-md:hidden" aria-hidden="true">
            <span>
              <span ref={countRef} className="text-white">
                01
              </span>{' '}
              / 0{projects.length}
            </span>
            <span className="relative h-px w-32 bg-white/15">
              <span ref={barRef} className="absolute inset-0 origin-left bg-nova" style={{transform: 'scaleX(0)'}} />
            </span>
          </div>
        </div>

        <ol ref={trackRef} className="mt-8 flex shrink-0 gap-5 pl-4 will-change-transform sm:pl-6 md:mt-0 md:gap-7 md:pl-0">
          {projects.map((p, i) => {
            const inner = (
              <figure>
                <div className="relative aspect-[3/4] overflow-hidden rounded-[6px] bg-void-2 ring-1 ring-white/10">
                  <div
                    ref={(el) => {
                      if (el) imgRefs.current[i] = el;
                    }}
                    className="absolute inset-0 will-change-transform"
                  >
                    {p.image ? (
                      <img src={p.image} alt={`${p.title} — ${p.body}`} loading="lazy" decoding="async" className="size-full object-cover" />
                    ) : (
                      <Screen kind={p.screen} />
                    )}
                  </div>
                  <span className={`absolute left-3 rounded-[3px] bg-void/75 px-2 py-1 font-mono text-[0.625rem] tracking-[0.14em] text-white uppercase backdrop-blur ${p.image ? 'bottom-3' : 'top-3'}`}>
                    {p.tag}
                  </span>
                  <span
                    className={`absolute right-3 rounded-[3px] px-2 py-1 ${p.image ? 'bottom-3' : 'top-3'} font-mono text-[0.625rem] tracking-[0.1em] uppercase backdrop-blur ${
                      p.status === 'Live' ? 'bg-live/15 text-live' : p.status === 'Open' ? 'bg-nova/15 text-nova-soft' : 'bg-violet/20 text-[#b3a9ff]'
                    }`}
                  >
                    {p.status === 'Live' ? '● Live' : p.status}
                  </span>
                </div>
                <figcaption className="mt-4 flex gap-4">
                  <span className="font-mono text-label text-nova">0{i + 1}</span>
                  <span>
                    <span className="block font-display text-[0.9375rem] tracking-[0.08em] text-white uppercase">{p.title}</span>
                    <span className="mt-1.5 block text-[0.875rem] leading-relaxed text-ink/65">{p.body}</span>
                  </span>
                </figcaption>
              </figure>
            );
            return (
              <li
                key={p.title}
                ref={(el) => {
                  if (el) cardRefs.current[i] = el;
                }}
                className="w-[70vw] shrink-0 origin-bottom sm:w-[44vw] md:w-[clamp(16rem,24vw,23rem)]"
              >
                {p.href ? (
                  <a href={p.href} onClick={go} className="block" aria-label={`${p.title}: start a project`}>
                    {inner}
                  </a>
                ) : (
                  inner
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
