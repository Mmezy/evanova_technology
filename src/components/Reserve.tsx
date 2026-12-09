import {useEffect, useState, type FormEvent} from 'react';
import {brand, contact} from '../content';
import {useReveals} from '../hooks/useReveals';

type Status = 'idle' | 'invalid' | 'sent';

function useClock(timeZone: string) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const parts = new Intl.DateTimeFormat('en-GB', {timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false}).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00';
  return {h: get('hour'), m: get('minute'), s: get('second')};
}

/**
 * Contact. Our local time ticking on one side, the enquiry form on the
 * other; the form hands a drafted email to the visitor's mail app (no
 * backend needed). To collect messages on a server instead, point the form
 * at Formspree or similar and drop the mailto.
 *
 * (File keeps the template's name; it's the Contact section now.)
 */
export function Reserve() {
  const ref = useReveals<HTMLElement>();
  const t = useClock(contact.timeZone);
  const [status, setStatus] = useState<Status>('idle');

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      setStatus('invalid');
      form.reportValidity();
      return;
    }
    const data = new FormData(form);
    const subject = encodeURIComponent(`New project: ${String(data.get('project'))}`);
    const body = encodeURIComponent(
      `Name: ${String(data.get('name'))}\nEmail: ${String(data.get('email'))}\nProject: ${String(data.get('project'))}\n\n${String(data.get('message'))}`,
    );
    window.location.href = `mailto:${brand.email}?subject=${subject}&body=${body}`;
    setStatus('sent');
  };

  const field =
    'w-full rounded-[4px] bg-white/[0.04] px-4 py-3.5 text-body text-white ring-1 ring-white/15 outline-none placeholder:text-ink/40 focus:ring-nova user-invalid:ring-red-400/70';
  const units: [string, string][] = [
    ['Hrs', t.h],
    ['Min', t.m],
    ['Sec', t.s],
  ];

  return (
    <section ref={ref} id="reserve" aria-labelledby="reserve-title" className="relative overflow-hidden bg-void px-4 pb-28 sm:px-6 md:px-[6vw] md:pb-40">
      {/* A sliver of the globe rising at the bottom edge — the hero, bookended. */}
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-[62vw] left-1/2 size-[90vw] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_50%_30%,rgba(63,169,245,0.32),rgba(139,124,246,0.08)_55%,transparent_70%)]" />

      <div className="relative grid gap-12 border-t border-white/10 pt-20 md:grid-cols-2 md:gap-16 md:pt-28">
        <div data-reveal>
          <p className="font-mono text-label text-nova uppercase">{contact.eyebrow}</p>
          <h2 id="reserve-title" className="mt-4 font-display text-display text-white">
            {contact.heading}
          </h2>
          <p className="mt-5 max-w-[28rem] text-body text-ink/70">{contact.body}</p>

          <div className="mt-10">
            <p className="font-mono text-label text-ink/50 uppercase">{contact.clockLabel}</p>
            <div className="mt-3 flex gap-2 md:gap-3" role="timer" aria-label={`Our local time is ${t.h}:${t.m}`}>
              {units.map(([label, v]) => (
                <div key={label} className="brackets min-w-[4.25rem] px-3 py-3 text-center text-white/25 md:min-w-[5.5rem]">
                  <span className="block font-display text-[1.5rem] text-white tabular-nums md:text-[2.25rem]">{v}</span>
                  <span className="mt-1 block font-mono text-[0.625rem] tracking-[0.14em] text-ink/60 uppercase">{label}</span>
                </div>
              ))}
            </div>
            <p className="mt-4 flex items-center gap-2 font-mono text-label text-ink/60 uppercase">
              <span className="size-1.5 rounded-full bg-live shadow-[0_0_8px_#3ddc97]" />
              {contact.reply}
            </p>
          </div>
        </div>

        <form noValidate onSubmit={onSubmit} aria-describedby="reserve-status" className="space-y-3" data-reveal>
          <label className="block">
            <span className="mb-1.5 block font-mono text-label text-ink/60 uppercase">Name</span>
            <input name="name" required autoComplete="name" placeholder="Your name" className={field} onInput={() => setStatus('idle')} />
          </label>
          <label className="block">
            <span className="mb-1.5 block font-mono text-label text-ink/60 uppercase">Email</span>
            <input name="email" type="email" required autoComplete="email" placeholder="you@company.com" className={field} onInput={() => setStatus('idle')} />
          </label>
          <label className="block">
            <span className="mb-1.5 block font-mono text-label text-ink/60 uppercase">What do you need?</span>
            <select name="project" defaultValue={contact.projectTypes[0]} className={`${field} appearance-none`}>
              {contact.projectTypes.map((p) => (
                <option key={p} value={p} className="bg-void">
                  {p}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block font-mono text-label text-ink/60 uppercase">About the project</span>
            <textarea name="message" required rows={4} placeholder="What does your business do, and what should this help you achieve?" className={`${field} resize-y`} onInput={() => setStatus('idle')} />
          </label>
          <button type="submit" className="mt-2 w-full rounded-[4px] bg-white px-5 py-4 font-mono text-label text-void uppercase transition-colors hover:bg-nova">
            Send project details
          </button>
          <p id="reserve-status" role="status" className="min-h-[1.25rem] text-[0.8125rem] text-ink/70">
            {status === 'invalid' && 'Name, a valid email and a few lines about the project, please.'}
            {status === 'sent' && `Your mail app should be open with your message drafted. If not, email ${brand.email}.`}
          </p>
        </form>
      </div>
    </section>
  );
}
