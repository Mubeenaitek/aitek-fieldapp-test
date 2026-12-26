// ======================================================
// TRANSPORT (Phase 3): pickups by a driver
// ======================================================
// Crew (3c):   "Your transport" card + countdown at the top of Today. It shows ONLY the
//              pickup time, the driver's name and the bring note: never the place, never
//              the car (the server does not send them either).
// Driver (3d): today's and tomorrow's pickups with names and places; Start, who is in the car,
//              who needs a drop-off, Request change, late reason with an optional photo.
//              The driver can mark nobody: each passenger presses their own buttons.
// Admin (3b):  set a pickup per job and day, edit, cancel (the row stays, Status Cancelled),
//              approve / reject time changes, review late reasons.
// Admin (3e):  Calendar links: who is linked, Send test invite (to the pressing admin only).
// Server: Transport.js. No emoji here: icons come from icons.js (faIco).

const TR_LATE_DEFAULT = 15;     // minutes (same as SCHED.LATE_MIN on the server)
const TR_GIVE_UP_MIN = 240;     // a pickup still not done 4 h after its time is no longer shown as a countdown
let trMine = null;              // crew: { upcoming, history }
let trDrv = null;               // driver: { rows }
let trAdm = null;               // admin: { rows, changes, lates }
let trLinksData = null;
let trTimer = null;
let trIsDriver = false;

// ---------- pure helpers (also used by the tests) ----------
// Bahrain is UTC+3 all year.
function trAtMs(date, hhmm) { return Date.parse(date + 'T' + hhmm + ':00+03:00'); }

// What the countdown card shows. Colour boundaries:
//   more than 30 min -> blue | 30 min or less -> amber | pickup time up to LATE_MIN late -> green |
//   more than LATE_MIN late -> red | own "in the car" -> picked | own drop-off waiting -> drop |
//   dropped -> dropped | cancelled -> cancelled | Start pressed on a job today -> hidden
//   (never while a drop-off waits). Another person's press changes nothing here.
function trState(row, nowMs, today, started, limit, keep) {
  limit = limit || TR_LATE_DEFAULT;
  if (row.cancelled) return { kind: 'cancelled' };
  if (row.dropWaiting) return { kind: 'drop' };
  if (started && row.date === today) return { kind: 'hidden' };
  if (row.droppedAt) return { kind: 'dropped' };
  if (row.inCarAt) return { kind: 'picked' };
  const diff = (trAtMs(row.date, row.time) - nowMs) / 60000;
  if (diff > 30) return { kind: 'blue', mins: Math.ceil(diff) };
  if (diff > 0) return { kind: 'amber', mins: Math.ceil(diff) };
  const late = Math.floor(-diff);
  if (late > TR_GIVE_UP_MIN && !keep) return { kind: 'hidden' };   // keep = the driver's own card: stays until he marks Picked up
  return late <= limit ? { kind: 'green', late: late } : { kind: 'red', late: late };
}

function trInText(mins) {
  return mins >= 60 ? faT('tr_in_hm', { h: Math.floor(mins / 60), n: mins % 60 }) : faT('tr_in_min', { n: mins });
}
const trHM = (stamp) => String(stamp || '').slice(-5);
const trLimit = () => (typeof faTodayData !== 'undefined' && faTodayData && faTodayData.lateMin) || TR_LATE_DEFAULT;

// This phone's own presses that the server may not have yet (offline queue), so the card
// reacts at once. Keyed by transport id; the server copy wins when it has the same field.
function trLocalKey() { return faStoreKey('fa_tr_local'); }
function trLocalGet() { try { return JSON.parse(localStorage.getItem(trLocalKey()) || '{}'); } catch (e) { return {}; } }
function trLocalSet(id, field) {
  const all = trLocalGet();
  all[id] = Object.assign(all[id] || {}, { [field]: bahrainToday() + ' ' + bahrainNowHHMM() });
  localStorage.setItem(trLocalKey(), JSON.stringify(all));
}
function trMerged(row) {
  const l = trLocalGet()[row.transportId] || {};
  const dropped = [row.droppedAt || '', l.droppedAt || ''].sort().pop();
  const waiting = row.dropWaiting && !(l.droppedAt && l.droppedAt >= row.dropWaiting) ? row.dropWaiting : '';
  return Object.assign({}, row, { inCarAt: row.inCarAt || l.inCarAt || '', droppedAt: dropped, dropWaiting: waiting });
}

// ---------- calls ----------
async function trCall(action, body) {
  const r = await callAPI(action, { body: body || {} });
  if (!r || !r.success) { const e = new Error((r && r.error) || 'Error'); e.res = r; throw e; }
  return r;
}
function trFail(e) {
  const res = e && e.res;
  faToast(res ? faErrMsg(res) : (navigator.onLine ? faErrMsg({ code: 'ERROR' }) : faT('offline')), 'bad');
}
// Presses that must survive no signal: the phone's waiting list sends them later.
async function trQueue(action, payload) {
  const gps = await faGps(4000);
  return faEnqueue(Object.assign(payload, gps), action);
}

