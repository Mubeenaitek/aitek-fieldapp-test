// AITEK InstallPro icons: one set, "S3·A colourful flat".
// Every icon is a flat full-colour SVG <symbol> (48 x 48), drawn by hand, shown on a light tile
// (theme.css .ic: #F5F6F8, 1 px #DDE1E7, rounded). One sprite is put into the page once.
//
// The screens still write their emoji (▶️ Start, 📷 Photo ...). faIconize() swaps a known
// emoji at the START of a button / chip / tab for its tile, so no id, class or data-* changes
// and no screen code had to be rewritten. Unknown emoji stay as they are.
// Badges (D2): faBadgeSet(key, '!' | number | 'ok' | 0) paints a round badge on the tab
// [data-tab=key] and on any element with data-bdg="key".

const FA_C = { navy: '#12305A', deep: '#1B4A86', sky: '#00A2F4', steel: '#4E7EBA', silver: '#A7A8AE', light: '#CDEBFB',
  white: '#FFFFFF', paper: '#F3F5F8', green: '#2BB673', dgreen: '#178A52', orange: '#F5A524', dorange: '#D9480F', red: '#E5484D',
  yellow: '#FFD23F', skin: '#F2C29B', wood: '#C98A4B', dwood: '#A06A33' };

const FA_ICONS = (() => {
  const c = FA_C;
  const wheel = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="5" fill="' + c.navy + '"/><circle cx="' + x + '" cy="' + y + '" r="2" fill="' + c.silver + '"/>';
  const person = (x, col, s) => { s = s || 1; return '<circle cx="' + x + '" cy="' + (17 * s + (1 - s) * 22) + '" r="' + 6 * s + '" fill="' + c.skin + '"/><path d="M' + (x - 10 * s) + ' 40a' + 10 * s + ' ' + 10 * s + ' 0 0 1 ' + 20 * s + ' 0z" fill="' + col + '"/>'; };
  const box = (x, y, w, h) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="' + c.orange + '"/><rect x="' + (x + w / 2 - 3) + '" y="' + y + '" width="6" height="' + h * 0.45 + '" fill="' + c.yellow + '"/>';
  // 3D carton (isometric): top, left and right faces. Used for Receive / Return / Faulty.
  const box3 = (tx, ty, k) => '<g transform="translate(' + tx + ' ' + ty + ') scale(' + k + ')"><path d="M24 8l17 9-17 9-17-9z" fill="#F6D29B"/><path d="M7 17l17 9v18L7 35z" fill="#E2A55E"/><path d="M41 17L24 26v18l17-9z" fill="#C98A4B"/><path d="M16 12.5l17 9v6l-5 2.800v-6.100L11 15.500z" fill="' + c.yellow + '" opacity=".9"/></g>';
  const wheel6 = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="6" fill="' + c.navy + '"/><circle cx="' + x + '" cy="' + y + '" r="2.500" fill="' + c.silver + '"/>';
  const lights = (xf, xr, y) => '<rect x="' + xf + '" y="' + y + '" width="3" height="3.500" rx="1" fill="' + c.yellow + '"/><rect x="' + xr + '" y="' + y + '" width="2.500" height="3.500" rx="1" fill="' + c.red + '"/>';
  const glass = '#8FD3F4';
  return {
    // ---- Today ----
    start: '<circle cx="24" cy="24" r="19" fill="' + c.green + '"/><path d="M19 14.5v19l15-9.5z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>',
    finish: '<circle cx="24" cy="24" r="19" fill="' + c.deep + '"/><rect x="16" y="16" width="16" height="16" rx="3" fill="#fff"/>',
    pause: '<circle cx="24" cy="24" r="19" fill="' + c.orange + '"/><rect x="17" y="15" width="5" height="18" rx="2" fill="#fff"/><rect x="26" y="15" width="5" height="18" rx="2" fill="#fff"/>',
    brk: '<ellipse cx="22" cy="41" rx="15" ry="3" fill="' + c.silver + '"/><path d="M9 19h26v10a11 11 0 0 1-11 11h-4A11 11 0 0 1 9 29z" fill="' + c.steel + '"/><path d="M35 22h3a5 5 0 0 1 0 10h-3" fill="none" stroke="' + c.steel + '" stroke-width="3.5"/><rect x="11" y="19" width="22" height="4" fill="' + c.wood + '"/><path d="M16 7c-2 3 2 5 0 8M23 6c-2 3 2 5 0 8M30 7c-2 3 2 5 0 8" fill="none" stroke="' + c.silver + '" stroke-width="2.2" stroke-linecap="round"/>',
    photo: '<rect x="16" y="9" width="13" height="7" rx="2" fill="' + c.navy + '"/><rect x="5" y="14" width="38" height="26" rx="6" fill="' + c.deep + '"/><circle cx="24" cy="27" r="10" fill="#fff"/><circle cx="24" cy="27" r="7" fill="' + c.sky + '"/><circle cx="24" cy="27" r="3" fill="' + c.navy + '"/><circle cx="21.5" cy="24.5" r="1.6" fill="#fff"/><rect x="34" y="18" width="5" height="3" rx="1" fill="' + c.yellow + '"/>',
    voice: '<rect x="17" y="5" width="14" height="24" rx="7" fill="' + c.sky + '"/><path d="M19 12h4M19 17h4M19 22h4" stroke="' + c.light + '" stroke-width="2" stroke-linecap="round"/><path d="M12 22a12 12 0 0 0 24 0" fill="none" stroke="' + c.navy + '" stroke-width="3.5" stroke-linecap="round"/><path d="M24 34v7M17 42h14" stroke="' + c.navy + '" stroke-width="3.5" stroke-linecap="round"/>',
    report: '<path d="M11 5h19l9 9v29H11z" fill="#fff" stroke="' + c.steel + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M30 5v9h9" fill="' + c.light + '" stroke="' + c.steel + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 19h12M16 25h17M16 31h9" stroke="' + c.silver + '" stroke-width="2.5" stroke-linecap="round"/><circle cx="33" cy="36" r="8" fill="' + c.green + '"/><path d="M29 36l3 3 5-6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    change: '<path d="M24 6L43 40H5z" fill="' + c.orange + '" stroke="' + c.orange + '" stroke-width="4" stroke-linejoin="round"/><rect x="21.5" y="16" width="5" height="13" rx="2.5" fill="' + c.navy + '"/><circle cx="24" cy="34.5" r="3" fill="' + c.navy + '"/>',
    note: '<rect x="8" y="6" width="26" height="34" rx="3" fill="#fff" stroke="' + c.steel + '" stroke-width="2.5"/><path d="M13 14h16M13 20h16M13 26h9" stroke="' + c.silver + '" stroke-width="2.5" stroke-linecap="round"/><path d="M38 17l5 5-15 15-7 2 2-7z" fill="' + c.orange + '"/><path d="M38 17l5 5-3 3-5-5z" fill="' + c.red + '"/><path d="M21 39l2-7 5 5z" fill="' + c.skin + '"/>',
    absent: '<circle cx="24" cy="24" r="17" fill="#fff" stroke="' + c.red + '" stroke-width="5"/><path d="M12 12l24 24" stroke="' + c.red + '" stroke-width="5" stroke-linecap="round"/>',
    workers: person(24, c.deep, 1) + '<path d="M15 16a9 9 0 0 1 18 0z" fill="' + c.yellow + '"/><rect x="13" y="15" width="22" height="3" rx="1.5" fill="' + c.orange + '"/><path d="M20 30l4 10 4-10" fill="' + c.orange + '"/>',
    add: '<circle cx="24" cy="24" r="19" fill="' + c.sky + '"/><path d="M24 14v20M14 24h20" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
    leave: '<rect x="6" y="9" width="36" height="32" rx="5" fill="#fff" stroke="' + c.steel + '" stroke-width="2.5"/><path d="M6 14a5 5 0 0 1 5-5h26a5 5 0 0 1 5 5v5H6z" fill="' + c.red + '"/><path d="M15 5v8M33 5v8" stroke="' + c.navy + '" stroke-width="3.5" stroke-linecap="round"/><g fill="' + c.silver + '"><rect x="12" y="24" width="6" height="5" rx="1"/><rect x="21" y="24" width="6" height="5" rx="1"/><rect x="12" y="32" width="6" height="5" rx="1"/><rect x="21" y="32" width="6" height="5" rx="1"/></g><rect x="30" y="24" width="6" height="5" rx="1" fill="' + c.sky + '"/>',
    yes: '<rect x="6" y="6" width="36" height="36" rx="10" fill="' + c.green + '"/><path d="M14 25l7 7 13-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    no: '<rect x="6" y="6" width="36" height="36" rx="10" fill="' + c.red + '"/><path d="M16 16l16 16M32 16L16 32" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
    cancel: '<circle cx="24" cy="24" r="18" fill="' + c.silver + '"/><path d="M17 17l14 14M31 17L17 31" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>',
    save: '<path d="M7 9a3 3 0 0 1 3-3h23l8 8v24a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3z" fill="' + c.deep + '"/><rect x="14" y="6" width="17" height="11" rx="1" fill="' + c.light + '"/><rect x="25" y="8" width="4" height="7" fill="' + c.deep + '"/><rect x="12" y="24" width="24" height="15" rx="2" fill="#fff"/><path d="M16 29h16M16 34h10" stroke="' + c.silver + '" stroke-width="2.2" stroke-linecap="round"/>',
    send: '<path d="M5 22L43 6 33 42 23 29z" fill="' + c.sky + '"/><path d="M23 29L43 6 17 26z" fill="' + c.deep + '"/><path d="M17 26l6 3-3 10z" fill="' + c.navy + '"/>',
    retry: '<path d="M38 20A15 15 0 0 0 11 15" fill="none" stroke="' + c.sky + '" stroke-width="5" stroke-linecap="round"/><path d="M8 7v10h10" fill="none" stroke="' + c.sky + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 28a15 15 0 0 0 27 5" fill="none" stroke="' + c.deep + '" stroke-width="5" stroke-linecap="round"/><path d="M40 41V31H30" fill="none" stroke="' + c.deep + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    undo: '<path d="M14 22h16a10 10 0 0 1 0 20h-8" fill="none" stroke="' + c.steel + '" stroke-width="5" stroke-linecap="round"/><path d="M20 12L9 22l11 10" fill="none" stroke="' + c.steel + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    // ---- Work ----
    camera: '<rect x="4" y="8" width="7" height="16" rx="2" fill="' + c.navy + '"/><path d="M11 16h6v8" fill="none" stroke="' + c.steel + '" stroke-width="3.5"/><path d="M15 21l25-9a3 3 0 0 1 4 3v6a3 3 0 0 1-2 3l-25 9z" fill="#fff" stroke="' + c.steel + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M41 12.5l4-1.5v14l-4 1.5z" fill="' + c.navy + '"/><circle cx="36" cy="22" r="3" fill="' + c.sky + '"/><path d="M17 36l6-2" stroke="' + c.silver + '" stroke-width="3" stroke-linecap="round"/>',
    nvr: '<rect x="4" y="16" width="40" height="18" rx="3" fill="' + c.navy + '"/><rect x="8" y="21" width="18" height="3" rx="1.5" fill="' + c.steel + '"/><rect x="8" y="27" width="12" height="3" rx="1.5" fill="' + c.steel + '"/><circle cx="33" cy="25" r="2" fill="' + c.green + '"/><circle cx="39" cy="25" r="2" fill="' + c.sky + '"/><rect x="8" y="34" width="5" height="3" fill="' + c.silver + '"/><rect x="35" y="34" width="5" height="3" fill="' + c.silver + '"/>',
    reader: '<rect x="13" y="4" width="22" height="40" rx="5" fill="' + c.steel + '"/><rect x="17" y="9" width="14" height="9" rx="2" fill="' + c.light + '"/><path d="M20 13.5h8" stroke="' + c.sky + '" stroke-width="2" stroke-linecap="round"/><g fill="#fff"><circle cx="19" cy="25" r="2"/><circle cx="24" cy="25" r="2"/><circle cx="29" cy="25" r="2"/><circle cx="19" cy="31" r="2"/><circle cx="24" cy="31" r="2"/><circle cx="29" cy="31" r="2"/></g><circle cx="24" cy="38" r="2.5" fill="' + c.green + '"/>',
    intercom: '<rect x="11" y="4" width="26" height="40" rx="6" fill="#fff" stroke="' + c.steel + '" stroke-width="2.5"/><circle cx="24" cy="13" r="5" fill="' + c.navy + '"/><circle cx="24" cy="13" r="2" fill="' + c.sky + '"/><path d="M18 23h12M18 27h12M18 31h12" stroke="' + c.silver + '" stroke-width="2" stroke-linecap="round"/><rect x="19" y="35" width="10" height="5" rx="2.5" fill="' + c.green + '"/>',
    switch: '<rect x="3" y="15" width="42" height="18" rx="3" fill="' + c.deep + '"/><g fill="#fff"><rect x="7" y="20" width="5" height="5" rx="1"/><rect x="14" y="20" width="5" height="5" rx="1"/><rect x="21" y="20" width="5" height="5" rx="1"/><rect x="28" y="20" width="5" height="5" rx="1"/></g><circle cx="39" cy="22" r="2" fill="' + c.green + '"/><path d="M9 28h2M16 28h2M23 28h2M30 28h2" stroke="' + c.yellow + '" stroke-width="1.8"/>',
    cable: '<path d="M6 40c6-12 16 4 20-10s8-14 12-14" fill="none" stroke="' + c.sky + '" stroke-width="4" stroke-linecap="round"/><rect x="33" y="6" width="11" height="14" rx="2" fill="' + c.navy + '" transform="rotate(20 38 13)"/><path d="M36 8l.5 3M38.5 9l.5 3M41 10l.5 3" stroke="' + c.yellow + '" stroke-width="1.5" transform="rotate(20 38 13)"/>',
    // ---- Goods ----
    receive: box3(6, 14, 0.75) + '<path d="M24 2v11" stroke="' + c.green + '" stroke-width="4.500" stroke-linecap="round"/><path d="M17.500 8.500L24 15l6.500-6.500" fill="none" stroke="' + c.green + '" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>',
    deliver: '<rect x="3" y="12" width="26" height="20" rx="2" fill="' + c.sky + '"/><path d="M29 18h8l7 8v6H29z" fill="' + c.deep + '"/><path d="M32 20h4l4 5h-8z" fill="' + c.light + '"/><rect x="3" y="31" width="41" height="4" fill="' + c.navy + '"/>' + wheel(12, 36) + wheel(36, 36) + '<path d="M8 18h10M8 23h14" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>',
    ret: box3(6, 14, 0.75) + '<path d="M34 14c0-6-4-9-10-9h-7" fill="none" stroke="' + c.sky + '" stroke-width="4.500" stroke-linecap="round"/><path d="M21 -.5L14.500 5 21 11" fill="none" stroke="' + c.sky + '" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>',
    scan: '<path d="M6 15V9a3 3 0 0 1 3-3h6M33 6h6a3 3 0 0 1 3 3v6M42 33v6a3 3 0 0 1-3 3h-6M15 42H9a3 3 0 0 1-3-3v-6" fill="none" stroke="' + c.sky + '" stroke-width="4" stroke-linecap="round"/><path d="M13 14v20M17 14v20M22 14v20M25 14v20M30 14v20M35 14v20" stroke="' + c.navy + '" stroke-width="2.5"/><path d="M8 24h32" stroke="' + c.red + '" stroke-width="2.5"/>',
    store: '<path d="M4 18L24 6l20 12v24H4z" fill="' + c.steel + '"/><path d="M4 18L24 6l20 12" fill="none" stroke="' + c.navy + '" stroke-width="3.5" stroke-linejoin="round"/><rect x="10" y="22" width="28" height="20" fill="' + c.paper + '"/>' + box(12, 32, 10, 10) + box(24, 32, 12, 10) + box(17, 23, 11, 9),
    faulty: box3(2, 8, 0.8) + '<circle cx="36" cy="13" r="10" fill="' + c.red + '"/><path d="M32 9l8 8M40 9l-8 8" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>',
    move: box(3, 26, 15, 15) + box(30, 26, 15, 15) + '<path d="M14 14h20" stroke="' + c.sky + '" stroke-width="4" stroke-linecap="round"/><path d="M29 9l6 5-6 5M19 9l-6 5 6 5" fill="none" stroke="' + c.sky + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    // ---- Petty ----
    bill: '<path d="M9 5h26v37l-4.300-3-4.300 3-4.400-3-4.300 3-4.400-3-4.300 3z" fill="#fff" stroke="' + c.steel + '" stroke-width="2.500" stroke-linejoin="round"/><rect x="9" y="5" width="26" height="6" fill="' + c.dorange + '"/><path d="M14 18h16M14 24h16M14 30h9" stroke="' + c.sky + '" stroke-width="2.500" stroke-linecap="round"/><circle cx="35" cy="35" r="9" fill="' + c.yellow + '"/><circle cx="35" cy="35" r="5.500" fill="none" stroke="' + c.orange + '" stroke-width="2"/>',
    materials: '<circle cx="24" cy="24" r="19" fill="' + c.wood + '"/><circle cx="24" cy="24" r="14" fill="' + c.sky + '"/><path d="M13 19a12 12 0 0 1 22 0M11 25a13 13 0 0 0 26 0M14 31a11 11 0 0 0 20 0" fill="none" stroke="' + c.deep + '" stroke-width="2"/><circle cx="24" cy="24" r="6" fill="' + c.dwood + '"/><circle cx="24" cy="24" r="2.5" fill="' + c.navy + '"/><path d="M38 30c5 2 6 8 4 12" fill="none" stroke="' + c.sky + '" stroke-width="3" stroke-linecap="round"/>',
    tools: '<path d="M11 37L31 17" stroke="' + c.silver + '" stroke-width="6" stroke-linecap="round"/><path d="M28 9a8 8 0 0 0 11 11l-4-1-3-3-1-4z" fill="' + c.silver + '" stroke="' + c.steel + '" stroke-width="2" stroke-linejoin="round"/><path d="M34 34L18 18" stroke="' + c.steel + '" stroke-width="3" stroke-linecap="round"/><rect x="31" y="31" width="8" height="14" rx="3" fill="' + c.orange + '" transform="rotate(-45 35 38)"/><path d="M14 14l-4-4" stroke="' + c.steel + '" stroke-width="2.5" stroke-linecap="round"/>',
    taxi: '<rect x="18" y="8" width="12" height="6" rx="2" fill="' + c.navy + '"/><path d="M5 30l4-11a4 4 0 0 1 4-3h22a4 4 0 0 1 4 3l4 11v7H5z" fill="' + c.yellow + '"/><path d="M12 25l3-7h18l3 7z" fill="' + c.light + '"/><rect x="5" y="30" width="38" height="3" fill="' + c.navy + '" opacity=".25"/>' + wheel(13, 37) + wheel(35, 37),
    food: '<path d="M6 24h36a18 16 0 0 1-36 0z" fill="' + c.orange + '"/><path d="M6 24h36" stroke="' + c.dorange + '" stroke-width="3" stroke-linecap="round"/><ellipse cx="24" cy="22" rx="16" ry="4" fill="#fff"/><circle cx="18" cy="21" r="2.5" fill="' + c.green + '"/><circle cx="27" cy="21" r="2.5" fill="' + c.red + '"/><path d="M17 12c-2 2 2 4 0 6M24 10c-2 2 2 4 0 6M31 12c-2 2 2 4 0 6" fill="none" stroke="' + c.silver + '" stroke-width="2" stroke-linecap="round"/>',
    comms: '<rect x="13" y="8" width="20" height="36" rx="4" fill="' + c.navy + '"/><rect x="16" y="13" width="14" height="23" rx="1.5" fill="' + c.sky + '"/><circle cx="23" cy="40" r="1.8" fill="' + c.silver + '"/><path d="M36 10a8 8 0 0 1 0 12M40 6a14 14 0 0 1 0 20" fill="none" stroke="' + c.green + '" stroke-width="3" stroke-linecap="round"/>',
    other: '<circle cx="24" cy="24" r="19" fill="' + c.steel + '"/><circle cx="15" cy="24" r="3.5" fill="#fff"/><circle cx="24" cy="24" r="3.5" fill="#fff"/><circle cx="33" cy="24" r="3.5" fill="#fff"/>',
    money: '<rect x="4" y="13" width="40" height="22" rx="3" fill="' + c.green + '"/><rect x="8" y="17" width="32" height="14" rx="2" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/><circle cx="24" cy="24" r="5" fill="' + c.dgreen + '"/>',
    card: '<rect x="4" y="11" width="40" height="27" rx="4" fill="' + c.deep + '"/><rect x="4" y="17" width="40" height="5" fill="' + c.navy + '"/><rect x="9" y="27" width="8" height="6" rx="1" fill="' + c.yellow + '"/><path d="M22 31h14" stroke="' + c.light + '" stroke-width="2.5" stroke-linecap="round"/>',
    bank: '<path d="M4 18L24 7l20 11z" fill="' + c.navy + '"/><g fill="' + c.steel + '"><rect x="9" y="20" width="5" height="16"/><rect x="18" y="20" width="5" height="16"/><rect x="26" y="20" width="5" height="16"/><rect x="34" y="20" width="5" height="16"/></g><rect x="5" y="37" width="38" height="5" rx="1" fill="' + c.navy + '"/>',
    // ---- Car (side view, facing right) ----
    sedan: '<path d="M2 35v-6a3 3 0 0 1 2-3l9-2 6-8h12l7 8 6 2a3 3 0 0 1 2 3v6z" fill="' + c.deep + '"/><path d="M17 24l4-6h5v6zM28 18h3l5 6H28z" fill="' + glass + '"/><rect x="2" y="33" width="44" height="3" rx="1" fill="' + c.navy + '"/>' + wheel6(13, 36) + wheel6(36, 36) + lights(43, 2, 28),
    suv: '<rect x="15" y="6" width="19" height="2.500" rx="1.200" fill="' + c.navy + '"/><path d="M2 35V25a4 4 0 0 1 3-4l8-2 4-8h14l6 8 8 2a4 4 0 0 1 3 4v10z" fill="#5B4AA0"/><path d="M19 19l3-6h6v6zM31 13h2l5 6h-7z" fill="' + glass + '"/><rect x="2" y="33" width="44" height="3" rx="1" fill="' + c.navy + '"/>' + wheel6(13, 36) + wheel6(36, 36) + lights(43, 2, 25),
    mpv: '<path d="M2 35V21a5 5 0 0 1 5-5h21l9 6 6 2a3 3 0 0 1 2 3v10z" fill="#2E8B57"/><path d="M7 19h8v6H7zM17 19h8v6h-8zM27 19h4l5 6H27z" fill="' + glass + '"/><rect x="2" y="33" width="44" height="3" rx="1" fill="' + c.navy + '"/>' + wheel6(12, 36) + wheel6(36, 36) + lights(43, 2, 27),
    pickup: '<path d="M2 25h21v10H2z" fill="' + c.dorange + '"/><path d="M5 28h15v5H5z" fill="' + c.orange + '"/><path d="M23 35V17a3 3 0 0 1 3-3h7l7 9 4 1a2 2 0 0 1 2 2v9z" fill="' + c.orange + '"/><path d="M27 17h5l5 6h-10z" fill="' + glass + '"/><rect x="2" y="33" width="44" height="3" rx="1" fill="' + c.navy + '"/>' + wheel6(11, 36) + wheel6(37, 36) + lights(43, 2, 28),
    van: '<path d="M2 35V13a3 3 0 0 1 3-3h26a3 3 0 0 1 3 2l5 9 4 1a2 2 0 0 1 2 2v11z" fill="#fff" stroke="' + c.steel + '" stroke-width="2"/><path d="M33 13l4 8h-8v-8z" fill="' + glass + '"/><path d="M5 22h21" stroke="' + c.sky + '" stroke-width="3.500"/><rect x="2" y="33" width="44" height="3" rx="1" fill="' + c.navy + '"/>' + wheel6(12, 36) + wheel6(36, 36) + lights(43, 2, 28),
    fuel: '<rect x="8" y="8" width="22" height="34" rx="3" fill="' + c.red + '"/><rect x="12" y="12" width="14" height="10" rx="1.5" fill="#fff"/><rect x="5" y="40" width="28" height="4" rx="1" fill="' + c.navy + '"/><path d="M30 16h5a3 3 0 0 1 3 3v15a3 3 0 0 0 6 0V18l-5-5" fill="none" stroke="' + c.navy + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 27c-3 4-3 6 0 7 3-1 3-3 0-7z" fill="' + c.yellow + '"/>',
    service: '<path d="M13 38L29 22" stroke="' + c.steel + '" stroke-width="7" stroke-linecap="round"/><path d="M14 37L28 23" stroke="' + c.silver + '" stroke-width="2" stroke-linecap="round" opacity=".7"/><circle cx="33" cy="15" r="10" fill="' + c.steel + '"/><path d="M33 15l8-10 7 7z" fill="#F5F6F8"/><circle cx="12" cy="39" r="3" fill="' + c.navy + '"/>',
    battery: '<rect x="5" y="14" width="38" height="26" rx="3" fill="' + c.green + '"/><rect x="10" y="9" width="7" height="5" rx="1" fill="' + c.navy + '"/><rect x="31" y="9" width="7" height="5" rx="1" fill="' + c.navy + '"/><path d="M10 27h8M14 23v8M30 27h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
    odometer: '<path d="M6 34a18 18 0 1 1 36 0z" fill="' + c.navy + '"/><path d="M11 32a13 13 0 0 1 26 0" fill="none" stroke="' + c.sky + '" stroke-width="3" stroke-dasharray="2 3.4"/><path d="M24 33l9-11" stroke="' + c.orange + '" stroke-width="3.5" stroke-linecap="round"/><circle cx="24" cy="33" r="3.5" fill="#fff"/><rect x="15" y="37" width="18" height="6" rx="1.5" fill="' + c.paper + '" stroke="' + c.steel + '" stroke-width="1.5"/>',
    tyre: '<circle cx="24" cy="24" r="19" fill="' + c.navy + '"/><circle cx="24" cy="24" r="10" fill="' + c.silver + '"/><circle cx="24" cy="24" r="4" fill="' + c.navy + '"/>',
    // ---- Admin ----
    verify: '<path d="M24 4l17 6v12c0 11-7 18-17 22C14 40 7 33 7 22V10z" fill="' + c.green + '"/><path d="M15 24l6 6 12-13" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>',
    crew: person(31, c.sky, 0.85) + person(18, c.deep, 1),
    jobs: '<rect x="9" y="8" width="30" height="35" rx="4" fill="' + c.steel + '"/><rect x="13" y="13" width="22" height="26" rx="1.5" fill="#fff"/><rect x="18" y="5" width="12" height="7" rx="2" fill="' + c.navy + '"/><path d="M16 20l2 2 3-3M16 28l2 2 3-3" fill="none" stroke="' + c.green + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 21h8M24 29h8" stroke="' + c.silver + '" stroke-width="2.4" stroke-linecap="round"/><rect x="16" y="34" width="4" height="3" rx="1" fill="' + c.silver + '"/>',
    projects: '<rect x="6" y="18" width="20" height="25" fill="' + c.deep + '"/><g fill="' + c.light + '"><rect x="10" y="22" width="4" height="4"/><rect x="18" y="22" width="4" height="4"/><rect x="10" y="30" width="4" height="4"/><rect x="18" y="30" width="4" height="4"/></g><path d="M33 43V8M33 9H45M24 9h9" stroke="' + c.orange + '" stroke-width="3" stroke-linecap="round"/><path d="M42 9v9" stroke="' + c.navy + '" stroke-width="1.8"/><rect x="39" y="18" width="6" height="5" fill="' + c.yellow + '"/><rect x="29" y="40" width="9" height="3" fill="' + c.navy + '"/>',
    requests: '<path d="M6 10a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H20l-9 8v-8h-1a4 4 0 0 1-4-4z" fill="' + c.sky + '"/><path d="M13 15h22M13 22h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
    export: '<rect x="8" y="5" width="26" height="34" rx="3" fill="' + c.dgreen + '"/><path d="M12 14h18M12 21h18M12 28h18M21 10v26" stroke="#fff" stroke-width="2" opacity=".85"/><circle cx="35" cy="35" r="10" fill="' + c.sky + '"/><path d="M35 29v10M30 35l5 5 5-5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    // ---- Tabs / misc ----
    home: '<path d="M6 22L24 7l18 15" fill="none" stroke="' + c.navy + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 20v21h28V20L24 9z" fill="' + c.sky + '"/><rect x="20" y="28" width="8" height="13" rx="1" fill="' + c.navy + '"/><rect x="29" y="23" width="6" height="5" fill="#fff"/>',
    wallet: '<rect x="5" y="12" width="38" height="28" rx="5" fill="' + c.deep + '"/><path d="M9 12l22-6 3 6" fill="' + c.green + '"/><rect x="28" y="21" width="15" height="10" rx="3" fill="' + c.sky + '"/><circle cx="34" cy="26" r="2.3" fill="#fff"/>',
    gear: '<circle cx="24" cy="24" r="14" fill="none" stroke="' + c.steel + '" stroke-width="8" stroke-dasharray="5.5 5.4"/><circle cx="24" cy="24" r="12" fill="' + c.steel + '"/><circle cx="24" cy="24" r="5" fill="#fff"/>',
    chart: '<rect x="6" y="6" width="36" height="36" rx="6" fill="#fff" stroke="' + c.steel + '" stroke-width="2.5"/><rect x="12" y="25" width="6" height="11" rx="1" fill="' + c.sky + '"/><rect x="21" y="17" width="6" height="19" rx="1" fill="' + c.deep + '"/><rect x="30" y="21" width="6" height="15" rx="1" fill="' + c.green + '"/>',
    goods: box(7, 12, 34, 28) + '<path d="M7 20h34" stroke="' + c.dorange + '" stroke-width="2"/>',
    del: '<rect x="9" y="12" width="30" height="5" rx="2" fill="' + c.steel + '"/><rect x="19" y="7" width="10" height="5" rx="1.5" fill="' + c.steel + '"/><path d="M12 17h24l-2 24a3 3 0 0 1-3 2H17a3 3 0 0 1-3-2z" fill="' + c.red + '"/><path d="M20 23v14M28 23v14" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>',
    // Login tiles: the same flat person for everyone (S3.A); the company login (Admin) also gets a small office badge.
    person: person(24, c.deep, 1),
    personAdmin: person(19, c.deep, 1) + '<circle cx="34" cy="34" r="11.500" fill="' + c.white + '" stroke="' + c.navy + '" stroke-width="2"/><rect x="28.500" y="26" width="11" height="16" fill="' + c.steel + '"/><g fill="' + c.white + '"><rect x="30.500" y="28" width="2.500" height="2.500"/><rect x="35" y="28" width="2.500" height="2.500"/><rect x="30.500" y="32.500" width="2.500" height="2.500"/><rect x="35" y="32.500" width="2.500" height="2.500"/></g><rect x="32.500" y="37" width="3" height="5" fill="' + c.navy + '"/>',
    user: '<circle cx="24" cy="24" r="19" fill="' + c.light + '"/><circle cx="24" cy="19" r="7" fill="' + c.deep + '"/><path d="M11 37a13 11 0 0 1 26 0z" fill="' + c.deep + '"/>',
    search: '<circle cx="20" cy="20" r="12" fill="' + c.light + '" stroke="' + c.deep + '" stroke-width="4.5"/><path d="M29 29l12 12" stroke="' + c.navy + '" stroke-width="6" stroke-linecap="round"/>',
    lock: '<path d="M15 21v-6a9 9 0 0 1 18 0v6" fill="none" stroke="' + c.silver + '" stroke-width="4.5"/><rect x="9" y="21" width="30" height="22" rx="4" fill="' + c.orange + '"/><circle cx="24" cy="30" r="3.2" fill="' + c.navy + '"/><rect x="22.5" y="31" width="3" height="6" rx="1.5" fill="' + c.navy + '"/>',
    idcard: '<rect x="4" y="10" width="40" height="28" rx="4" fill="#fff" stroke="' + c.steel + '" stroke-width="2.5"/><circle cx="15" cy="22" r="4.5" fill="' + c.skin + '"/><path d="M8 33a7 6 0 0 1 14 0z" fill="' + c.deep + '"/><path d="M26 19h13M26 25h13M26 31h8" stroke="' + c.silver + '" stroke-width="2.5" stroke-linecap="round"/>',
    clock: '<circle cx="24" cy="24" r="19" fill="#fff" stroke="' + c.deep + '" stroke-width="4"/><path d="M24 13v11l7 5" fill="none" stroke="' + c.navy + '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
    doc: '<path d="M11 5h18l9 9v29H11z" fill="#fff" stroke="' + c.steel + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M29 5v9h9" fill="' + c.light + '" stroke="' + c.steel + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 21h16M16 27h16M16 33h10" stroke="' + c.silver + '" stroke-width="2.5" stroke-linecap="round"/>',
    office: '<rect x="9" y="6" width="22" height="37" fill="' + c.steel + '"/><rect x="31" y="18" width="10" height="25" fill="' + c.deep + '"/><g fill="' + c.light + '"><rect x="13" y="11" width="5" height="5"/><rect x="22" y="11" width="5" height="5"/><rect x="13" y="20" width="5" height="5"/><rect x="22" y="20" width="5" height="5"/><rect x="13" y="29" width="5" height="5"/><rect x="22" y="29" width="5" height="5"/></g><rect x="17" y="36" width="6" height="7" fill="' + c.navy + '"/>',
    link: '<rect x="5" y="17" width="22" height="14" rx="7" fill="none" stroke="' + c.deep + '" stroke-width="4.5"/><rect x="21" y="17" width="22" height="14" rx="7" fill="none" stroke="' + c.sky + '" stroke-width="4.5"/>',
    robot: '<rect x="9" y="14" width="30" height="24" rx="7" fill="' + c.steel + '"/><circle cx="18" cy="25" r="4" fill="#fff"/><circle cx="30" cy="25" r="4" fill="#fff"/><circle cx="18" cy="25" r="2" fill="' + c.navy + '"/><circle cx="30" cy="25" r="2" fill="' + c.navy + '"/><path d="M24 14V8" stroke="' + c.navy + '" stroke-width="3"/><circle cx="24" cy="7" r="3" fill="' + c.sky + '"/><rect x="18" y="32" width="12" height="2.5" rx="1.2" fill="' + c.light + '"/>',
    alarm: '<path d="M14 34V22a10 10 0 0 1 20 0v12z" fill="' + c.red + '"/><rect x="10" y="34" width="28" height="6" rx="2" fill="' + c.navy + '"/><path d="M8 12l4 3M40 12l-4 3M24 4v5" stroke="' + c.orange + '" stroke-width="3.5" stroke-linecap="round"/>',
    eye: '<path d="M4 24s8-13 20-13 20 13 20 13-8 13-20 13S4 24 4 24z" fill="#fff" stroke="' + c.deep + '" stroke-width="3"/><circle cx="24" cy="24" r="7" fill="' + c.sky + '"/><circle cx="24" cy="24" r="3" fill="' + c.navy + '"/>',
    sick: '<circle cx="24" cy="24" r="19" fill="' + c.yellow + '"/><circle cx="17" cy="20" r="2.5" fill="' + c.navy + '"/><circle cx="31" cy="20" r="2.5" fill="' + c.navy + '"/><path d="M17 32c4-3 10-3 14 0" fill="none" stroke="' + c.navy + '" stroke-width="3" stroke-linecap="round"/><rect x="30" y="26" width="15" height="4" rx="2" fill="#fff" stroke="' + c.red + '" stroke-width="1.5" transform="rotate(-30 37 28)"/>',
    pin: '<path d="M24 44S10 29 10 19a14 14 0 0 1 28 0c0 10-14 25-14 25z" fill="' + c.red + '"/><circle cx="24" cy="19" r="5.5" fill="#fff"/>',
    handshake: '<path d="M4 18l9-5 11 5 11-5 9 5v8l-9 9-6 1-14-6-11-4z" fill="' + c.skin + '"/><path d="M13 13l11 5 11-5" fill="none" stroke="' + c.dwood + '" stroke-width="2"/><path d="M4 16l8-4v14l-8 3zM44 16l-8-4v14l8 3z" fill="' + c.deep + '"/>',
    next: '<circle cx="24" cy="24" r="19" fill="' + c.silver + '"/><path d="M15 15v18l11-9zM26 15v18l9-9z" fill="#fff"/>',
    down: '<circle cx="24" cy="24" r="19" fill="' + c.sky + '"/><path d="M24 13v19M16 25l8 8 8-8" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>',
    back: '<circle cx="24" cy="24" r="19" fill="' + c.steel + '"/><path d="M33 24H16M23 16l-8 8 8 8" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>',
    numbers: '<rect x="5" y="9" width="38" height="30" rx="5" fill="' + c.deep + '"/><path d="M12 19l3-2v14M21 19a3 3 0 0 1 6 0c0 4-6 7-6 12h6M32 17h5l-3 5a4 4 0 1 1-3 6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    plug: '<rect x="15" y="16" width="18" height="16" rx="3" fill="' + c.navy + '"/><path d="M19 16V7M29 16V7" stroke="' + c.silver + '" stroke-width="4" stroke-linecap="round"/><path d="M24 32v5a5 5 0 0 0 5 5h11" fill="none" stroke="' + c.sky + '" stroke-width="4" stroke-linecap="round"/>',
    bolt: '<path d="M18 6h12l-2 9h-8z" fill="' + c.silver + '"/><path d="M20 15h8v24l-4 4-4-4z" fill="' + c.steel + '"/><path d="M20 20l8-2M20 26l8-2M20 32l8-2" stroke="' + c.silver + '" stroke-width="2"/>',
    sun: '<circle cx="24" cy="24" r="9" fill="' + c.yellow + '"/><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.5 10.5l4.2 4.2M33.3 33.3l4.2 4.2M10.5 37.5l4.2-4.2M33.3 14.7l4.2-4.2" stroke="' + c.orange + '" stroke-width="3.5" stroke-linecap="round"/>',
    // AITEK logo mark placeholder (bars) until the real logo file is added.
    logo: '<rect x="6" y="22" width="8" height="20" rx="2" fill="' + c.sky + '"/><rect x="18" y="14" width="8" height="28" rx="2" fill="#fff"/><rect x="30" y="6" width="8" height="36" rx="2" fill="' + c.sky + '"/>'
  };
})();

