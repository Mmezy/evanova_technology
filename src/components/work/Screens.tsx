import type {ReactNode} from 'react';

/**
 * Drawn stand-ins for project screenshots, one per kind of project. They fill
 * a 3:4 frame and are built from plain HTML so they stay sharp at any size.
 * Swap in a real screenshot by setting `image` on the project in content.ts.
 */

type Kind = 'site' | 'erp' | 'booking' | 'next';

function Bar({w, className = 'bg-white/10'}: {w: string; className?: string}) {
  return <span className={`block h-[0.45em] rounded-full ${className}`} style={{width: w}} />;
}

function Chrome({url, children}: {url: string; children: ReactNode}) {
  return (
    <div className="flex size-full flex-col bg-[#0a0e19] text-[clamp(9px,1.6vw,13px)] md:text-[clamp(9px,0.85vw,13px)]">
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
        <span className="flex gap-1">
          <i className="size-1.5 rounded-full bg-white/25" />
          <i className="size-1.5 rounded-full bg-white/25" />
          <i className="size-1.5 rounded-full bg-white/25" />
        </span>
        <span className="mx-auto rounded-full bg-white/[0.06] px-3 py-0.5 font-mono text-[0.85em] text-white/50">{url}</span>
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
    </div>
  );
}

/** A solar installer's marketing site: sun over a roofline, packages below. */
function Site() {
  return (
    <Chrome url="ugotechenergy.com">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#1b1839,#0b0b1c)]" />
      <div className="relative flex items-center justify-between px-4 pt-3">
        <span className="font-display text-[0.8em] tracking-[0.2em] text-[#f2c14e]">UGOTECH</span>
        <span className="flex gap-2">
          <Bar w="2.2em" />
          <Bar w="2.2em" />
          <Bar w="2.2em" />
        </span>
      </div>
      <div className="relative mt-[12%] flex flex-col items-center">
        <span className="size-[28%] rounded-full bg-[radial-gradient(circle,#ffd77a,#d09014_60%,transparent_72%)] shadow-[0_0_60px_10px_rgba(208,144,20,0.35)] aspect-square" />
        <svg viewBox="0 0 200 50" className="-mt-[6%] w-[90%]" aria-hidden="true">
          <path d="M0 50 L0 34 L40 14 L80 34 L80 50Z M70 50 L70 30 L120 6 L170 30 L170 50Z M150 50 L150 36 L180 22 L200 32 L200 50Z" fill="#0b0b1c" stroke="#d09014" strokeOpacity="0.5" />
          <g stroke="#d09014" strokeOpacity="0.55" strokeWidth="0.6">
            {[0, 1, 2, 3, 4].map((i) => (
              <line key={i} x1={86 + i * 14} y1={26 - i * 3} x2={98 + i * 14} y2={20 - i * 3} />
            ))}
          </g>
        </svg>
      </div>
      <div className="relative mt-3 space-y-1.5 px-4 text-center">
        <span className="block font-display text-[1.05em] leading-tight text-white">Power that doesn’t go off.</span>
        <span className="mx-auto mt-2 block w-fit rounded-full bg-[#d09014] px-3 py-1 text-[0.8em] font-semibold text-[#1b1839]">Get a quote</span>
      </div>
      <div className="absolute inset-x-4 bottom-4 grid grid-cols-3 gap-2">
        {['Basic', 'Home', 'Business'].map((t, i) => (
          <div key={t} className={`rounded-md border p-2 ${i === 1 ? 'border-[#d09014]/70 bg-[#d09014]/10' : 'border-white/10 bg-white/[0.03]'}`}>
            <span className="block text-[0.75em] text-white/80">{t}</span>
            <span className="mt-1.5 block space-y-1">
              <Bar w="80%" />
              <Bar w="55%" />
            </span>
          </div>
        ))}
      </div>
    </Chrome>
  );
}