// ======================================================
// Start-up (after login)
// ======================================================
function trInit() {
  if (!faSession || trTimer) return;
  if (faIsTech()) {
    try { trMine = JSON.parse(localStorage.getItem(faStoreKey('fa_tr_mine')) || 'null'); } catch (e) { trMine = null; }
    trRenderCard();
    trLoadMine();
    trLoadDriverFlag();
  }
  trTimer = setInterval(() => { trRenderCard(); }, 30000);   // ticks on the phone's clock, no network needed
  document.addEventListener('visibilitychange', () => { if (!document.hidden && faSession && faIsTech()) { trRenderCard(); trLoadMine(); } });
  let tick = 0;
  setInterval(() => { tick++; if (faSession && faIsTech() && navigator.onLine && !document.hidden && (tick % 5 === 0 || trActiveToday())) trRefresh(); }, 60000);
  // a push alert arrived while the app is open (sw.js): load at once
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'push' && faSession) { if (faIsTech()) { trRefresh(); if (typeof faRefreshToday === 'function') faRefreshToday(); } if (faIsAdmin() && trAdm) trLoadAdmin(); } });
}
function trRefresh() { trLoadMine(); if (trIsDriver) trLoadDriverQuiet(); }
// Something may change at any minute: a trip today that is not finished.
function trActiveToday() {
  const today = bahrainToday();
  return !!((trMine && (trMine.upcoming || []).some(r => r.date === today && !r.cancelled && (!r.inCarAt || r.dropWaiting))) ||
    (trDrv && (trDrv.rows || []).some(r => r.date === today && !r.cancelled)));
}

// The same words as the push alert, inside the app. Shown once for each event.
function trAlerts() {
  const today = bahrainToday(), list = [];
  ((trMine && trMine.upcoming) || []).map(trMerged).forEach(r => {
    if (r.date === today && !r.cancelled && r.tripStartedAt && !r.inCarAt) list.push({ key: 'way|' + r.transportId, text: faT('tr_onway') });
  });
  ((trDrv && trDrv.rows) || []).forEach(r => {
    if (r.date === today && !r.cancelled) (r.crew || []).forEach(c => { if (c.dropWaiting) list.push({ key: 'drop|' + r.transportId + '|' + c.person + '|' + c.dropWaiting + '|' + c.dropSite, text: faT('tr_drop_need', { name: c.person, site: c.dropSite }) }); });
  });
  if (!list.length) return;
  const store = faStoreKey('fa_tr_seen_' + faSession.name);
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem(store) || '[]'); } catch (e) { seen = []; }
  const fresh = list.filter(a => seen.indexOf(a.key) === -1);
  if (!fresh.length) return;
  localStorage.setItem(store, JSON.stringify(seen.concat(fresh.map(a => a.key)).slice(-40)));
  const m = faOpenModal('<div class="fa-modal-icon">' + faIco('alarm') + '</div>' + fresh.map(a => '<div class="fa-modal-text" role="alert">' + faE(a.text) + '</div>').join('') +
    '<div class="fa-modal-btns"><button class="fa-big tr-go">' + faIco('yes') + '<span>' + faE(faT('pt_ok')) + '</span></button></div>', 'fa-sheet');
  m.querySelector('.tr-go').onclick = () => faCloseModal(m);
}

async function trLoadDriverQuiet() {
  try { trDrv = await trCall('fa_transport_driver'); trIsDriver = trDrv.rows.length > 0; } catch (e) { /* keep what we have */ }
  trRenderCard();
}

async function trLoadMine() {
  try {
    const r = await trCall('fa_transport_mine');
    trMine = r;
    localStorage.setItem(faStoreKey('fa_tr_mine'), JSON.stringify(r));
  } catch (e) { /* offline or not allowed: keep the last copy */ }
  trRenderCard();
}

// A person who drives somebody today or tomorrow gets the Transport tab.
async function trLoadDriverFlag() {
  const key = faStoreKey('fa_tr_driver_' + faSession.name);
  trIsDriver = localStorage.getItem(key) === '1';
  trShowTab();
  try {
    const r = await trCall('fa_transport_driver');
    trDrv = r;
    trIsDriver = r.rows.length > 0;
    localStorage.setItem(key, trIsDriver ? '1' : '0');
  } catch (e) { /* keep what we knew */ }
  trShowTab();
  trRenderCard();   // the driver's own countdown card
}
function trShowTab() {
  const b = document.querySelector('.tab-btn[data-tab="transport"]');
  if (!b || faIsAdmin()) return;
  const show = trIsDriver;
  if (b.style.display === (show ? '' : 'none')) return;
  b.style.display = show ? '' : 'none';
  if (typeof faTabBar === 'function') faTabBar();
}

// ======================================================
// Crew: countdown card on Today (3c)
// ======================================================
function trCardsHtml() {
  if (!trMine || !trMine.upcoming) return '';
  const today = bahrainToday(), now = Date.now();
  const started = typeof faEventsToday === 'function' && faEventsToday().some(e => e.type === 'START' && e.status !== 'failed');
  let h = '';
  trMine.upcoming.map(trMerged).forEach(row => {
    if (row.date > bahrainTomorrow()) return;
    const st = trState(row, now, today, started, trLimit(), !!row.tripStartedAt);
    if (st.kind === 'hidden') return;
    h += trCardOne(row, st, today);
  });
  return h;
}
function bahrainTomorrow() { return new Date(new Date(bahrainToday() + 'T12:00:00Z').getTime() + 864e5).toISOString().slice(0, 10); }

