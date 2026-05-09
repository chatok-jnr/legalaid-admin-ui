# LegalAid Admin Dashboard

A clean, minimal, professional admin dashboard for the LegalAid legal-tech platform.

## Tech Stack

- **React 18** + **Vite**
- **Tailwind CSS** (custom dark theme design system)
- **React Router v6**
- **Zustand** (global state)
- **Recharts** (charts)
- **Lucide React** (icons)

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Pages

| Route | Page |
|-------|------|
| `/` | Dashboard (stats, charts, activity) |
| `/lawyers` | Manage Lawyers (approve/reject applications) |
| `/services` | Public Services (moderate platform services) |
| `/contracts` | Contracts (track & manage contracts) |
| `/payments` | Payments (verify and manage payments) |
| `/disputes` | Disputes (resolve active disputes) |
| `/reports` | Reports (charts & analytics summaries) |
| `/analytics` | Analytics (deep-dive metrics) |
| `/settings` | Settings (platform configuration) |

## Project Structure

```
src/
├── components/
│   ├── layout/     # Sidebar, Navbar
│   └── ui/         # Shared UI components
├── constants/      # Navigation config
├── data/           # Mock data
├── layouts/        # AdminLayout wrapper
├── pages/          # All route pages
├── store/          # Zustand store
└── utils/          # Helpers & formatters
```

## Design System

All colors and styles are centralized in `tailwind.config.js`:
- `bg-bg-*` — background layers
- `text-text-*` — typography scale
- `text-primary` — brand accent (#6366F1)
- `text-status-*` — semantic status colors
- `.card`, `.btn-*`, `.badge-*`, `.input`, `.table-base` — utility classes
