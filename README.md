# Maziwa Bora prototypes

Clickable prototypes for the five people who use Maziwa Bora. The start page links to every persona.

| Route | Persona | Product | State |
|---|---|---|---|
| `/` | Persona chooser (presentation page) | | Ready |
| `/android/grader` | Daniel Kariuki, mobile grader | Field app, Android, in a device frame | Ready: all 69 Figma screens |
| `/android/officer` | Mary Kibe, extension officer | Field app, Android, in a device frame | Ready: 11 officer screens + shared tabs |
| `/dashboard/clerk` | Grace N., collection centre clerk | Dashboard PWA | Ready: Sign in, Intake, Centre day view, Farmer record (50 frames) |
| `/dashboard/payments` | Faith W., payments officer | Dashboard PWA | Ready: invite onboarding, Pay run, Pay slips, Disbursement, Pay rules (50 frames) |
| `/dashboard/executive` | Joseph M., cooperative chair | Dashboard PWA | Ready: Sign in, Centres, Pay and margin, Milk trace (29 frames) |

Source of truth: Figma `05 Field app` (8hR0id55E6ZToCq75wvYOD) and `04 Dashboard` (UyJMpUgijzgLs5ibD9vtHf), tokens from `01 Tokens`, icons from `02 Assets`.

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
- **Real phone:** the frame, fake status bar and demo panel drop away and the app goes full screen with safe areas. Add `?frame=1` to force the frame.
- **Demo panel (desktop, outside the phone):** Light / Dark / System theme, jump to any Figma screen by module and flow (names match the Figma frames), tips, reset, switch persona, back to all personas.
- **State:** hash routing per screen (`#grader-tests-gate`), a localStorage store per persona (`mb.android.grader.v1`), theme set before first paint (`mb.theme.android`).
- **Live interactions:** typing the SMS code and PINs (any PIN unlocks except `0000`), litres with the unusual-amount check (try 126), field tests you tick off (the alcohol test clears itself, the analyser pairs over Bluetooth after a moment), a strip-test countdown that runs 6x fast, choice cards, reject reasons, skip reasons with Undo, the List / Map switch, farmer search and filters, the duplicate-phone check when registering (try 0712 345 678), the visit checklist and photos, follow-up timing, the sync queue sending and raising the conflict, language switch to Kiswahili, sign out.
- **Feel:** push / pop / fade transitions, sheet and snackbar springs, haptics where the browser allows (Android Chrome), skeletons while the route loads, small success moments. All of it turns off under `prefers-reduced-motion`.

### Grader story (Daniel, Wed 9 Dec)
Sign in (first time) → Route loads → Start route → Esther Njeri, flagged → strip test → positive → reject with reason → Wanjiru Kamau at stop 8 → litres → field tests → accept with SMS receipt → no signal at Lucy Muthoni → back online → Rose Wanjiku not at the gate, skip → end of route → hand over at Njabini. Farmers, Alerts and Account tabs work throughout.

### Officer story (Mary, Fri 11 Dec)
Unlock with PIN → Visit list (filter, map) → Farm visit at Esther Njeri (checklist, photos, advice) → saved offline. Follow-ups (Mon 11 Jan) open from the demo panel.

## How the dashboard prototype works

- **No device shell:** the dashboard is a PWA, so it is built responsive (1440 desktop as drawn; the sidebar folds to icons below 1100 px) and tested on the tablet directly.
- **Shell from Figma:** header with search, bell and "Grace N." style name; sidebar (Operations, Payments, Insights) with the persona's own pages live and the rest answering with a short note; Info Bar with breadcrumbs, title and page actions; floating alerts 480 wide near the top of the content (success alerts fade after 6 s, warnings and errors stay until closed); drawers, modals, the month picker; Auth Shell with the brand panel for sign-in.
- **Backgrounds:** executive screens on background/cool, everything else on background/warm.
- **Demo panel:** the Prototype button (bottom left) opens theme, jump to any Figma frame by page and flow, tips, reset, sign out, switch persona.
- **State:** hash routing per screen (`/dashboard/clerk#dayview-deliveries`), a localStorage store per persona (`mb.dashboard.clerk.v1`), theme set before first paint (`mb.theme.dashboard`).