function trCardOne(row, st, today) {
  const E = faE, T = faT;
  let h = '<div class="tr-card tr-' + st.kind + '" data-tid="' + E(row.transportId) + '" role="status">' +
    '<div class="tr-head">' + faIco('transport') + '<b>' + E(T('tr_card_title')) + '</b>' + (row.date !== today ? '<span class="tr-day">' + E(T('tr_tomorrow')) + '</span>' : '') + '</div>';
  if (st.kind === 'cancelled') {
    return h + '<div class="tr-big">' + E(T('tr_cancelled')) + '</div><div class="tr-sub">' + E(T('tr_pickup_time')) + ' ' + E(row.time) + '</div></div>';
  }
  if (st.kind === 'drop') {
    return h + '<div class="tr-big">' + E(T('tr_drop_title')) + '</div><div class="tr-sub">' + E(row.dropSite) + ' · ' + E(T('tr_driver')) + ': ' + E(row.driver) + '</div>' +
      '<button type="button" class="fa-big fa-wide tr-act" data-act="dropped">' + faIco('pin') + '<span>' + E(T('tr_im_dropped')) + '</span></button></div>';
  }
  h += '<div class="tr-big">' + E(T('tr_pickup_time')) + ' ' + E(row.time) + '</div>' +
    '<div class="tr-sub">' + E(T('tr_driver')) + ': ' + E(row.driver) + '</div>';
  const waiting = ['blue', 'amber', 'green', 'red'].indexOf(st.kind) !== -1;
  const onWay = waiting && !!row.tripStartedAt && row.date === today;
  if (onWay) h += '<div class="tr-way">' + faIco('sedan') + '<span>' + E(T('tr_onway')) + '</span></div>';
  if (st.kind === 'blue' || st.kind === 'amber') h += '<div class="tr-count">' + E(trInText(st.mins)) + '</div>';
  if (st.kind === 'green') h += '<div class="tr-count">' + E(T('tr_now')) + '</div>';
  if (st.kind === 'red') h += '<div class="tr-count">' + E(T('tr_late_n', { n: st.late })) + '</div>';
  if (row.bringNote && (st.kind === 'blue' || st.kind === 'amber' || st.kind === 'green')) h += '<div class="tr-bring">' + E(T('tr_bring')) + ': ' + E(row.bringNote) + '</div>';
  // "I'm in the car": once the driver pressed Start, or from the pickup time if the driver forgot.
  if (onWay || st.kind === 'green' || st.kind === 'red') h += '<button type="button" class="fa-big fa-wide tr-act" data-act="incar">' + faIco('sedan') + '<span>' + E(T('tr_in_car')) + '</span></button>';
  if (st.kind === 'picked') h += '<div class="tr-count">' + E(T('tr_in_car_at', { t: trHM(row.inCarAt) })) + '</div>';
  if (st.kind === 'dropped') h += '<div class="tr-count">' + E(T('tr_dropped_at', { t: trHM(row.droppedAt) })) + '</div>';
  if (row.notYourFault) h += '<div class="tr-nf">' + E(T('tr_not_fault')) + '</div>';
  return h + '</div>';
}

// The driver's own card on Today: Start, who is in the car, who needs a drop-off.
// It stays while someone is still to be picked up, a drop-off waits, or a late reason is due.
function trDriverCardsHtml() {
  if (!trDrv || !trDrv.rows) return '';
  const today = bahrainToday(), now = Date.now(), E = faE, T = faT;
  let h = '';
  trDrv.rows.forEach(row => {
    if (row.cancelled || row.date > bahrainTomorrow()) return;
    const crew = row.crew || [];
    const boarding = crew.some(c => row.passengers.indexOf(c.person) !== -1 && !c.inCarAt);
    const drops = crew.filter(c => c.dropWaiting);
    const lateDue = row.lateMin !== null && row.lateMin > trLimit() && !row.lateStatus;
    if (!boarding && !drops.length && !lateDue) return;
    const st = trState({ date: row.date, time: row.time }, now, today, false, trLimit(), true);
    h += '<div class="tr-card tr-' + (drops.length ? 'drop' : boarding ? st.kind : 'picked') + ' tr-drvcard" data-tid="' + E(row.transportId) + '" role="status">' +
      '<div class="tr-head">' + faIco('sedan') + '<b>' + E(T('tr_drv_card')) + '</b>' + (row.date !== today ? '<span class="tr-day">' + E(T('tr_tomorrow')) + '</span>' : '') + '</div>' +
      '<div class="tr-big">' + E(T('tr_pickup_time')) + ' ' + E(row.time) + '</div>';
    if (boarding) {
      if (row.tripStartedAt) h += '<div class="tr-way">' + faIco('sedan') + '<span>' + E(T('tr_started', { t: trHM(row.tripStartedAt) })) + '</span></div>';
      else if (st.kind === 'blue' || st.kind === 'amber') h += '<div class="tr-count">' + E(trInText(st.mins)) + '</div>';
      else if (st.kind === 'green') h += '<div class="tr-count">' + E(T('tr_now')) + '</div>';
      else h += '<div class="tr-count">' + E(T('tr_late_n', { n: st.late })) + '</div>';
    }
    h += trPeopleHtml(row, false);
    if (row.driverStatus === 'Pending' && !row.pickedUpAt) h += '<div class="tr-acc-need">' + E(T('tr_acc_need', { t: row.time })) + '</div><button type="button" class="fa-big fa-wide tr-dact" data-act="accept">' + faIco('yes') + '<span>' + E(T('tr_accept')) + '</span></button>';
    if (boarding && !row.tripStartedAt && row.date === today) h += '<button type="button" class="fa-big fa-wide tr-dact" data-act="start">' + faIco('sedan') + '<span>' + E(T('tr_start')) + '</span></button>';
    if (lateDue) h += '<button type="button" class="fa-big fa-wide tr-dact" data-act="late">' + faIco('clock') + '<span>' + E(T('tr_late_q', { n: row.lateMin })) + '</span></button>';
    h += '</div>';
  });
  return h;
}

function trHistoryHtml() {
  const hist = (trMine && trMine.history) || [];
  if (!hist.length) return '';
  return '<div class="tr-hist"><b>' + faE(faT('tr_hist')) + '</b>' + hist.slice(-3).map(x =>
    '<div class="tr-hist-row">' + faE(x.date) + ' · ' + faE(faT('tr_r_' + x.late.reason) || x.late.reason) + ' · ' + x.late.min + ' min · ' + faE(faT('tr_selfok')) + '</div>').join('') + '</div>';
}

