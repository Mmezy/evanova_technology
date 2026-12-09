import type {MouseEvent} from 'react';
import {services} from '../content';
import {useReveals} from '../hooks/useReveals';
import {scrollToHash} from '../lib/scroll';

const toContact = (e: MouseEvent<HTMLAnchorElement>, name: string) => {
  e.preventDefault();
  const select = document.querySelector<HTMLSelectElement>('#reserve select[name="project"]');
  if (select) select.value = name;
  scrollToHash('#reserve');
};

/**
 * Services: three ways we build. Each card carries its depth as a set of
 * orbit rings — one ring per tier, from a website to a full system.
 *
 * (File keeps the template's name; it's the Services section now.)
 */
export function Missions() {
  const ref = useReveals<HTMLElement>();
  return (
    <section ref={ref} id="missions" aria-labelledby="missions-title" className="relative bg-void px-4 py-28 sm:px-6 md:px-[6vw] md:py-40">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between" data-reveal>
        <div>
          <p className="font-mono text-label text-nova uppercase">{services.eyebrow}</p>
          <h2 id="missions-title" className="mt-4 font-display text-display text-white">
            {services.heading}
          </h2>
        </div>
        <p className="font-mono text-label text-ink/50 uppercase">{services.note}</p>
      </div>

      <ol className="mt-14 grid gap-4 md:mt-20 md:grid-cols-3 md:gap-5">
        {services.items.map((m, i) => (
          <li
            key={m.name}
            data-reveal
            style={{transitionDelay: `${i * 110}ms`}}
            className={`group relative flex flex-col overflow-hidden rounded-[8px] p-6 ring-1 transition-[transform,box-shadow] duration-500 hover:-translate-y-1.5 md:p-8 ${
              m.featured ? 'bg-void-2 ring-violet/60 hover:shadow-[0_30px_80px_-30px_rgb(139_124_246/0.5)]' : 'bg-void-2/60 ring-white/10 hover:ring-nova/40'
            }`}
          >
            {/* Orbit rings — one per tier. */}
            <svg aria-hidden="true" viewBox="0 0 200 200" className={`absolute -top-10 -right-10 size-48 transition-transform duration-[1.2s] group-hover:rotate-45 ${m.featured ? 'text-violet/40' : 'text-nova/25'}`}>
              {Array.from({length: m.tier}, (_, k) => (
                <ellipse key={k} cx="100" cy="100" rx={40 + k * 18} ry={18 + k * 8} fill="none" stroke="currentColor" transform={`rotate(${-20 + k * 14} 100 100)`} />
              ))}
              <circle cx="100" cy="100" r="9" fill="currentColor" />
            </svg>

            {m.featured && <span className="self-start rounded-[3px] bg-violet px-2 py-1 font-mono text-[0.625rem] tracking-[0.14em] text-void uppercase">Flagship</span>}
            <p className={`font-mono text-label text-ink/55 uppercase ${m.featured ? 'mt-5' : ''}`}>0{i + 1} · {m.kicker}</p>
            <h3 className="mt-3 font-display text-[1.2rem] tracking-[0.1em] text-white uppercase">{m.name}</h3>
            <ul className="mt-8 mb-10 space-y-2.5 border-t border-white/10 pt-6">
              {m.lines.map((l) => (
                <li key={l} className="flex gap-3 text-[0.9375rem] text-ink/80">
                  <span aria-hidden="true" className={`mt-2 size-1 shrink-0 rounded-full ${m.featured ? 'bg-violet' : 'bg-nova'}`} />
                  {l}
                </li>
              ))}
            </ul>
            <a
              href="#reserve"
              onClick={(e) => toContact(e, m.name)}
              className={`mt-auto rounded-[4px] px-5 py-3.5 text-center font-mono text-label uppercase transition-colors ${
                m.featured ? 'bg-violet text-void hover:bg-white' : 'text-white ring-1 ring-white/25 hover:bg-white hover:text-void'
              }`}
            >
              {m.cta} →
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