### Grace's story (clerk, Njabini, Tue 9 Dec)
Sign in (any 6+ character password; SMS code 482913 is the wrong one, three tries lock) → Centre day view → New delivery: find Wanjiru, litres, field tests (click the antibiotic strip row to fail it) → accept or reject with SMS preview → Deliveries: Sync now runs, Samuel Kariuki's conflict resolves in a drawer; receipt modal prints or sends the eTIMS invoice → Farmers: search, register (0712 345 678 shows the duplicate), export with progress, Wanjiru's record drawer with tabs and edit, approve Naomi's field registration from Daniel.

### Faith's story (payments, head office)
Invite → password rules → two-step (SMS or app with QR) → backup codes → Pay run calculates → draft → exceptions (each action clears its row) → approve → Disbursement: send all, Airtel Money holds, retry, reconcile, close with SMS to the 5 bounced. Pay slips: sending progress, Wanjiru's slip and SMS in English and Kiswahili, resend 17 failed. Pay rules: new version with impact and schedule, version history, simulate with the assistant (with the "can make mistakes" line) and turn it into a draft version.

### Joseph's story (chair)
Sign in with an authenticator app (or backup code, or "I can't use any of these") → All centres for November, needs attention, December so far via Change month → Ranking → Ndaragwa: why it slipped → plan farm visits for Mary Kibe → Pay and margin by centre and by buyer, what pay rules v4 change, export → Milk trace: Tank B trace and hold and notify.

## Checked
- Dashboard: every jump-list frame for all three personas screenshotted in Light and Dark (129 frames each theme); automated WCAG text contrast check on each: 0 failures in both themes (disabled buttons skipped; with a drawer or modal open only the overlay is checked). All three stories clicked through end to end with no console errors.
- Every screen in both personas, Light and Dark, screenshotted.
- Automated WCAG text contrast check on every screen in both themes: 0 failures (disabled buttons and content under a sheet's scrim skipped, as in the Figma sweep).
- Both stories clicked through end to end with no console errors.

## Not from Figma: please confirm
These lines were needed to make the prototype complete and are not in the designs.

**Officer versions of shared screens** (the shared modules were drawn for Daniel only):
- Sign in for Mary: "Welcome back, Mary", "Njabini · farm visits. Enter your 4-digit PIN.", "You’re set, Mary", "Your visits for Fri 11 Dec are saved on this phone…", "Your old PIN no longer works. Your visits and saved notes stay on this phone." Mary has no phone number in the designs, so the code screen says "by SMS to your phone".
- Account: "Extension officer · Njabini" and, in Kiswahili, "Afisa wa ugani · Njabini"; nav label "Ziara" for Visits. Kiswahili needs the native-speaker check like the rest.
- Mary's Sync row shows a snackbar instead of the sync queue (the queue holds Daniel's deliveries).

**Microcopy for live input** (the designed values still show the Figma copy):
- Litres helper for other amounts: "Close to her usual 63 L." / "Less than her usual 63 L."; error between 1.5x and 1.8x: "Much more than her usual 63 L. Check the can and the reading."; "Use numbers, with up to one decimal place."
- Farmers: "New" filter caption "1 of 18 farmers · joined this season"; search with no match "No farmer found".
- Plan another visit: 1 month = Thu 11 Feb, 6 weeks = Mon 22 Feb.
- Snackbars for actions that lead to screens not drawn yet, e.g. "Today’s deliveries list isn’t drawn yet", "Opens directions in Google Maps", "Joseph Mwangi added as an extra stop after stop 8", "Saved: 37.5 L for Lucy Muthoni".

**Story joins** (time jumps between designed moments): Accepted at stop 8 → "Next stop: John Kamande" opens the 08:09 offline list; Skipped stop 14 → Record delivery opens the 09:28 summary. The negative strip result is not drawn, so it shows a snackbar.

**Shell choices:** the device follows the prototype convention (410 x 914) rather than the Figma Galaxy A15 (384 x 832); content is fluid so nothing is cropped. The map basemap is drawn, not tiles.

## Dashboard: Figma issues to fix, and what the prototype adds

