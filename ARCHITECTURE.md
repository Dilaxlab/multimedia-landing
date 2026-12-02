# Heritage Archive — Project Architecture

This guide explains where every page, shared UI component, API route, and data file lives so any developer can navigate the codebase immediately.

## Folder Map (`src/`)

```text
src/
├── app/                         # Next.js App Router (Pages + Built-in API)
│   ├── page.tsx                 # Home landing page (/)
│   ├── layout.tsx               # Root HTML, fonts, theme init & <PublicChrome>
│   ├── globals.css              # Design tokens & Tailwind v4 base styles
│   ├── themes/[themeSlug]/      # Theme Wing page (/themes/<slug>)
│   ├── categories/[categorySlug]/ # Category page (/categories/<slug>)
│   ├── inventions/[id]/         # 5-Format Asset Dossier (/inventions/<id>)
│   ├── media/                   # Media Library (/media)
│   ├── stories/[id]/            # Full-screen Story Reader (/stories/<id>)
│   ├── admin/[[...slug]]/       # Admin Studio CMS (/admin)
│   ├── login/ & forgot-password/# Authentication pages
│   └── api/                     # Built-in Next.js API routes (/api/*)
│
├── components/
│   ├── ui/                      # Shared Design System Primitives (use across ALL pages)
│   │   ├── Button.tsx           # Unified button & Link button (primary, secondary, accent, ghost, pill, danger)
│   │   ├── SectionHeader.tsx    # Consistent section title, subtitle & right action slot
│   │   ├── Input.tsx            # Consistent text & search input
│   │   ├── Badge.tsx            # Consistent archival mono/pill badges
│   │   ├── progress-number-badge.tsx
│   │   └── index.ts             # Barrel export: import { Button, SectionHeader, Input, Badge } from '@/components/ui'
│   │
│   ├── layout/                  # Global App Chrome
│   │   ├── Navbar.tsx           # Floating compact navbar + search modal + profile popup
│   │   ├── Footer.tsx           # Site footer
│   │   ├── PublicChrome.tsx     # Wraps public routes with Navbar + Footer
│   │   └── ThemeProvider.tsx    # Light / Dark mode state
│   │
│   ├── common/                  # Shared Domain Helpers
│   │   ├── AuthUnlockGate.tsx   # Guest preview / 403 gate card
│   │   ├── LightboxModal.tsx    # Image zoom modal
│   │   └── MuseumWayfinding.tsx # 3-step Theme -> Category -> Record indicator
│   │
│   ├── cards/                   # Reusable Card Components (AssetCard, VideoCard)
│   ├── sections/                # Page Sections (HeroSectionThree, WhatsInsideSection, ThemeFamiliesSection, TrendingInventionsSection, MuseumPlinthHero, AssetCollection, SpatialGallery, VideoGallery)
│   └── viewers/                 # Interactive Media Viewers (ModelViewer3D, VideoPlayerModal, WatermarkedMediaFrame, YouTubeVideoPlayer)
│
├── context/                     # React Contexts (AuthContext, CategoryContext)
├── data/                        # Static Seed & Taxonomy Data (taxonomy.ts, historicalAssets.ts, mediaLibrary.ts)
├── lib/                         # Pure Helpers (constants.ts, routeContext.ts, utils.ts)
├── server/                      # Local JSON Store & Auth Crypto (localArchiveStore.ts, seedArchive.ts, cryptoAuth.ts)
├── services/                    # Typed API Clients (api.ts, authService.ts, assetService.ts, taxonomyService.ts, mediaService.ts, landingService.ts)
└── types/                       # TypeScript Interfaces
```

## UI Consistency Rules
- **Buttons:** Always use `<Button>` from `@/components/ui` (`variant="primary" | "secondary" | "accent" | "ghost" | "pill" | "danger"`, `size="sm" | "md" | "lg"`). Pass `href` when navigating to a route.
- **Section Headings:** Always use `<SectionHeader>` from `@/components/ui` for consistent serif scale, spacing, and divider lines.
- **Inputs:** Always use `<Input>` from `@/components/ui` for search and form fields.
- **Live Data vs Seed Data:** Static taxonomy defaults live in `src/data/taxonomy.ts`, while live `/api/*` responses read from `db/heritage-local-store.json`.