FA_ICONS.transport = FA_ICONS.van; // Transport tab / pickups
FA_ICONS.star = '<path d="M24 5l5.6 11.9 13 1.7-9.5 9 2.4 12.9L24 34.2 12.5 40.5l2.4-12.9-9.5-9 13-1.7z" fill="#F5B301" stroke="#B07A00" stroke-width="2.5" stroke-linejoin="round"/>'; // Points tab, badges

// Car drawing from Cars.VehicleType (SUV -> X-Trail, Family car/MPV -> Ertiga, Pickup, Van, Sedan).
function faCarIcon(type) {
  const t = String(type || '').toLowerCase();
  if (/suv|trail/.test(t)) return 'suv';
  if (/mpv|family|ertiga/.test(t)) return 'mpv';
  if (/pick/.test(t)) return 'pickup';
  if (/van|bus/.test(t)) return 'van';
  return 'sedan';
}

// Item drawing from an item / task name (scope list, goods lines).
function faItemIcon(name) {
  const t = String(name || '').toLowerCase();
  if (/nvr|dvr|recorder/.test(t)) return 'nvr';
  if (/camera|dome|bullet|ptz|cctv/.test(t)) return 'camera';
  if (/reader|access|fingerprint|keypad|door control/.test(t)) return 'reader';
  if (/intercom|villa station|door station|monitor/.test(t)) return 'intercom';
  if (/switch|poe|router/.test(t)) return 'switch';
  if (/cable|cat ?6|cat ?5|wire|fiber|fibre|trunking|conduit/.test(t)) return 'cable';
  return 'goods';
}

