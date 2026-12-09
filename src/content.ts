/**
 * Every word on the page. Evernova sections are done; the SELENE blocks
 * below (log, trajectory, missions, reserve) are still template copy and
 * get replaced section by section.
 */

export const brand = {
  name: 'Evernova',
  wordmark: 'EVERNOVA',
  legal: 'Evernova Technologies Ltd',
  // TODO: replace with your real email before going live.
  email: 'hello@yourdomain.com',
};

// Nav points at the template sections that each of these will become.
export const nav = [
  {label: 'Work', href: '#log'},
  {label: 'Process', href: '#trajectory'},
  {label: 'Services', href: '#missions'},
  {label: 'Contact', href: '#reserve'},
];

/** The Evernova hero (Hero.tsx). */
export const novaHero = {
  title: 'EVERNOVA',
  kicker: 'Evernova Technologies',
  veilCta: 'Scroll to boot up',
  tag: 'Websites · Web apps · Business systems',
  eyebrow: 'Software studio',
  heading: 'Built to run your business,',
  headingAccent: 'not just represent it.',
  body: 'From a polished website to a complete ERP, we build software with one standard: clean, dependable, and made to last.',
  primary: {label: 'Start a project', href: '#reserve'},
  secondary: {label: 'See our work', href: '#log'},
  footnote: 'Evernova Technologies Ltd · Est. 2026',
  /** Lines the terminal types out as you scroll. `kind` sets the colour. */
  terminal: [
    {kind: 'cmd', text: 'evernova build --for your-business'},
    {kind: 'ok', text: 'design system ready'},
    {kind: 'ok', text: 'sales · stock · roles · reports'},
    {kind: 'ok', text: 'tests passing'},
    {kind: 'cmd', text: 'evernova deploy --prod'},
    {kind: 'live', text: 'live — your-business.com'},
  ] as const,
};

/** SELENE's original hero copy (Earthrise.tsx, no longer on the page). */
export const hero = {
  title: 'EARTHRISE',
  kicker: 'A concept for lunar expeditions',
  site: 'Mare Tranquillitatis · 0.67°N 23.47°E',
};

/* ------------------------------------------------------------------ */
/* Our work (MissionLog.tsx)                                           */
/* ------------------------------------------------------------------ */

export const work = {
  eyebrow: 'Our work',
  heading: 'Real projects, running for real businesses.',
  body: 'Marketing websites, a full ERP and a booking platform — different problems, one standard. Scroll through them.',
};

/**
 * Each project shows a drawn screen (`screen`) until a real screenshot is
 * added: put the image in public/work/ and set `image: '/work/your-file.webp'`.
 */
export const projects: {
  tag: string;
  title: string;
  body: string;
  status: 'Live' | 'In development' | 'Open';
  screen: 'site' | 'erp' | 'booking' | 'next';
  image?: string;
  href?: string;
}[] = [
  {tag: 'Website · Apr 2026', title: 'UgoTech Energy', body: 'A multi-page site for a solar and hybrid power installer — packages, projects and enquiry routes that bring in calls.', status: 'Live', screen: 'site', image: '/work/ugotech.webp'},
  {tag: 'Website · 2026', title: 'Evermetal Aluminium', body: 'A 20+ page site for a roofing manufacturer — products, specifications, projects and quote requests, live at evermetal.ng.', status: 'Live', screen: 'site', image: '/work/evermetal.webp'},
  {tag: 'ERP · Jun 2026', title: 'Evermetal ERP', body: 'Sales with markup pricing, stock, a four-phase refund flow, Drive backups and four role levels — used every working day.', status: 'Live', screen: 'erp'},
  {tag: 'Web app · 2026', title: 'Wellness Booking', body: 'Online booking for therapy practices, with an admin dashboard for appointments, therapists, services and clients.', status: 'In development', screen: 'booking'},
  {tag: 'Next', title: 'Your business', body: 'A website, a system, or both. Tell us what you need and we’ll scope it properly.', status: 'Open', screen: 'next', href: '#reserve'},
];

