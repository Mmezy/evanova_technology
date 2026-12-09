# Evernova Technologies — website

Built on the SELENE scroll template (Vite + React + TypeScript + Tailwind v4 + Lenis).
Sections are being converted to Evernova one at a time.

| Section | File | Status |
|---|---|---|
| Header + footer | src/components/Chrome.tsx | Evernova ✓ |
| Hero | src/components/Hero.tsx + hero/Layers.tsx | Evernova ✓ |
| Work (reel) | src/components/MissionLog.tsx + work/Screens.tsx | Evernova ✓ |
| Process (drawn path) | src/components/Trajectory.tsx | Evernova ✓ |
| Services (3 cards) | src/components/Missions.tsx | Evernova ✓ |
| Contact (form) | src/components/Reserve.tsx | Evernova ✓ |

The section files keep the template's names so nothing else breaks.

## Safe to delete (template leftovers, no longer used)
- `src/components/Earthrise.tsx` — the old moon hero
  (if you delete it, also delete the `export const hero = {...}` block at the bottom of src/content.ts)
- `public/layers/` and `public/media/` — the moon/astronaut/mission photos
- `dist/` — old build; `npm run build` makes a fresh one

## Adding real project screenshots
Put images in `public/work/` and set `image: '/work/your-file.webp'` on the project in
`src/content.ts`. Without an image, each project shows its drawn screen.

## Two ways to view it

- **Double-click `Evernova-preview.html`** — a single file with everything built in.
  Works straight from the Desktop, no server needed. (It's regenerated each time we update.)
- **Develop:** `npm run dev` then open http://localhost:3006 — this uses `index.html` + `src/`.
  `index.html` is the source entry now, so double-clicking *it* shows a blank page; that's normal.

All wording is in `src/content.ts`. Replace `hello@yourdomain.com` there with your real email.
