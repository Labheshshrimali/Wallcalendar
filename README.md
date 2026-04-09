# Wall Calendar

An interactive wall calendar built with Next.js, React, TypeScript, and Tailwind CSS.

## Features
- 📅 Wall calendar aesthetic with hero image that changes per month
- 🗓 Date range selector (click start, click end)
- 📝 Notes section with localStorage persistence
- 🌙 Light / Dark theme toggle
- 🎉 Holiday markers (Indian holidays pre-loaded)
- 📱 Fully responsive — stacked on mobile, side-by-side on desktop
- 🖼 Spiral binding visual detail
- ⌨ Keyboard shortcut: ⌘+Enter to save a note

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
wall-calendar/
├── app/
│   ├── globals.css       # Tailwind directives
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Home page
├── components/
│   └── Calendar.tsx      # Main component (includes DayCell + NotesPanel)
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── tsconfig.json
```

## Tech Choices
- **Next.js App Router** — modern React server components
- **date-fns** — lightweight date manipulation
- **Tailwind CSS** — utility-first styling
- **localStorage** — client-side note persistence (no backend needed)