// Emoji -> icon. Context first (same emoji means different things in Goods / Car / tabs).
const FA_ICO_EMOJI = {
  '▶️': 'start', '▶': 'start', '⏹️': 'finish', '⏸️': 'pause', '☕': 'brk', '📷': 'photo', '🎤': 'voice', '📋': 'report',
  '⚠️': 'change', '📝': 'note', '✏️': 'note', '🚫': 'absent', '👷': 'workers', '➕': 'add', '🗓️': 'leave', '📅': 'leave',
  '✅': 'yes', '❌': 'no', '✖️': 'cancel', '💾': 'save', '📤': 'send', '🔄': 'retry', '🔁': 'retry', '↩️': 'undo',
  '📥': 'receive', '🧾': 'deliver', '🔙': 'ret', '📦': 'goods', '🔢': 'numbers', '🔎': 'search', '🔍': 'search',
  '🧱': 'materials', '🔧': 'tools', '🛠️': 'tools', '🚕': 'taxi', '🍽️': 'food', '📡': 'comms', '❓': 'other',
  '🚐': 'transport', '⭐': 'star', '💵': 'money', '💳': 'card', '🏦': 'bank', '🤝': 'handshake', '🚗': 'sedan', '⛽': 'fuel', '🔋': 'battery', '🛞': 'tyre',
  '⏱️': 'odometer', '🕐': 'clock', '🕗': 'clock', '👥': 'crew', '🏗️': 'projects', '🆕': 'requests', '⬇️': 'down',
  '📊': 'chart', '🏠': 'home', '💰': 'wallet', '⚙️': 'gear', '🗑️': 'del', '👤': 'user', '🔒': 'lock', '🪪': 'idcard',
  '📄': 'doc', '🏢': 'office', '🔗': 'link', '🤖': 'robot', '🚨': 'alarm', '👀': 'eye', '🤒': 'sick', '📌': 'pin',
  '⏭️': 'next', '◀': 'back', '⬅️': 'back', '🔌': 'plug', '🔩': 'bolt', '🌅': 'sun'
};
const FA_ICO_CTX = [
  ['.g-mode[data-mode="dn"]', { '🧾': 'deliver' }], ['.g-mode[data-mode="site"]', { '🔙': 'ret' }],
  ['.g-mode[data-mode="grn"]', { '📥': 'receive' }], ['.g-mode[data-mode="transfer"]', { '🔄': 'move' }],
  ['.g-mode[data-mode="return"]', { '↩️': 'faulty' }], ['.g-mode[data-mode="stock"]', { '📦': 'store' }],
  ['.car-modes [data-mode="maint"]', { '🔧': 'service' }], ['.tab-btn[data-tab="tasks"]', { '✅': 'jobs' }],
  ['.tab-btn[data-tab="export"]', { '📤': 'export' }], ['.tab-btn[data-tab="daily"]', { '📝': 'report' }],
  ['.tab-btn[data-tab="petrol"]', { '🚗': 'sedan' }], ['[data-act="REPORT"]', { '📋': 'report' }]
];
// Where emoji are swapped: buttons, tabs, chips and the icon spans the screens use.
const FA_ICO_SEL = 'button, .tab-btn, .pt-ico, .g-mode-ico, .pt-rec-ico, .fa-modal-icon, .fa-q-icon, .db-card h3, .fa-adm-sec > summary, .fa-adm-sec > h3';