function trRenderCard() {
  const box = document.getElementById('faTransportCard');
  if (!box) return;
  if (!faSession || !faIsTech()) { box.innerHTML = ''; return; }
  const html = trDriverCardsHtml() + trCardsHtml() + trHistoryHtml();
  trAlerts();
  if (box.dataset.sig === html) return;           // nothing changed: do not touch the page
  box.dataset.sig = html;
  box.innerHTML = html;
  box.querySelectorAll('.tr-act').forEach(b => b.onclick = () => trCrewAct(b.dataset.act, b.closest('.tr-card').dataset.tid));
  box.querySelectorAll('.tr-dact').forEach(b => b.onclick = () => trDriverAct(b.dataset.act, b.closest('.tr-card').dataset.tid));
}

async function trCrewAct(act, tid) {
  const row = trMine && trMine.upcoming.find(x => x.transportId === tid);
  if (!row) return;
  const action = act === 'incar' ? 'fa_transport_inCar' : 'fa_transport_dropped';
  trLocalSet(tid, act === 'incar' ? 'inCarAt' : 'droppedAt');
  trRenderCard();
  await trQueue(action, { transportId: tid });
  setTimeout(trLoadMine, 5000);
}

// A late start that follows a late pickup is not the technician's fault: Today does not ask for a reason.
function trNotFault() {
  if (!trMine || !trMine.upcoming) return false;
  const today = bahrainToday(), limit = trLimit();
  return trMine.upcoming.some(r => r.date === today && !r.cancelled && r.pickupLateMin !== null && r.pickupLateMin !== undefined && r.pickupLateMin > limit);
}

// ======================================================
// Driver screen (3d) and the Transport tab
// ======================================================
function transportShow() {
  const el = document.getElementById('transportApp');
  if (!el || !faSession) return;
  el.innerHTML = '<div id="trAdminBox"></div><div id="trDriverBox"></div><div id="trLinksBox"></div><div id="pushAdminBox"></div>';
  if (faIsAdmin()) { trLoadAdmin(); }
  if (faIsTech() || trIsDriver) trLoadDriver();
  if (faIsAdmin()) { trRenderLinks(); if (typeof pushAdminRender === 'function') pushAdminRender(); }
}

async function trLoadDriver() {
  const box = document.getElementById('trDriverBox');
  if (!box) return;
  if (trDrv) trRenderDriver();
  else box.innerHTML = '<p class="hint">' + faE(faT('tr_loading')) + '</p>';
  try { trDrv = await trCall('fa_transport_driver'); } catch (e) { if (!trDrv) { box.innerHTML = '<p class="hint">' + faE(navigator.onLine ? faErrMsg({ code: 'ERROR' }) : faT('offline')) + '</p>'; return; } }
  trRenderDriver();
}

// Who is in the car / waiting / needs a drop-off. The admin also gets correction buttons.
function trPeopleHtml(r, admin) {
  const E = faE, T = faT;
  return '<div class="tr-people" data-tid="' + E(r.transportId) + '">' + (r.crew || []).filter(c => r.passengers.indexOf(c.person) !== -1).map(c => {
    const state = c.dropWaiting ? T('tr_drop_need', { name: c.person, site: c.dropSite }) : c.droppedAt ? T('tr_dropped_at', { t: trHM(c.droppedAt) }) :
      c.inCarAt ? T('tr_in_car_at', { t: trHM(c.inCarAt) }) : T('tr_waiting');
    const fix = (what, key) => '<button type="button" class="tr-fix" data-w="' + what + '" data-p="' + E(c.person) + '">' + E(T(key)) + '</button>';
    return '<div class="tr-person' + (c.dropWaiting ? ' tr-person-drop' : c.inCarAt ? ' tr-person-in' : '') + '">' + faIco(c.dropWaiting ? 'pin' : c.inCarAt ? 'yes' : 'clock') +
      '<b>' + E(c.person) + '</b><span>' + E(state) + '</span>' +
      (admin && !r.cancelled ? (c.dropWaiting ? fix('dropped', 'tr_fix_dropped') + fix('noDrop', 'tr_fix_nodrop') : !c.inCarAt && r.date <= bahrainToday() ? fix('inCar', 'tr_fix_incar') : '') : '') + '</div>';
  }).join('') + '</div>';
}

function trRowHtml(r, admin) {
  const E = faE, T = faT;
  const place = '<div class="tr-line">' + faIco('pin') + '<span>' + E(r.place) + '</span></div>';
  const people = r.cancelled ? '<div class="tr-line">' + faIco('workers') + '<span>' + E(r.passengers.join(', ')) + '</span></div>' : trPeopleHtml(r, admin);
  const car = r.car ? '<div class="tr-line">' + faIco('sedan') + '<span>' + E(r.car) + '</span></div>' : '';
  const bring = r.bringNote ? '<div class="tr-line">' + faIco('note') + '<span>' + E(T('tr_bring')) + ': ' + E(r.bringNote) + '</span></div>' : '';
  const late = r.lateMin !== null && r.lateMin > trLimit() ? '<span class="tr-chip tr-chip-late">' + E(T('tr_late_min', { n: r.lateMin })) + '</span>' : '';
  return '<div class="tr-row' + (r.cancelled ? ' tr-row-off' : '') + '" data-tid="' + E(r.transportId) + '">' +
    '<div class="tr-row-head"><b class="tr-time">' + E(r.time) + '</b><span class="tr-pid">' + E(r.projectId) + '</span>' +
    '<span class="tr-chip tr-chip-' + E(r.status) + '">' + E(T('tr_status_' + r.status) || r.status) + '</span>' + late +
    (r.tripStartedAt && !r.cancelled ? '<span class="tr-chip tr-chip-OnWay">' + E(T('tr_started', { t: trHM(r.tripStartedAt) })) + '</span>' : '') +
    (r.driverStatus && !r.cancelled && !r.pickedUpAt ? '<span class="tr-chip tr-chip-acc-' + E(r.driverStatus) + '">' + E(r.driverStatus === 'Pending' ? T('tr_acc_pending') : T('tr_acc_ok')) + '</span>' : '') + '</div>' +
    (admin ? '<div class="tr-line">' + faIco('user') + '<span>' + E(T('tr_driver')) + ': ' + E(r.driver) + '</span></div>' : '') +
    place + people + car + bring + '</div>';
}