/** An ERP dashboard: stat tiles, a weekly chart and a sales table. */
function Erp() {
  const bars = [42, 64, 51, 78, 69, 92, 58];
  return (
    <Chrome url="erp.evermetal.ng">
      <div className="flex size-full">
        <div className="w-[22%] space-y-2.5 border-r border-white/10 bg-white/[0.02] px-2.5 pt-3">
          <span className="block font-display text-[0.7em] tracking-[0.18em] text-nova">EVERMETAL</span>
          {['Sales', 'Stock', 'Refunds', 'Reports', 'Users'].map((t, i) => (
            <span key={t} className={`block rounded px-1.5 py-1 text-[0.75em] ${i === 0 ? 'bg-nova/15 text-white' : 'text-white/45'}`}>
              {t}
            </span>
          ))}
        </div>
        <div className="flex-1 space-y-3 p-3">
          <div className="grid grid-cols-3 gap-2">
            {[
              ['Sales today', '₦—'],
              ['In stock', '—'],
              ['Refunds', '—'],
            ].map(([l]) => (
              <div key={l} className="rounded-md border border-white/10 bg-white/[0.03] p-2">
                <span className="block text-[0.7em] text-white/45">{l}</span>
                <span className="mt-1.5 block">
                  <Bar w="70%" className="bg-white/25" />
                </span>
              </div>
            ))}
          </div>
          <div className="rounded-md border border-white/10 bg-white/[0.03] p-2.5">
            <span className="block text-[0.7em] text-white/45">Weekly sales</span>
            <div className="mt-2 flex h-[5.5em] items-end gap-1.5">
              {bars.map((h, i) => (
                <span key={i} className="flex-1 rounded-t-sm bg-[linear-gradient(180deg,#3fa9f5,#8b7cf6)]" style={{height: `${h}%`, opacity: 0.85}} />
              ))}
            </div>
          </div>
          <div className="space-y-2 rounded-md border border-white/10 bg-white/[0.03] p-2.5">
            {['Longspan 0.55', 'Stone-coated tile', 'Aluminium coil', 'Ridge cap'].map((t, i) => (
              <div key={t} className="flex items-center justify-between gap-2 text-[0.72em]">
                <span className="text-white/70">{t}</span>
                <span className={`rounded-full px-1.5 py-px text-[0.85em] ${i === 2 ? 'bg-violet/20 text-[#b3a9ff]' : 'bg-live/15 text-live'}`}>{i === 2 ? 'refund' : 'paid'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Chrome>
  );
}

/** A booking platform: a week grid with confirmed and pending slots. */
function Booking() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const filled: Record<string, 'ok' | 'pending'> = {'0-1': 'ok', '1-3': 'ok', '2-0': 'pending', '2-2': 'ok', '3-4': 'ok', '4-1': 'pending', '1-0': 'ok', '3-2': 'ok'};
  return (
    <Chrome url="book.yourpractice.com">
      <div className="space-y-3 p-3.5">
        <div className="flex items-center justify-between">
          <span className="font-display text-[0.85em] tracking-[0.06em] text-white">Book a session</span>
          <span className="rounded-full bg-[#3ddc97]/15 px-2 py-0.5 text-[0.7em] text-live">● open</span>
        </div>
        <div className="flex gap-1.5">
          {['Therapy', 'Massage', 'Coaching'].map((t, i) => (
            <span key={t} className={`rounded-full px-2 py-0.5 text-[0.72em] ${i === 0 ? 'bg-white text-void' : 'bg-white/[0.06] text-white/55'}`}>
              {t}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {days.map((d) => (
            <span key={d} className="text-center text-[0.7em] text-white/45">
              {d}
            </span>
          ))}
          {Array.from({length: 25}, (_, k) => {
            const key = `${k % 5}-${Math.floor(k / 5)}`;
            const f = filled[key];
            return (
              <span
                key={k}
                className={`h-[2.1em] rounded ${f === 'ok' ? 'bg-nova/70' : f === 'pending' ? 'border border-dashed border-violet/80 bg-violet/15' : 'bg-white/[0.05]'}`}
              />
            );
          })}
        </div>
        <div className="space-y-2 rounded-md border border-white/10 bg-white/[0.03] p-2.5">
          {['Confirmed', 'Pending', 'Rescheduled'].map((t, i) => (
            <div key={t} className="flex items-center gap-2 text-[0.72em] text-white/65">
              <i className={`size-2 rounded-sm ${i === 0 ? 'bg-nova/70' : i === 1 ? 'border border-dashed border-violet' : 'bg-white/25'}`} />
              {t}
              <span className="ml-auto">
                <Bar w="3em" />
              </span>
            </div>
          ))}
        </div>
        <span className="block rounded-md bg-white py-1.5 text-center text-[0.78em] font-semibold text-void">Confirm booking</span>
      </div>
    </Chrome>
  );
}

/** The open slot: an empty window waiting for the visitor's project. */
function Next() {
  return (
    <div className="relative flex size-full flex-col items-center justify-center gap-4 border border-dashed border-nova/40 bg-[radial-gradient(70%_60%_at_50%_40%,rgba(63,169,245,0.16),transparent_70%),#070a13]">
      <svg viewBox="0 0 120 120" className="w-[42%]" aria-hidden="true">
        <circle cx="60" cy="60" r="44" fill="none" stroke="#7cc4fa" strokeOpacity="0.35" strokeDasharray="3 6" />
        <ellipse cx="60" cy="60" rx="56" ry="18" fill="none" stroke="#8b7cf6" strokeOpacity="0.5" transform="rotate(-20 60 60)" />
        <path d="M60 42 V78 M42 60 H78" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="font-mono text-label text-nova uppercase">Start a project</span>
    </div>
  );
}

export function Screen({kind}: {kind: Kind}) {
  if (kind === 'site') return <Site />;
  if (kind === 'erp') return <Erp />;
  if (kind === 'booking') return <Booking />;
  return <Next />;
}