function faIco(name, cls) {
  if (!FA_ICONS[name]) return '';
  return '<span class="ic' + (cls ? ' ' + cls : '') + '" data-ic="' + name + '" aria-hidden="true"><svg viewBox="0 0 48 48"><use href="#ic-' + name + '"/></svg></span>';
}

function faIconSprite() {
  if (document.getElementById('faIconSprite')) return;
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.id = 'faIconSprite';
  s.setAttribute('aria-hidden', 'true');
  s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  s.innerHTML = Object.keys(FA_ICONS).map(k => '<symbol id="ic-' + k + '" viewBox="0 0 48 48">' + FA_ICONS[k] + '</symbol>').join('');
  document.body.insertBefore(s, document.body.firstChild);
}

const FA_EMOJI_RE = /^\s*(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?)*|[▶◀]\uFE0F?)\s*/u;

function faIconName(el, emoji) {
  for (const [sel, map] of FA_ICO_CTX) if (map[emoji] && el.closest(sel)) return map[emoji];
  return FA_ICO_EMOJI[emoji] || FA_ICO_EMOJI[emoji.replace(/\uFE0F/g, '')] || FA_ICO_EMOJI[emoji + '\uFE0F'] || '';
}

// First text node of el, if nothing visible comes before it.
function faLeadText(el) {
  for (let n = el.firstChild; n; n = n.nextSibling) {
    if (n.nodeType === 3) { if (n.nodeValue.trim()) return n; continue; }
    if (n.nodeType !== 1) continue;
    if (n.classList.contains('ic') || n.classList.contains('fa-bdg')) continue;
    return null;
  }
  return null;
}