function trRenderDriver() {
  const box = document.getElementById('trDriverBox');
  if (!box || !trDrv) return;
  const today = bahrainToday();
  const rows = trDrv.rows;
  let h = '<h3 class="tr-h">' + faIco('transport') + '<span>' + faE(faT('tr_drv_title')) + '</span></h3>';
  if (!rows.length) h += '<p class="hint">' + faE(faT('tr_none')) + '</p>';
  rows.forEach(r => {
    const day = r.date === today ? faT('tr_today') : (r.date === bahrainTomorrow() ? faT('tr_tomorrow') : r.date);
    h += '<div class="tr-daylabel">' + faE(day) + '</div>' + trRowHtml(r, false);
    if (!r.cancelled) {
      h += '<div class="tr-btns" data-tid="' + faE(r.transportId) + '">';
      if (r.driverStatus === 'Pending' && !r.pickedUpAt) h += '<button type="button" class="fa-big tr-d tr-d-accept" data-d="accept">' + faIco('yes') + '<span>' + faE(faT('tr_accept')) + '</span></button>';
      if (!r.tripStartedAt && r.date === today) h += '<button type="button" class="fa-big tr-d" data-d="start">' + faIco('sedan') + '<span>' + faE(faT('tr_start')) + '</span></button>';
      if (!r.pickedUpAt) h += '<button type="button" class="fa-big tr-d" data-d="chg"' + (r.pendingChange ? ' disabled' : '') + '>' + faIco('retry') + '<span>' + faE(faT('tr_req_change')) + '</span></button>';
      if (r.lateMin !== null && r.lateMin > trLimit() && !r.lateStatus) h += '<button type="button" class="fa-big tr-d" data-d="late">' + faIco('clock') + '<span>' + faE(faT('tr_late_q', { n: r.lateMin })) + '</span></button>';
      h += '</div>';
      if (r.pendingChange) h += '<div class="tr-pend">' + faE(faT('tr_pending_change', { t: r.pendingChange.newTime })) + '</div>';
    }
  });
  box.innerHTML = h;
  box.querySelectorAll('.tr-d').forEach(b => b.onclick = () => trDriverAct(b.dataset.d, b.parentNode.dataset.tid));
}

async function trDriverAct(act, tid) {
  const row = trDrv && trDrv.rows.find(x => x.transportId === tid);
  if (!row) return;
  if (act === 'accept') {
    row.driverStatus = 'Accepted'; row.acceptedAt = bahrainToday() + ' ' + bahrainNowHHMM();   // shows at once; the waiting list sends it
    trRenderDriver(); trRenderCard();
    await trQueue('fa_transport_accept', { transportId: tid });
    setTimeout(trLoadDriver, 4000);
    return;
  }
  if (act === 'start') {
    if (!(await faConfirm(faIco('sedan'), faT('tr_start_q')))) return;
    await trQueue('fa_transport_start', { transportId: tid });
    row.tripStartedAt = bahrainToday() + ' ' + bahrainNowHHMM(); row.driverStatus = 'Accepted';
    trRenderDriver(); trRenderCard();
    setTimeout(trLoadDriver, 5000);
    return;
  }
  if (act === 'chg') trChangeSheet(row);
  if (act === 'late') trLateSheet(row);
}

// Request change: new time + reason. Nothing changes until the admin approves.
function trChangeSheet(row) {
  const E = faE, T = faT;
  const m = faOpenModal('<h3>' + faIco('retry') + ' ' + E(T('tr_req_change')) + '</h3>' +
    '<label class="tr-lbl">' + E(T('tr_new_time')) + '<input type="time" id="trNewTime" value="' + E(row.time) + '" class="tr-in"></label>' +
    '<label class="tr-lbl">' + E(T('tr_why')) + '<input type="text" id="trWhy" maxlength="200" class="tr-in" autocomplete="off"></label>' +
    '<div class="fa-modal-btns"><button class="fa-big tr-go" disabled>' + faIco('send') + '<span>' + E(T('send')) + '</span></button>' +
    '<button class="fa-big tr-no">' + faIco('cancel') + '<span>' + E(T('cancel')) + '</span></button></div>', 'fa-sheet');
  const go = m.querySelector('.tr-go'), t = m.querySelector('#trNewTime'), w = m.querySelector('#trWhy');
  const chk = () => { go.disabled = !(t.value && t.value !== row.time && w.value.trim()); };
  t.oninput = w.oninput = chk;
  m.querySelector('.tr-no').onclick = () => faCloseModal(m);
  go.onclick = async () => {
    go.disabled = true;
    try { await trCall('fa_transport_change', { transportId: row.transportId, newTime: t.value, reason: w.value.trim(), clientId: faUid() }); faCloseModal(m); faToast(T('tr_saved')); trLoadDriver(); }
    catch (e) { trFail(e); go.disabled = false; }
  };
}