**Figma bugs (the prototype shows the intended text):**
- Repeated section headings: Register farmer drawer shows "Farmer" for Payout and Tax; Export farmer list shows "Farmers" for Format and Personal data; the receipt modal shows "Print" for Send by SMS; New version (Pay rules) shows "Version 4" for Base price, Quality bonuses and Hygiene bands; Simulate result shows "What I changed" a second time where "What it means for a farmer" belongs.
- Version history lists Version 4 while the summary says "Next: None scheduled". The prototype lists Version 4 only after it is scheduled.
- Hold and notify: "Cost of the lost milk" has no amount; shown as the account line only.

**Not in Figma, please confirm:**
- Drawer titles not drawn: "Version history" (sub "Pay rules · all centres"), "Simulate a change" (sub "Pay rules assistant · November deliveries"), "New version" (sub "Pay rules · version 4 · all centres").
- After-action states not drawn: Tank B "On hold" risk badge, "Told to dispose · held" and "Locked at the centre" in the trace graph, "Held" status on the failed test; "By 19 Dec" in Last visit after visits are planned; "Visits planned" / "Held" / "Closed" button labels once done.
- Approve pay run stays disabled until every exception is cleared ("Clear every exception first"); exception and bounced-payout buttons clear the row or show a note instead of opening a farmer record.
- Disbursement plays one story: Send all → sending → Airtel Money held → retry → recovered → reconcile → close.
- Month picker: Oct to Dec open, earlier months disabled (no data drawn).
- Short notes (toasts) for things not drawn: search, notifications, help, settings, other pages, row menus, "Open full record", PDFs.
- Kiswahili link on sign-in answers with a note; no Kiswahili dashboard was drawn.

## Changelog

Newest first. One line per change.

### 10 Dec 2026
- **Presentation page:** the intro paragraph links to the full case study on Medium (opens in a new tab) for anyone who wants to dive deeper.
- **Android colours (Mary, extension officer):** the top bar and title area stay on the page colour at all times, as in Figma (Top Bar slot = background/cool for Mary, background/default for Daniel). Before, the bar turned grey (surface/high) once the list scrolled, which shows on a real phone. The phone browser's own bar (theme-color) and the page behind the app now follow the persona's background in Light and Dark, instead of always cream.
- **Tables:** zebra rows and the tinted header now show. The table tokens (`table/row`, `table/header-bg`, `table/divider`) were missing from `tokens.css`, so stripes, header band and row dividers rendered transparent; added with the Figma values for Light and Dark. Stripes fall on even rows (2, 4, 6…), as in Figma (`Stripe=Yes` from the second row).
- **Charts:** grey bars (rejection by centre, Band A change, paid against earned) use `border/strong` as in Figma; they referenced a token that does not exist and did not show.
- **Dashboard prototypes added** for Grace N. (clerk, 50 frames), Faith W. (payments, 50 frames) and Joseph M. (chair, 29 frames) from Figma `04 Dashboard`: shell, Auth Shell, floating alerts, drawers, modals, month picker, demo panel with every Figma frame. Persona chooser now links all five personas as Clickable.
- **Build output** (`dist/`, `dist-artifact/`) refreshed in this folder, so `npm start` serves the dashboards without a rebuild.
- Checked: 129 dashboard frames in Light and Dark, WCAG text contrast 0 failures; the three stories click through with no console errors.

### 9 Dec 2026
- **Android prototype complete** for Daniel Kariuki (grader, all 69 screens) and Mary Kibe (extension officer, 11 screens plus shared tabs) from Figma `05 Field app`, in a 410 x 914 device frame with a demo panel.
- **Persona chooser** (presentation page) at `/`, Node server with `/health` (Railway-ready), single-page artifact build.
- Checked: every Android screen in Light and Dark, contrast 0 failures (212 renders); both stories click through.

## Structure

```
build.mjs            esbuild build, icon generation, HTML shells, artifact build
server.mjs           static server with /health and per-app fallbacks
src/shared/          tokens.css (from Figma), fonts, Icon, logo, custom icons, personas
src/home/            persona chooser
src/field/           Android shell (main.jsx), components (ui.jsx), styles, story.js, screens/
src/dashboard/       App.jsx (shell, routing, demo panel), ui.jsx, overlays.jsx, dash.css, story.js, screens/ (signin, clerk, payments, exec)
src/artifact/        single-page entry for dist-artifact
```