function faIconizeEl(el) {
  if (el.closest('svg') || el.classList.contains('no-ic')) return;
  for (let i = 0; i < 3; i++) { // "✅🔒" -> two tiles
    const t = faLeadText(el);
    if (!t) return;
    const m = FA_EMOJI_RE.exec(t.nodeValue);
    if (!m) return;
    const name = faIconName(el, m[1]);
    if (!name) return;
    t.nodeValue = t.nodeValue.slice(m[0].length);
    const tmp = document.createElement('span');
    tmp.innerHTML = faIco(name);
    el.insertBefore(tmp.firstChild, t);
    // Icon-only button: keep a name for screen readers.
    if (!el.textContent.trim() && !el.getAttribute('aria-label') && ![...el.children].some(c => !c.classList.contains('ic'))) el.setAttribute('aria-label', name);
    if (!t.nodeValue.trim() && t.nodeValue) t.nodeValue = ' ';
  }
}

function faIconize(root) {
  root = root || document.body;
  if (root.nodeType !== 1) return;
  if (root.matches && root.matches(FA_ICO_SEL)) faIconizeEl(root);
  root.querySelectorAll(FA_ICO_SEL).forEach(faIconizeEl);
  faCleanEmoji(root);
}

// ---------- Runtime emoji sanitizer ----------
// Owner rule: no emoji anywhere in the UI. The screens still write emoji in their strings, so after
// the leading-emoji swap above, everything that is left is dealt with here, wherever it shows up:
//   - a known emoji inside a text (not a form option / textarea) becomes a small inline icon tile,
//   - an unknown emoji, and any emoji in <option>, placeholder, title, aria-label, alt, alert(),
//     confirm(), prompt() and document.title, is simply removed.
const FA_EMOJI_ANY = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?)*|[▶◀]\uFE0F?)\s?|\uFE0F/gu;
const FA_EMOJI_TEST = /\p{Extended_Pictographic}|[▶◀]|\uFE0F/u;