// Late reason (over the limit): one tap + an optional photo. Goes to the admin.
function trLateSheet(row) {
  const E = faE, T = faT;
  let photo = null;
  const m = faOpenModal('<h3>' + faIco('clock') + ' ' + E(T('tr_late_q', { n: row.lateMin })) + '</h3>' +
    '<div class="fa-reasons tr-reasons">' + ['traffic', 'car', 'waiting', 'other'].map(k =>
      '<button type="button" class="tr-reason" data-r="' + k + '">' + E(T('tr_r_' + k)) + '</button>').join('') + '</div>' +
    '<button type="button" class="fa-big fa-wide tr-photo">' + faIco('photo') + '<span>' + E(T('tr_add_photo')) + '</span></button>' +
    '<div class="tr-photo-ok" style="display:none">' + E(T('tr_photo_added')) + '</div>' +
    '<div class="fa-modal-btns"><button class="fa-big tr-no">' + faIco('cancel') + '<span>' + E(T('cancel')) + '</span></button></div>', 'fa-sheet');
  m.querySelector('.tr-no').onclick = () => faCloseModal(m);
  m.querySelector('.tr-photo').onclick = async () => { const p = await faPickPhoto(); if (p) { photo = p; m.querySelector('.tr-photo-ok').style.display = ''; } };
  m.querySelectorAll('.tr-reason').forEach(b => b.onclick = async () => {
    faCloseModal(m);
    await trQueue('fa_transport_late', { transportId: row.transportId, reason: b.dataset.r, files: photo ? [photo] : [] });
    row.lateStatus = 'PENDING'; trRenderDriver(); faToast(T('tr_late_sent'));
  });
}

// ======================================================
// Admin (3b)
// ======================================================
async function trLoadAdmin() {
  const box = document.getElementById('trAdminBox');
  if (!box) return;
  box.innerHTML = '<p class="hint">' + faE(faT('tr_loading')) + '</p>';
  try { trAdm = await trCall('fa_admin_transportList', { from: bahrainToday(), to: new Date(new Date(bahrainToday() + 'T12:00:00Z').getTime() + 7 * 864e5).toISOString().slice(0, 10) }); }
  catch (e) { box.innerHTML = '<p class="hint">' + faE(navigator.onLine ? faErrMsg({ code: 'ERROR' }) : faT('offline')) + '</p><button type="button" class="fa-big tr-retry">' + faIco('retry') + '<span>' + faE(faT('retry')) + '</span></button>'; const b = box.querySelector('.tr-retry'); if (b) b.onclick = trLoadAdmin; return; }
  trRenderAdmin();
}

function trRenderAdmin() {
  const box = document.getElementById('trAdminBox');
  if (!box || !trAdm) return;
  const E = faE, T = faT;
  let h = '<h3 class="tr-h">' + faIco('transport') + '<span>' + E(T('tr_adm_title')) + '</span></h3>' +
    '<button type="button" class="fa-big fa-wide tr-new">' + faIco('add') + '<span>' + E(T('tr_new')) + '</span></button>';
  if (trAdm.changes.length || trAdm.lates.length) {
    h += '<div class="tr-inbox"><b>' + E(T('tr_inbox')) + '</b>';
    trAdm.changes.forEach(c => {
      h += '<div class="tr-req" data-rid="' + E(c.requestId) + '"><div><b>' + E(c.driver) + '</b>: ' + E(c.oldTime) + ' &rarr; <b>' + E(c.newTime) + '</b></div><div class="tr-why">' + E(c.reason) + '</div>' +
        '<div class="tr-btns"><button type="button" class="fa-big tr-dec" data-k="chg" data-s="APPROVED">' + faIco('yes') + '<span>' + E(T('tr_approve')) + '</span></button>' +
        '<button type="button" class="fa-big tr-dec" data-k="chg" data-s="REJECTED">' + faIco('no') + '<span>' + E(T('tr_reject')) + '</span></button></div></div>';
    });
    trAdm.lates.forEach(l => {
      h += '<div class="tr-req" data-tid="' + E(l.transportId) + '"><div><b>' + E(l.driver) + '</b> · ' + E(l.date) + ' ' + E(l.time) + ' · ' + E(T('tr_late_min', { n: l.lateMin })) + '</div>' +
        '<div class="tr-why">' + E(T('tr_r_' + l.lateReason) || l.lateReason) + (l.lateNote ? ' – ' + E(l.lateNote) : '') +
        (l.latePhotoUrl ? ' <a class="dl-file" href="' + E(String(l.latePhotoUrl).split('\n')[0]) + '" target="_blank" rel="noopener">' + faIco('photo') + '</a>' : '') + '</div>' +
        '<div class="tr-btns"><button type="button" class="fa-big tr-dec" data-k="late" data-s="APPROVED">' + faIco('yes') + '<span>' + E(T('tr_approve')) + '</span></button>' +
        '<button type="button" class="fa-big tr-dec" data-k="late" data-s="REJECTED">' + faIco('no') + '<span>' + E(T('tr_reject')) + '</span></button></div></div>';
    });
    h += '</div>';
  }
  h += '<h4 class="tr-h2">' + E(T('tr_next7')) + '</h4>';
  if (!trAdm.rows.length) h += '<p class="hint">' + E(T('tr_none_adm')) + '</p>';
  let day = '';
  trAdm.rows.forEach(r => {
    if (r.date !== day) { day = r.date; h += '<div class="tr-daylabel">' + E(day === bahrainToday() ? T('tr_today') + ' · ' + day : day) + '</div>'; }
    h += trRowHtml(r, true);
    if (r.edited || r.check) h += '<div class="ed-btns ed-pk">' + (typeof edChips === 'function' ? edChips(r) : '') + (typeof edBtn === 'function' ? edBtn('hist', 'doc', T('ed_history'), 'data-table="Transport" data-id="' + E(r.transportId) + '"') : '') + '</div>';
    if (!r.cancelled) h += '<div class="tr-btns" data-tid="' + E(r.transportId) + '"><button type="button" class="fa-big tr-a" data-a="edit">' + faIco('note') + '<span>' + E(T('tr_edit')) + '</span></button>' +
      '<button type="button" class="fa-big tr-a" data-a="cancel">' + faIco('cancel') + '<span>' + E(T('tr_cancel_pick')) + '</span></button></div>';
  });
  box.innerHTML = h;
  box.querySelectorAll('.tr-fix').forEach(b => b.onclick = () => trFixSheet(b.closest('.tr-people').dataset.tid, b.dataset.p, b.dataset.w, b.textContent));
  box.querySelector('.tr-new').onclick = () => trForm(null);
  box.querySelectorAll('.tr-a').forEach(b => b.onclick = () => {
    const row = trAdm.rows.find(x => x.transportId === b.parentNode.dataset.tid);
    if (b.dataset.a === 'edit') trForm(row); else trCancel(row);
  });
  box.querySelectorAll('.tr-dec').forEach(b => b.onclick = async () => {
    const wrap = b.closest('.tr-req');
    b.disabled = true;
    try {
      if (b.dataset.k === 'chg') await trCall('fa_admin_transportChangeDecide', { requestId: wrap.dataset.rid, status: b.dataset.s });
      else await trCall('fa_admin_transportLateDecide', { transportId: wrap.dataset.tid, status: b.dataset.s });
      faToast(T('tr_saved')); trLoadAdmin();
    } catch (e) { trFail(e); b.disabled = false; }
  });
}

