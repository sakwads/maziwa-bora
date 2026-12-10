# Maziwa Bora prototypes

Clickable prototypes for the five people who use Maziwa Bora. The start page links to every persona.

| Route | Persona | Product | State |
|---|---|---|---|
| `/` | Persona chooser (presentation page) | | Ready |
| `/android/grader` | Daniel Kariuki, mobile grader | Field app, Android, in a device frame | Ready: 69 screens |
| `/android/officer` | Mary Kibe, extension officer | Field app, Android, in a device frame | Ready: 11 officer screens + shared tabs |
| `/dashboard/clerk` | Grace N., collection centre clerk | Dashboard PWA | Ready: Sign in, Intake, Centre day view, Farmer record (50 screens) |
| `/dashboard/payments` | Faith W., payments officer | Dashboard PWA | Ready: invite onboarding, Pay run, Pay slips, Disbursement, Pay rules (50 screens) |
| `/dashboard/executive` | Joseph M., cooperative chair | Dashboard PWA | Ready: Sign in, Centres, Pay and margin, Milk trace (29 screens) |

## Run it

```bash
npm install
npm run build     # dist/ for the Node server, dist-artifact/ as a single static page
npm start         # http://localhost:3000 , health check at /health
```

Deploy to Railway: new project from this folder (or its repo). Build command `npm run build`, start command `npm start`. Railway sets `PORT`; `/health` returns `{"ok":true}`.

`dist-artifact/` is the same app as one `index.html` with relative assets and plain-hash routes (`#grader-route-onroute`, `#dashboard-payments-payrun-calc`). It runs on any static host and as a claude.ai artifact.

## How the Android prototype works

- **Device shell (desktop):** 410 x 914 screen, radius 36, bezel and side buttons, scaled to fit the window. Android status bar with the camera cut-out (Roboto), gesture bar that takes the colour of the bottom bar when there is one.
- **Real phone:** the frame, fake status bar and demo panel drop away and the app goes full screen with safe areas. The browser's own bar takes the persona's page colour. Add `?frame=1` to force the frame.
- **Demo panel (desktop, outside the phone):** Light / Dark / System theme, jump to any screen by module and flow, tips, reset, switch persona, back to all personas.
- **State:** hash routing per screen (`#grader-tests-gate`), a localStorage store per persona (`mb.android.grader.v1`), theme set before first paint (`mb.theme.android`).
- **Live interactions:** typing the SMS code and PINs (any PIN unlocks except `0000`), litres with the unusual-amount check (try 126), field tests you tick off (the alcohol test clears itself, the analyser pairs over Bluetooth after a moment), a strip-test countdown that runs 6x fast, choice cards, reject reasons, skip reasons with Undo, the List / Map switch, farmer search and filters, the duplicate-phone check when registering (try 0712 345 678), the visit checklist and photos, follow-up timing, the sync queue sending and raising the conflict, language switch to Kiswahili, sign out.
- **Feel:** push / pop / fade transitions, sheet and snackbar springs, haptics where the browser allows (Android Chrome), skeletons while the route loads, small success moments. All of it turns off under `prefers-reduced-motion`.

### Daniel's story (grader, Wed 9 Dec)
Sign in (first time) → Route loads → Start route → Esther Njeri, flagged → strip test → positive → reject with reason → Wanjiru Kamau at stop 8 → litres → field tests → accept with SMS receipt → no signal at Lucy Muthoni → back online → Rose Wanjiku not at the gate, skip → end of route → hand over at Njabini. Farmers, Alerts and Account tabs work throughout.

### Mary's story (extension officer, Fri 11 Dec)
Unlock with PIN → Visit list (filter, map) → Farm visit at Esther Njeri (checklist, photos, advice) → saved offline. Follow-ups (Mon 11 Jan) open from the demo panel.

## How the dashboard prototype works

- **No device shell:** the dashboard is a PWA, so it is built responsive (1440 desktop; the sidebar folds to icons below 1100 px) and tested on the tablet directly.
- **Shell:** header with search, bell and "Grace N." style name; sidebar (Operations, Payments, Insights) with the persona's own pages live and the rest answering with a short note; page header with breadcrumbs, title and page actions; floating alerts 480 wide near the top of the content (success alerts fade after 6 s, warnings and errors stay until closed); drawers, modals, the month picker; a sign-in screen with the brand panel.
- **Backgrounds:** executive screens on the cool background, everything else on the warm one.
- **Demo panel:** the Prototype button (bottom left) opens theme, jump to any screen by module and flow, tips, reset, sign out, switch persona.
- **State:** hash routing per screen (`/dashboard/clerk#dayview-deliveries`), a localStorage store per persona (`mb.dashboard.clerk.v1`), theme set before first paint (`mb.theme.dashboard`).