function faStripEmoji(s) {
  s = String(s === undefined || s === null ? '' : s);
  return FA_EMOJI_TEST.test(s) ? s.replace(FA_EMOJI_ANY, '') : s;
}

// "a 📷 b" -> [{ t: 'a ' }, { e: '📷' }, { t: 'b' }]
function faEmojiSplit(s) {
  const out = []; let last = 0, m;
  FA_EMOJI_ANY.lastIndex = 0;
  while ((m = FA_EMOJI_ANY.exec(s))) {
    if (m.index > last) out.push({ t: s.slice(last, m.index) });
    if (m[1]) out.push({ e: m[1] });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ t: s.slice(last) });
  return out;
}

const FA_ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
function faCleanEmoji(root) {
  if (!root || root.nodeType !== 1) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) if (FA_EMOJI_TEST.test(n.nodeValue)) nodes.push(n);
  nodes.forEach(t => {
    const el = t.parentElement;
    if (!el || el.closest('svg, script, style, .no-ic')) return;
    if (el.closest('option, textarea, title')) { t.nodeValue = faStripEmoji(t.nodeValue); return; }
    const frag = document.createDocumentFragment();
    faEmojiSplit(t.nodeValue).forEach(p => {
      if (p.t !== undefined) { frag.appendChild(document.createTextNode(p.t)); return; }
      const name = faIconName(el, p.e);
      if (!name) return;
      const tmp = document.createElement('span'); tmp.innerHTML = faIco(name, 'ic-in');
      if (tmp.firstChild) frag.appendChild(tmp.firstChild);
    });
    t.parentNode.replaceChild(frag, t);
  });
  const sel = FA_ATTRS.map(a => '[' + a + ']').join(',');
  const fix = e => FA_ATTRS.forEach(a => { const v = e.getAttribute(a); if (v && FA_EMOJI_TEST.test(v)) e.setAttribute(a, faStripEmoji(v)); });
  fix(root); root.querySelectorAll(sel).forEach(fix);
}