// Admin correction for one person (dead phone, wrong Finish): a reason is required.
function trFixSheet(tid, person, what, label) {
  const E = faE, T = faT;
  const m = faOpenModal('<h3>' + faIco('note') + ' ' + E(person) + ' · ' + E(label) + '</h3>' +
    '<label class="tr-lbl">' + E(T('tr_fix_why')) + '<input type="text" class="tr-in tr-fix-why" maxlength="200" autocomplete="off"></label>' +
    '<div class="fa-modal-btns"><button class="fa-big tr-go" disabled>' + faIco('yes') + '<span>' + E(label) + '</span></button>' +
    '<button class="fa-big tr-no">' + faIco('cancel') + '<span>' + E(T('cancel')) + '</span></button></div>', 'fa-sheet');
  const go = m.querySelector('.tr-go'), why = m.querySelector('.tr-fix-why'), clientId = faUid();
  why.oninput = () => { go.disabled = why.value.trim().length < 5; };
  m.querySelector('.tr-no').onclick = () => faCloseModal(m);
  go.onclick = async () => {
    go.disabled = true;
    try { await trCall('fa_admin_tripFix', { transportId: tid, person: person, what: what, reason: why.value.trim(), clientId: clientId }); faCloseModal(m); faToast(T('tr_saved')); trLoadAdmin(); }
    catch (e) { trFail(e); go.disabled = false; }
  };
}

async function trCancel(row) {
  if (!row || !(await faConfirm(faIco('cancel'), faT('tr_cancel_q')))) return;
  try { await trCall('fa_admin_transportCancel', { transportId: row.transportId }); faToast(faT('tr_saved')); trLoadAdmin(); } catch (e) { trFail(e); }
}

