# AITEK Field App: design sample

A clickable sample of the Field App in the AITEK website's design system. **Mock data only.** It calls no Apps Script, Sheets, Gemini or Manager.io, saves nothing, and accepts any 4 digits as a PIN. Nothing here changes the real app.

Open `index.html` through any static server, for example from the `Aitek daily app` folder:

```
node repo/dev/static-server.js repo-design-sample/design-sample 8770
```

Then go to http://127.0.0.1:8770. Links straight to a screen: `#/today?u=moideen&l=ml`, `#/petty?u=ariful&l=bn`, `#/car?u=mubeen&l=en`, `#/admin?u=admin&l=en`. On a wide screen a guide on the left lists every screen.

## Screens

| # | Screen | Who | What to try |
|---|--------|-----|-------------|
| 1 | Login | everyone | Tap a name, then 4 digits. The language switches to the person's own. |
| 2 | Today | tech, engineer, admin | Start and Finish, big ticks (a done task locks, Undo asks first), Voice (2-minute counter), Photo, Service report. |
| 3 | Tasks | tech, engineer | Tomorrow's job with work list, materials, tools; an empty state with a drawing. |
| 4 | Petty | tech, engineer | Balance card (Moideen holds AITEK cash, Ariful is owed). Materials shows own unpaid bills with "Claim this bill". Other categories show a short entry form. |
| 5 | Goods | tech, engineer, admin | Receive: "Scan label" gives brand, model, P/N, S/N, MAC, EAN with confidence; EAN at 62% shows "Check". Delivery note: serial picker. Return: steppers and a reason. |
| 6 | Car | engineer (Mubeen) | Fuel entry with odometer check (empty or lower than last time shows an error), receipt photo, recent fills. |
| 7 | Admin | office | Bills to verify, crew ready for site (Ready, Check, Not ready), project requests, jobs tomorrow. Two columns on a desktop. |

Tab bar per role: technician Today, Tasks, Petty, Goods; engineer adds Car; office gets Admin, Today, Goods.

## Design system used

Copied from the website project (`C:\Users\User\Claude_Code\aitek-website`), not re-invented:

- **Colours** (`css/app.css` `:root`): navy `#12305A`, deep blue `#1B4A86`, sky `#00A2F4` (logo), steel `#4E7EBA` (logo), silver `#A7A8AE` (logo), page `#EEF0F3`, cards `#FFFFFF`, soft silver panel `#DDE1E7`, text graphite `#1B1E24`. Silver gradient `#E6E9ED → #9AA1AB → #C8CDD4` on project-ID badges and dividers only. No black or near-black fills. Sky buttons carry navy text (4.7:1); white never sits on sky.
- **Status colours** (from the website plus two field additions): success `#1F6B3A`, warning `#8A4B00`, error `#A3271F`, each on its own pale tint. Every status shows a shape and a word, never colour alone.
- **Type**: Abril Fatface for screen titles (the website's display face), IBM Plex Sans for everything else, both copied from the website's `@fontsource` files (OFL). Noto Sans Malayalam and Noto Sans Bengali load from Google Fonts and take over the whole screen in ML or BN; titles then use Noto at weight 700.
- **Logo**: `aitek-logo-lockup-on-blue.png` (no white plate) in the navy top bar.
- **Drawings**: Hairline isometric line drawings exported by the website's Hairline kit (`design/hairline` → `public/assets/drawings`), in the logo colours: install (Today), cabling (Tasks), docchain (Petty), procura (Goods), vehicle (Car), attendance (Admin), support (empty state). No photos, no AI images.
- **Signature details**: the rotating ring badge and a small dotted sphere (canvas, 420 points, no three.js) on the login screen only. The sphere pauses off-screen and when the tab is hidden; both stop under reduced motion.
- **Capitals**: first letter capitalised everywhere; no lowercase transforms, no letter-spaced labels.

## Field rules

- Works at 360 px; one column, controls 48 px minimum, main actions and ticks 56 px.
- Language switch EN / ML / BN on every screen, including login.
- Focus ring: 3 px navy on light, white on navy, shown at once.
- `prefers-reduced-motion`: ring, sphere, record pulse and sheet slide all stop.
- No smooth scroll, no parallax. JavaScript total about 53 KB (app 32 KB, labels 17 KB, mock data 5 KB), no libraries.

## Changes from the brief, and why

- **Emoji became line icons.** The brief writes 🎤, 📷 and 🟢🟡🔴. Hallmark's floor bans emoji as icons, and emoji render differently on every phone. Each is a drawn icon with a word beside it; the traffic lights are a tick circle, a triangle and a stop sign with "Ready", "Check", "Not ready".
- **Ring badge uses slashes**: "We Design / We Install / We Support", as on the website (round 1 decision), not middle dots.
- **Hairline drawings were reused, not drawn new.** The website's set already covers every screen and is in the right colours. New ones can be drawn with hairline-create if a screen needs its own.

## Skills used

1. **Hallmark** (app-screen scope, locked system from the website). Stamp, critique, waivers and decisions are the first lines of `css/app.css`.
2. **Hairline**: drawings from the website's Hairline kit (see above).
3. **21st Magic**: not used. The MCP is not connected in this session.
4. **Astryx**: not used. Not installed, and it was optional.
5. **Unslop**: manual pass on the English labels. Its scanner scripts need Python, which is broken on this PC (the ZKBioTime Python install fails to start), so the pass followed the skill's rules by hand. Five labels were shortened or made plainer.

Nothing was installed.

## Hallmark lint results

Static tier, `sloplint.mjs index.html css/app.css --scope app --genre modern-minimal`:

- First run: 9 FAIL, 12 REFLEX, 5 WARN (spacing values off the token scale, one dash in the title, two sticky elements, no `text-wrap: balance`, low-contrast receipt icon).
- Final: **0 FAIL, 0 WARN**, 1 waived (37: the Noto script faces count as extra families; a screen only ever shows two), 1 answered (F4: navy is a second filled button for Finish and Approve so they never look like Start), 1 dismissed (40: an empty tick box draws its check in the card colour on purpose).

Render tier: Hallmark's own render step needs `puppeteer-core`, which is not on this PC, so it did not run. Instead `screens/capture.mjs` drives Chrome with the `playwright-core` already installed for the website project, at 360 px and 1280 px, on 12 screens:

- Horizontal overflow: none.
- Text contrast below AA: none.
- Tap targets under 44 px: none, apart from the 28 px serial checkboxes, which sit inside 56 px full-width rows that are the tap target.
- Keyboard focus: a 3 px outline on every control tested.
- Reduced motion: the ring badge animation is `none`.
- Console errors: none.

Raw results: `screens/render-audit.json`.

## Screenshots

`screens/`: each screen at 360 px (phone, 2×) and 1280 px (desktop, 1×). English throughout, plus `10-today-ml` (Malayalam), `11-petty-bn` (Bengali) and `12-login-pin-ml`.

## Still to check

- The Malayalam and Bengali text is mock. Labels that already exist in the app's `i18n.js` were copied from there; the rest (task names, helper lines) need a native speaker.
- Google Fonts is the only outside request (for the Noto faces). The real app could serve these files itself.