// Plain-text dialogs and the tab title.
function faCleanDialogs() {
  ['alert', 'confirm', 'prompt'].forEach(k => {
    const orig = window[k];
    if (typeof orig !== 'function' || orig.faClean) return;
    const w = function (msg, ...rest) { return orig.call(window, msg === undefined ? msg : faStripEmoji(msg), ...rest); };
    w.faClean = true; window[k] = w;
  });
  document.title = faStripEmoji(document.title).trim();
}

let faIcoPending = new Set(), faIcoTimer = 0;
function faIconWatch() {
  faIconSprite();
  faCleanDialogs();
  faIconize(document.body);
  new MutationObserver(list => {
    list.forEach(m => {
      if (m.type === 'characterData') { if (m.target.parentElement) faIcoPending.add(m.target.parentElement.closest(FA_ICO_SEL) || m.target.parentElement); }
      else if (m.type === 'attributes') faIcoPending.add(m.target);
      else m.addedNodes.forEach(n => { const el = n.nodeType === 1 ? n : n.parentElement; if (el) faIcoPending.add(el.closest(FA_ICO_SEL) || el); });
    });
    if (faIcoTimer) return;
    faIcoTimer = requestAnimationFrame(() => {
      faIcoTimer = 0;
      const todo = faIcoPending; faIcoPending = new Set();
      todo.forEach(el => { if (el.isConnected) faIconize(el); });
      faBadgePaint();
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: FA_ATTRS });
}

// ---------- Badges (D2) ----------
// '!' = needs attention (orange), number = count waiting (blue), 'ok' = all good (green ✓), 0/'' = none.
const FA_BADGES = {};
function faBadgeSet(key, v) {
  FA_BADGES[key] = v === undefined || v === null ? '' : v;
  faBadgePaint();
}
function faBadgeHtml(v) {
  if (v === '!' ) return '<span class="fa-bdg fa-bdg-warn" aria-label="Needs attention">!</span>';
  if (v === 'ok') return '<span class="fa-bdg fa-bdg-ok" aria-label="All good">✓</span>';
  if (typeof v === 'number' && v > 0) return '<span class="fa-bdg fa-bdg-n" aria-label="' + v + ' waiting">' + (v > 99 ? '99+' : v) + '</span>';
  return '';
}
function faBadgePaint() {
  Object.keys(FA_BADGES).forEach(k => {
    document.querySelectorAll('.tab-btn[data-tab="' + k + '"], [data-bdg="' + k + '"]').forEach(el => {
      const host = el.querySelector('.ic') || el;
      const want = faBadgeHtml(FA_BADGES[k]);
      const cur = host.querySelector(':scope > .fa-bdg');
      if ((cur ? cur.outerHTML : '') === want) return;
      if (cur) cur.remove();
      if (want) host.insertAdjacentHTML('beforeend', want);
    });
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', faIconWatch);
  else faIconWatch();
}