// New / edit pickup. Place: AITEK Store, Accommodation or free text.
function trForm(row) {
  if (row && typeof edPickupOpen === 'function') return edPickupOpen(row, () => trLoadAdmin());
  const E = faE, T = faT;
  const people = (typeof faUsers !== 'undefined' ? faUsers : []).filter(u => u.role !== 'admin');
  const names = people.map(u => u.name);
  const projects = (window._faProjects || []);
  const lateInDay = Number(bahrainNowHHMM().slice(0, 2)) >= 12;
  const date = row ? row.date : (lateInDay ? bahrainTomorrow() : bahrainToday());
  const placeKind = !row ? 'store' : (row.place === 'AITEK Store' ? 'store' : row.place === 'Accommodation' ? 'accom' : 'other');
  const driver = row ? row.driver : (names.indexOf('Mubeen') !== -1 ? 'Mubeen' : (names[0] || ''));
  const pax = row ? row.passengers : [];
  const m = faOpenModal('<h3>' + faIco('transport') + ' ' + E(row ? T('tr_edit') : T('tr_new')) + '</h3><div class="tr-form">' +
    '<label class="tr-lbl">' + E(T('tr_date')) + '<input type="date" id="trfDate" class="tr-in" value="' + E(date) + '"></label>' +
    '<label class="tr-lbl">' + E(T('tr_time')) + '<input type="time" id="trfTime" class="tr-in" value="' + E(row ? row.time : '07:30') + '"></label>' +
    '<label class="tr-lbl">' + E(T('tr_project')) + '<select id="trfProj" class="tr-in"><option value=""></option>' + projects.map(p => '<option value="' + E(p.projectId) + '"' + (row && row.projectId === p.projectId ? ' selected' : '') + '>' +
      E(p.projectId + ' · ' + faShortName(p.projectId, p.name)) + '</option>').join('') + '</select></label>' +
    '<div class="tr-lbl">' + E(T('tr_place_l')) + '<div class="tr-seg">' + [['store', 'tr_pl_store'], ['accom', 'tr_pl_accom'], ['other', 'tr_pl_other']].map(([k, key]) =>
      '<label class="tr-opt"><input type="radio" name="trfPlace" value="' + k + '"' + (placeKind === k ? ' checked' : '') + '><span>' + E(T(key)) + '</span></label>').join('') + '</div>' +
      '<input type="text" id="trfPlaceTxt" class="tr-in" maxlength="120" autocomplete="off" value="' + E(placeKind === 'other' && row ? row.place : '') + '"' + (placeKind === 'other' ? '' : ' style="display:none"') + '></div>' +
    '<label class="tr-lbl">' + E(T('tr_driver_l')) + '<select id="trfDriver" class="tr-in">' + names.map(n => '<option' + (n === driver ? ' selected' : '') + '>' + E(n) + '</option>').join('') + '</select></label>' +
    '<div class="tr-lbl">' + E(T('tr_people_l')) + '<div class="tr-pax">' + names.map(n => '<label class="tr-opt"><input type="checkbox" class="trfPax" value="' + E(n) + '"' + (pax.indexOf(n) !== -1 ? ' checked' : '') + '><span>' + E(n) + '</span></label>').join('') + '</div></div>' +
    '<label class="tr-lbl">' + E(T('tr_bring_l')) + '<input type="text" id="trfBring" class="tr-in" maxlength="300" autocomplete="off" value="' + E(row ? row.bringNote : '') + '"></label>' +
    '<label class="tr-lbl">' + E(T('tr_car_l')) + '<input type="text" id="trfCar" class="tr-in" maxlength="60" autocomplete="off" value="' + E(row ? row.car : '') + '"></label></div>' +
    '<div class="fa-modal-btns"><button class="fa-big tr-go">' + faIco('save') + '<span>' + E(T('tr_save')) + '</span></button>' +
    '<button class="fa-big tr-no">' + faIco('cancel') + '<span>' + E(T('cancel')) + '</span></button></div>', 'fa-sheet tr-sheet');
  const q = (s) => m.querySelector(s);
  m.querySelectorAll('input[name="trfPlace"]').forEach(r => r.onchange = () => { q('#trfPlaceTxt').style.display = r.value === 'other' && r.checked ? '' : 'none'; });
  q('.tr-no').onclick = () => faCloseModal(m);
  q('.tr-go').onclick = async () => {
    const kind = (m.querySelector('input[name="trfPlace"]:checked') || {}).value || 'store';
    const place = kind === 'store' ? 'AITEK Store' : kind === 'accom' ? 'Accommodation' : q('#trfPlaceTxt').value.trim();
    const body = { date: q('#trfDate').value, time: q('#trfTime').value, projectId: q('#trfProj').value, place: place, driver: q('#trfDriver').value,
      passengers: [...m.querySelectorAll('.trfPax:checked')].map(x => x.value).filter(n => n !== q('#trfDriver').value), bringNote: q('#trfBring').value.trim(), car: q('#trfCar').value.trim() };
    if (row) body.transportId = row.transportId; else body.clientId = faUid();
    const go = q('.tr-go'); go.disabled = true;
    try { await trCall('fa_admin_transportSave', body); faCloseModal(m); faToast(T('tr_saved')); trLoadAdmin(); }
    catch (e) { trFail(e); go.disabled = false; }
  };
}

// ======================================================
// Calendar links (3e)
// ======================================================
async function trRenderLinks() {
  const box = document.getElementById('trLinksBox');
  if (!box) return;
  const E = faE, T = faT;
  try { trLinksData = await trCall('fa_admin_transportLinks'); } catch (e) { box.innerHTML = ''; return; }
  const d = trLinksData;
  box.innerHTML = '<h4 class="tr-h2">' + E(T('tr_cal_title')) + '</h4>' +
    '<div class="tr-links-note">' + E(T('tr_cal_name', { n: d.calendarName })) + '<br>' + E(d.guestsOn ? T('tr_guests_on') : T('tr_guests_off')) + '</div>' +
    d.people.map(p => '<div class="tr-link"><span>' + E(p.name) + '</span><span class="tr-chip ' + (p.linked ? 'tr-chip-ok' : 'tr-chip-no') + '">' + E(p.linked ? T('tr_linked') : T('tr_not_linked')) + '</span></div>').join('') +
    '<button type="button" class="fa-big fa-wide tr-invite">' + faIco('send') + '<span>' + E(T('tr_test_invite')) + '</span></button>' +
    '<p class="hint">' + E(T('tr_reminder_note')) + '</p>';
  box.querySelector('.tr-invite').onclick = async (ev) => {
    const b = ev.currentTarget; b.disabled = true;
    try { const r = await trCall('fa_admin_transportTestInvite'); faToast(T('tr_test_sent', { a: r.sentTo })); } catch (e) { trFail(e); }
    b.disabled = false;
  };
}

// Optional photo with a late reason on site (Today): one more tap, never required.
// Resolves with the photo, null (send without) or false (cancelled).
function trDelayPhotoAsk() {
  return new Promise(resolve => {
    const E = faE, T = faT;
    let photo = null;
    const m = faOpenModal('<h3>' + faIco('photo') + ' ' + E(T('tr_add_photo')) + '</h3>' +
      '<button type="button" class="fa-big fa-wide tr-photo">' + faIco('photo') + '<span>' + E(T('photo')) + '</span></button>' +
      '<div class="tr-photo-ok" style="display:none">' + E(T('tr_photo_added')) + '</div>' +
      '<div class="fa-modal-btns"><button class="fa-big tr-go">' + faIco('send') + '<span>' + E(T('send')) + '</span></button>' +
      '<button class="fa-big tr-no">' + faIco('cancel') + '<span>' + E(T('cancel')) + '</span></button></div>', 'fa-sheet');
    m.querySelector('.tr-photo').onclick = async () => { const p = await faPickPhoto(); if (p) { photo = p; m.querySelector('.tr-photo-ok').style.display = ''; } };
    m.querySelector('.tr-go').onclick = () => { faCloseModal(m); resolve(photo); };
    m.querySelector('.tr-no').onclick = () => { faCloseModal(m); resolve(false); };
  });
}
