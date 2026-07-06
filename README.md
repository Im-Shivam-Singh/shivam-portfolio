# Shivam Singh — Portfolio

A premium, dark, glassmorphic developer portfolio with a violet → fuchsia
aesthetic and a suite of "software engineer" interactions.

Built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS 4**,
**shadcn/ui**, **Framer Motion**, and **Three.js / React Three Fiber**.

## ✨ Features

- **Glassmorphism navbar** with a signature logo, animated underlines, and a mobile hamburger menu
- **Hero** with a typewriter role rotator, status badges, and a two-column layout
- **Matrix digital rain** canvas backdrop in the hero (subtle, performant, respects reduced-motion)
- **Glitch text effect** on the hero name (RGB-split chromatic aberration)
- **Interactive terminal** — type real commands: `help`, `whoami`, `skills`, `projects`, `experience`, `social`, `contact`, `clear` (with ↑/↓ history)
- **Tech marquee** — infinite scrolling band of technologies (pause-on-hover)
- **Projects** — 3D-tilt cards with cursor spotlight, hover glow, and full case-study modals
- **Command palette (⌘K / Ctrl+K)** — jump to sections, open project case studies, open socials
- **Testimonials** — quoted endorsements with glassmorphism cards
- **About** — animated count-up stats, categorized skills, experience & education timelines, and a **GitHub-style contribution graph** widget
- **Contact** — a working form backed by a Prisma + SQLite API (messages saved to the DB)
- **Custom magnetic spotlight cursor** (desktop, reduced-motion aware)
- **Konami-code easter egg** (↑↑↓↓←→←→ B A) — confetti + CRT scanline burst
- **Premium black & white → violet/fuchsia** theme with glassy gradients and an Apple-style ambient spotlight background
- Fully **responsive** and **accessible** (keyboard nav, ARIA labels, `prefers-reduced-motion` guards)

## 🛠️ Tech stack

| Layer | Tech |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 + shadcn/ui (New York) |
| Animation | Framer Motion |
| 3D | Three.js + @react-three/fiber |
| Database | Prisma ORM (SQLite) |
| Icons | lucide-react |

## 🚀 Getting started

```bash
# install dependencies
bun install

# push the database schema
bun run db:push

# start the dev server (port 3000)
bun run dev
```

Then open the **Preview Panel** (or `http://localhost:3000` locally).

## 📁 Project structure

```
src/
├── app/
│   ├── layout.tsx          # root layout: theme, cursor, command palette, easter egg
│   ├── page.tsx            # single-page composition
│   ├── globals.css         # violet/fuchsia theme tokens + animations
│   └── api/contact/route.ts# contact form API (Prisma)
├── components/
│   ├── ui/                 # shadcn/ui primitives
│   └── portfolio/          # portfolio sections + effects
│       ├── navbar.tsx
│       ├── hero.tsx
│       ├── interactive-terminal.tsx
│       ├── matrix-rain.tsx
│       ├── glitch-text.tsx
│       ├── tech-marquee.tsx
│       ├── projects.tsx
│       ├── project-card.tsx
│       ├── project-modal.tsx
│       ├── testimonials.tsx
│       ├── about.tsx
│       ├── contribution-graph.tsx
│       ├── contact.tsx
│       ├── footer.tsx
│       ├── custom-cursor.tsx
│       ├── command-palette.tsx
│       ├── easter-egg.tsx
│       ├── section-heading.tsx
│       └── spotlight-bg.tsx
└── lib/
    ├── portfolio-data.ts   # single source of truth for all content
    ├── ui-store.ts         # Zustand store (modals, palette)
    └── db.ts               # Prisma client
```

## 📝 License

Personal portfolio. Feel free to explore and learn from the code.
