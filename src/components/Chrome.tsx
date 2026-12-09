import {useEffect, useState, type MouseEvent} from 'react';
import {brand, contact, footer, nav} from '../content';
import {Horizon, Nova, Sky} from './hero/Layers';
import {scrollToHash} from '../lib/scroll';

function go(e: MouseEvent<HTMLAnchorElement>, then?: () => void) {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  then?.();
  scrollToHash(hash);
}

/** The mark: a core with one orbit. */
function Mark({className = ''}: {className?: string}) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
      <ellipse cx="12" cy="12" rx="10" ry="3.6" stroke="currentColor" strokeWidth="1.4" transform="rotate(-24 12 12)" />
      <circle cx="12" cy="12" r="3.6" fill="currentColor" />
      <circle cx="20" cy="7.2" r="1.4" fill="#7cc4fa" />
    </svg>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 text-white">
      <div className="flex items-center justify-between px-4 pt-4 sm:px-6 sm:pt-5 md:px-[3vw]">
        <a href="#top" onClick={(e) => go(e)} className="flex items-center gap-2.5" aria-label={`${brand.name} — back to top`}>
          <Mark className="size-6 text-nova" />
          <span className="font-display text-[0.9375rem] tracking-[0.36em]">{brand.wordmark}</span>
        </a>
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {nav.map((item) => (
            <a key={item.href} href={item.href} onClick={(e) => go(e)} className="font-mono text-label text-white/75 uppercase transition-colors hover:text-white">
              {item.label}
            </a>
          ))}
          <a href="#reserve" onClick={(e) => go(e)} className="rounded-[4px] bg-white px-4 py-2.5 font-mono text-label text-void uppercase transition-colors hover:bg-nova">
            Start a project
          </a>
        </nav>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="menu" className="font-mono text-label uppercase md:hidden">
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <div id="menu" inert={!open} className={`fixed inset-0 -z-10 flex flex-col justify-center gap-6 bg-void/95 px-6 backdrop-blur-xl transition-opacity md:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        {nav.map((item, i) => (
          <a key={item.href} href={item.href} onClick={(e) => go(e, () => setOpen(false))} className="flex items-baseline gap-4 font-display text-[1.75rem] tracking-[0.14em] uppercase">
            <span className="font-mono text-label text-nova">0{i + 1}</span>
            {item.label}
          </a>
        ))}
      </div>
    </header>
  );
}

/** Small line icons for the footer socials. */
function SocialIcon({name}: {name: string}) {
  const p = {fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      {name === 'instagram' && (<><rect x="3.5" y="3.5" width="17" height="17" rx="5" {...p} /><circle cx="12" cy="12" r="4" {...p} /><circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" /></>)}
      {name === 'github' && <path {...p} d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />}
      {name === 'linkedin' && (<><rect x="3.5" y="3.5" width="17" height="17" rx="2.5" {...p} /><path {...p} d="M8 10.5V16M8 7.5v.01M11.5 16v-3.2a2.2 2.2 0 0 1 4.4 0V16M11.5 10.5V16" /></>)}
      {name === 'x' && <path {...p} d="M4 4l16 16M20 4L4 20" />}
    </svg>
  );
}

/** Live clock in the studio's time zone. */
function useStudioTime() {
  const fmt = () => new Intl.DateTimeFormat('en-GB', {hour: '2-digit', minute: '2-digit', timeZone: contact.timeZone}).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = window.setInterval(() => setTime(fmt()), 15000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

/**
 * Footer: brand, live status, socials and three link columns over a
 * full-width scene of the Evernova globe resting on the horizon.
 * The scene reuses the hero's drawn SVG layers — no images or video.
 */
export function Footer() {
  const time = useStudioTime();
  const socials = footer.socials.filter((s) => s.href);
  return (
    <footer className="relative isolate overflow-hidden border-t border-white/10 bg-void text-white">
      {/* Star field behind everything */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-80">
        <Sky />
        <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-void via-void/80 to-transparent" />
      </div>

      <div className="px-4 pt-16 sm:px-6 md:px-[6vw] md:pt-20">
        <div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
          {/* Brand block */}
          <div className="max-w-sm">
            <a href="#top" onClick={(e) => go(e)} className="flex items-center gap-2.5" aria-label={`${brand.name} — back to top`}>
              <Mark className="size-6 text-nova" />
              <span className="font-display text-[0.9375rem] tracking-[0.36em]">{brand.wordmark}</span>
            </a>
            <p className="mt-4 text-body text-ink/80">{footer.tagline}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-label text-ink/80 uppercase backdrop-blur">
                <span className="beacon size-1.5 rounded-full bg-live" />
                Lagos {time} · {footer.status}
              </span>
              {socials.length > 0 && (
                <ul className="flex items-center gap-3">
                  {socials.map((s) => (
                    <li key={s.label}>
                      <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="text-ink/60 transition-colors hover:text-white">
                        <SocialIcon name={s.icon} />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Link columns */}
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-8 sm:grid-cols-3 lg:gap-x-16">
            {footer.columns.map((col) => (
              <div key={col.title}>
                <p className="font-mono text-label text-nova uppercase">{col.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <a href={l.href} onClick={(e) => go(e)} className="text-[0.9375rem] text-ink/70 transition-colors hover:text-white">
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </div>

      {/* Scene: the globe resting on the horizon (the hero's SVG layers, no images) */}
      <div aria-hidden="true" className="pointer-events-none relative mt-8 h-[clamp(300px,42vw,500px)] [container-type:size]">
        <div
          className="absolute left-1/2 aspect-square -translate-x-1/2"
          style={{
            width: 'min(70cqw, 480px)',
            // horizon sits 340/900 of the scene above the bottom (slice-scaled)
            bottom: 'calc(340 * max(100cqw / 1600, 100cqh / 900) - 0.46 * min(70cqw, 480px))',
          }}
        >
          <Nova />
        </div>
        <div className="absolute inset-0"><Horizon /></div>
      </div>
      <div className="relative border-t border-white/10 bg-void/60 px-4 py-6 backdrop-blur-md sm:px-6 md:px-[6vw]">
        <div className="flex flex-col gap-3 font-mono text-label text-regolith/60 uppercase md:flex-row md:items-center md:justify-between">
          <span className="text-white/80">{brand.legal}</span>
          <span>© {new Date().getFullYear()} · Registered in Nigeria</span>
          <a href="#top" onClick={(e) => go(e)} className="hover:text-white">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