/* ------------------------------------------------------------------ */
/* Process (Trajectory.tsx) — the path is drawn in four stages          */
/* ------------------------------------------------------------------ */

export const process = {
  eyebrow: 'Process',
  heading: 'From idea to live, drawn as you scroll.',
  startLabel: 'YOUR IDEA',
  endLabel: 'LIVE',
  legs: [
    {day: 'Stage 1', title: 'Discover', body: 'A short call to understand your business, your customers and what the software actually needs to do.'},
    {day: 'Stage 2', title: 'Design', body: 'We map the pages or system flow and design the key screens. You approve the direction before code is written.'},
    {day: 'Stage 3', title: 'Build', body: 'Development in focused stages with a live preview link, so you see real progress every week.'},
    {day: 'Stage 4', title: 'Launch', body: 'We go live, hand everything over, and stay on for fixes, improvements and new features.'},
  ],
};

/* ------------------------------------------------------------------ */
/* Services (Missions.tsx)                                             */
/* ------------------------------------------------------------------ */

export const services = {
  eyebrow: 'Services',
  heading: 'Three ways we build.',
  note: 'Every project quoted after a short call.',
  items: [
    {name: 'Websites', tier: 1, kicker: 'Win customers', lines: ['Custom design, written by hand', 'Squarespace sites you can edit', 'E-commerce stores and payments', 'SEO and analytics from day one'], cta: 'Start a website'},
    {name: 'Web apps', tier: 2, kicker: 'Serve customers', lines: ['Booking platforms and portals', 'User accounts, roles and permissions', 'Admin dashboards', 'Payment gateways and integrations'], cta: 'Start a web app'},
    {name: 'Business systems', tier: 3, kicker: 'Run the business', lines: ['ERP: sales, stock, refunds, reports', 'Role-based access for every team', 'Automated backups', 'Built around how your team works'], cta: 'Start a system', featured: true},
  ],
};

/* ------------------------------------------------------------------ */
/* Contact (Reserve.tsx)                                               */
/* ------------------------------------------------------------------ */

export const contact = {
  eyebrow: 'Contact',
  heading: 'Tell us what you’re building.',
  body: 'No commitment. Send a few lines about your business and we’ll reply within one working day with questions and next steps.',
  clockLabel: 'Our time · WAT (UTC+1)',
  timeZone: 'Africa/Lagos',
  reply: 'Replies within one working day',
  projectTypes: ['Websites', 'Web apps', 'Business systems', 'Not sure yet'],
};

/* ------------------------------------------------------------------ */
/* Footer (Chrome.tsx)                                                 */
/* ------------------------------------------------------------------ */

export const footer = {
  tagline: 'Built to run your business, not just represent it.',
  status: 'Replies in 1 working day',
  /** Leave href empty to hide a social. TODO: add your real links. */
  socials: [
    {label: 'Instagram', icon: 'instagram', href: 'https://instagram.com/jessie_webdev'},
    {label: 'GitHub', icon: 'github', href: 'https://github.com/mmezy'},
    {label: 'LinkedIn', icon: 'linkedin', href: ''},
    {label: 'X', icon: 'x', href: ''},
  ] as const,
  columns: [
    {title: 'Work', links: [
      {label: 'UgoTech Energy', href: '#log'},
      {label: 'Evermetal Aluminium', href: '#log'},
      {label: 'Evermetal ERP', href: '#log'},
      {label: 'Wellness Booking', href: '#log'},
    ]},
    {title: 'Services', links: [
      {label: 'Websites', href: '#missions'},
      {label: 'Web apps', href: '#missions'},
      {label: 'Business systems', href: '#missions'},
    ]},
    {title: 'Company', links: [
      {label: 'Process', href: '#trajectory'},
      {label: 'Contact', href: '#reserve'},
      {label: 'Start a project', href: '#reserve'},
    ]},
  ],
};
