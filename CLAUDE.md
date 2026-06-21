# Imobiro.ro — Project Context

## What is this project
Imobiro.ro is a Romanian real estate portal (competitor to imobiliare.ro). All pages are currently standalone HTML files using Tailwind CSS, built in /Users/user/Downloads/.

## Notion — Source of Truth
Always read Notion at the start of every session to know what's done and what's next.
- Master tracker: https://www.notion.so/3638bfa581a181d183c9ee39edb36892
- Page checklist: https://www.notion.so/3648bfa581a1814aa894f3c89d7c2a80
- Ideas: https://www.notion.so/30f8bfa581a1807984f6f9de6fbd247c

## Division of Labor
- **User handles:** HTML structure, CSS, spacing, visual design, layout, how things look
- **Claude handles:** JavaScript, interactivity, form logic, filters, map behavior, validation, dynamic behavior

When building a new page, scaffold the HTML structure with clear placeholders/comments where JS functionality goes, and implement all the JS. Do not redesign layouts the user has already built — match and extend them.

## Workflow Per Session
1. Read Notion checklist to confirm current status
2. Read the latest relevant HTML file to match existing design patterns
3. Build only what was asked — one focused thing per session
4. Match the design system below exactly

## File Naming
Latest version of each page (highest version number or no suffix = current):
- Homepage: HOMEPAGE_v100.html
- Search page: search_page_v100.html
- Agency detail: agency_detail_v2.html
- List property: list_property_v100.html
- Account dashboard: account_dashboard_v2.html (in progress)

## Pages Status
### Done
- `/` — Homepage
- `/search` — Search (split view, map, filters, draw area, search-as-move, list/grid/map-only)
- `/list-property` — Multi-step form
- `/agencies` — Agency listing
- `/agency/[id]` — Agency detail
- `/developers` — Developer listing
- `/developer/[id]` — Developer detail
- `/complex/[id]` — Residential complex detail

### Phase 1 — Critical (build these first)
- `/property/[id]` — Property detail (photo gallery, specs, agent card, map, similar listings, mortgage calculator, price history, save/share/report)
- `/login`, `/register`, `/forgot-password`, `/reset-password` — Auth pages
- `/terms`, `/privacy`, `/gdpr` — Legal pages
- Cookie consent banner (sitewide)
- List property: photo/video upload step, floor plan upload, preview before submit, save as draft

### Phase 2 — Important
- `/account` — Dashboard + My Listings (in progress: account_dashboard_v2.html)
- `/account/saved` — Saved properties
- `/account/searches` — Saved searches + alert toggles
- `/account/messages` — Inbox
- `/account/notifications`
- `/account/settings`

### Phase 3 — SEO & Growth
- Programmatic city pages, blog, Stripe payments

---

# Design System

## Font
Inter only. No other fonts.

## Font Sizes
- Headings: 28px / 800
- Section titles: 22px / 700
- Card titles: 16px / 700
- Body: 14px / 400
- Meta: 12px / 500
- Labels: 11px / 600 uppercase

## Colors
- Primary blue: #2563EB (hover: #1d4ed8)
- Light bg: #F3F4F6 | Light surface: #ffffff | Light border: #e5e7eb
- Dark bg: #000000 | Dark surface: #111111 | Dark elevated: #1a1a1a | Dark border: #222222
- Text light: #111827 | Text muted: #6b7280 | Text dark: #e5e5e5 | Text dark-muted: #9ca3af
- Never use any other colors. No gradients.

## Dark Mode
Every component must have a dark: variant. Use Tailwind's dark: prefix. Dark mode class is on the html element.

## Layout
- Max container: max-w-7xl (1280px) with px-4 sm:px-6 lg:px-8
- Section vertical padding: py-14
- Navbar: 64px height, fixed top, bg white (dark: #000), border-bottom
- Card: bg white (dark: #111111), border 0.5-1px #e5e7eb (dark: #222), rounded-xl
- Button border-radius: rounded-lg. Pill/badge: rounded-full.

## Buttons
- Primary: bg #2563EB, text white, hover #1d4ed8, rounded-lg, font-bold
- Secondary: border 1.5px #2563EB, text #2563EB, bg transparent, rounded-lg
- Ghost/utility: border 1px #e5e7eb (dark: #374151), text #6b7280, bg transparent

## Property Cards
- Horizontal layout (image left, details right) on search page
- Image: rounded-xl, fixed aspect ratio
- Price: always #2563EB, font-extrabold
- Spec pills: bg #F3F4F6 (dark: #000), border #e5e7eb (dark: #1a1a1a), text 10px/500
- Actions row: Save (heart), Compare, Contact Agent — 30px height, 1.5px border

## Filter Pills
- Active: border #2563EB, bg rgba(37,99,235,0.1), text #2563EB
- Inactive: border #d1d5db (dark: #374151), text #6b7280 (dark: #9ca3af)

## Map Pins
- Light: white bg, #2563EB text and border, 2.5px border, rounded-full pill
- Dark: #2563EB bg, white text and border
- Hover (both): invert the above + scale(1.1)
- Shadow: 0 2px 8px rgba(0,0,0,0.18)

## Status Badges (rounded-full)
- For Sale: bg rgba(37,99,235,0.1) text #2563EB
- For Rent: bg rgba(16,185,129,0.1) text #059669
- New: bg rgba(245,158,11,0.1) text #d97706
- Price Drop: bg rgba(239,68,68,0.1) text #dc2626

## Scrollbar
Width 8px, thumb #d1d5db (dark: #333), hover thumb #2563EB.

## Icons
Material Symbols Outlined only (already loaded). Use font-size to control size. No other icon sets.

## Inputs
Height 42px, border #d1d5db (dark: #3a3a3a), bg white (dark: #1a1a1a), focus border #6b7280 (dark: #737373), border-radius 6px.

## Rules — Never Break These
- No font other than Inter
- No color not listed above
- No gradients
- No box-shadows (except map pin shadow)
- No blur effects
- No wrong border-radius
- No missing dark mode on any element
- No icon sets other than Material Symbols Outlined
