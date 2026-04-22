# PRD — CNC Teklif & Tahmin Panosu

## Original Problem Statement
High-end, professional CNC Quoting and Estimation Dashboard. Dark industrial/futuristic theme, Slate-950 base + Electric Blue (Sky-500) + Neon Orange (Orange-500) accents. Glassmorphic cards, Lucide icons, fully mobile-responsive for workshop floor use. Turkish UI.

Inputs: Length/Width/Height (mm), Material dropdown (Aluminum 6061, Steel 1050, Stainless 304, Brass MS58, Kestamid), Complexity 3-step (Simple/Moderate/Complex).
Results: Real-time Weight (kg), Material Cost, Machining Time (min), Total Quote + Generate PDF button.
Admin modal: Per-material price, Machine Hourly Rate, Base Machining Speed.

## User Choices
- PDF: jsPDF (browser-side)
- Storage: localStorage (no backend/auth)
- No quote history
- No admin password
- UI language: Turkish

## Architecture
- Frontend-only React SPA (no backend used for logic).
- Calculations in `/app/frontend/src/lib/cnc.js` (pure functions).
- Persistence: `localStorage["cnc_dashboard_settings_v1"]`.
- PDF: `jspdf` via `/app/frontend/src/lib/pdf.js` (core Helvetica + TR→ASCII sanitizer).

## Constants
- Densities g/cm³: Al 2.70 · Steel 7.85 · Stainless 8.00 · Brass 8.50 · Kestamid 1.15
- Machinability: Al 1.0 · Brass 0.8 · Steel 2.2 · Stainless 3.5 · Kestamid 0.6
- Complexity: Simple 1.0 · Moderate 1.5 · Complex 2.5
- Defaults: prices 180/60/220/450/320 ₺/kg; Hourly 650 ₺/h; Base speed 1.0

## Formulas
- Weight(kg) = L·W·H·ρ / 1,000,000
- Volume(cm³) = L·W·H / 1000
- MachiningTime(min) = Volume · Machinability · Complexity · (1/BaseSpeed)
- MaterialCost = Weight · PricePerKg
- Total = MaterialCost + (Time/60 · HourlyRate)

## Implemented (2026-02)
- Industrial dark UI with glass-cards, neon accents, CSS grid background, Exo 2 + IBM Plex Sans + JetBrains Mono fonts.
- Input panel: 3 dimension fields, material Select (grouped by category), complexity segmented control.
- **Expanded material catalog — 18 items across 4 categories**:
  - Metaller (9): Alüminyum 6061 / 7075, İmalat Çeliği 1050, Paslanmaz 304 / 316, Pirinç MS58, Bakır (Saf), Titanyum Grade 5, Pik Döküm
  - Plastikler / Mühendislik (5): Kestamid, Delrin (POM), Teflon (PTFE), Fiber (Pertinaks), Pleksi (Akrilik)
  - Ahşap (2): MDF, Sert Ağaç (Meşe/Ceviz)
  - Cam ve Şeffaf (2): Polikarbonat (Lexan), Temperli Cam
- Customer & Project name fields (optional) rendered in PDF + WhatsApp.
- Live results bento grid (Weight / Material Cost / Time / Volume) + glowing Sale-price card + breakdown "Maliyet → Satış".
- Admin Settings dialog: category-grouped material prices + hourly rate + base speed + **kâr marjı %** + **hurda payı %** + save/reset.
- Profit & scrap in formula: materialCost += scrap%, salePrice = totalCost × (1 + margin%).
- jsPDF quote generator with customer block, specs, cost→sale breakdown and large Sale Price box.
- WhatsApp share (wa.me link) with ASCII Turkish summary.
- Mobile-responsive. Sonner toasts.
- Tests: iteration_1 30/30, iteration_2 30/30, iteration_3 10/10 — all 100%.

## Backlog
- P1: Embed Unicode TTF in PDF for native Turkish diacritics (currently ASCII-fold).
- P2: Persist customer/project across reload.
- P2: Quote history (MongoDB backend) with list/edit/search.
- P2: Multi-part quoting (cart of parts in one PDF).
- P2: Tolerance/surface-finish multipliers, setup & programming time.
- P2: Currency switcher (₺/$/€) with admin-editable FX.
- P3: CSV export, shareable link, printable estimate.