### Grace's story (clerk, Njabini, Tue 9 Dec)
Sign in (any 6+ character password; SMS code 482913 is the wrong one, three tries lock) → Centre day view → New delivery: find Wanjiru, litres, field tests (click the antibiotic strip row to fail it) → accept or reject with SMS preview → Deliveries: Sync now runs, Samuel Kariuki's conflict resolves in a drawer; receipt modal prints or sends the eTIMS invoice → Farmers: search, register (0712 345 678 shows the duplicate), export with progress, Wanjiru's record drawer with tabs and edit, approve Naomi's field registration from Daniel.

### Faith's story (payments, head office)
Invite → password rules → two-step (SMS or app with QR) → backup codes → Pay run calculates → draft → exceptions (each action clears its row) → approve → Disbursement: send all, Airtel Money holds, retry, reconcile, close with SMS to the 5 bounced. Pay slips: sending progress, Wanjiru's slip and SMS in English and Kiswahili, resend 17 failed. Pay rules: new version with impact and schedule, version history, simulate with the assistant (with the "can make mistakes" line) and turn it into a draft version.

### Joseph's story (chair)
Sign in with an authenticator app (or backup code, or "I can't use any of these") → All centres for November, needs attention, December so far via Change month → Ranking → Ndaragwa: why it slipped → plan farm visits for Mary Kibe → Pay and margin by centre and by buyer, what pay rules v4 change, export → Milk trace: Tank B trace and hold and notify.

## Checked
- Every screen of all five personas screenshotted in Light and Dark.
- Automated WCAG text contrast check on every screen in both themes: 0 failures (disabled controls skipped; with a sheet, drawer or modal open, only that layer is checked).
- Every persona's story clicked through end to end with no console errors.

## Changelog

Newest first. One line per change.

### 10 Dec 2026
- **Presentation page:** the intro paragraph links to the full case study on Medium (opens in a new tab) for anyone who wants to dive deeper.
- **Android colours (Mary, extension officer):** the top bar and title area stay on the page colour at all times. Before, the bar turned grey once the list scrolled, which showed on a real phone. The phone browser's own bar and the page behind the app now follow the persona's background in Light and Dark, instead of always cream. Same fix for Daniel.
- **Tables:** zebra rows, the tinted header and row dividers now show; their colours were missing from `tokens.css`. Stripes fall on even rows.
- **Charts:** grey bars (rejection by centre, Band A change, paid against earned) now show; they pointed at a colour that did not exist.
- **Dashboard prototypes added** for Grace N. (clerk, 50 screens), Faith W. (payments, 50 screens) and Joseph M. (chair, 29 screens): shell, sign-in, floating alerts, drawers, modals, month picker, demo panel. The persona chooser now links all five personas as Clickable.
- **Build output** (`dist/`, `dist-artifact/`) kept up to date in this folder, so `npm start` serves the latest prototype without a rebuild.
- **`.gitignore`** added: `node_modules/`, `dist/`, `dist-artifact/`, `.DS_Store`.
- Checked: 129 dashboard screens in Light and Dark, contrast 0 failures; the three dashboard stories click through with no console errors.

### 9 Dec 2026
- **Android prototype complete** for Daniel Kariuki (grader, 69 screens) and Mary Kibe (extension officer, 11 screens plus shared tabs), in a 410 x 914 device frame with a demo panel.
- **Persona chooser** (presentation page) at `/`, Node server with `/health` (Railway-ready), single-page artifact build.
- Checked: every Android screen in Light and Dark, contrast 0 failures (212 renders); both stories click through.

## Structure

```
build.mjs            esbuild build, icon generation, HTML shells, artifact build
server.mjs           static server with /health and per-app fallbacks
src/shared/          tokens.css (design tokens), fonts, Icon, logo, custom icons, personas
src/home/            persona chooser
src/field/           Android shell (main.jsx), components (ui.jsx), styles, story.js, screens/
src/dashboard/       App.jsx (shell, routing, demo panel), ui.jsx, overlays.jsx, dash.css, story.js, screens/ (signin, clerk, payments, exec)
src/artifact/        single-page entry for dist-artifact
```
