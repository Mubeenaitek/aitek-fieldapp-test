// ======================================================
// PUSH (phone alerts): the permission screen, the iPhone guide, turning alerts on / off, and the admin screen.
// Server: Push.js. The alert text carries no place and no car. Nothing is asked of the phone before the
// explanation screen has been read. No raw errors are ever shown. No emoji: icons come from icons.js.
// ======================================================
let pushCfg = null;
const PUSH_SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';

function pushIsIos() { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function pushStandalone() { return !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)); }
function pushSupported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
function pushKey(k) { return faStoreKey('fa_push_' + k); }
function pushOn() { return pushSupported() && Notification.permission === 'granted' && !!localStorage.getItem(pushKey('token')); }

async function pushInit() {
  if (!faSession) return;
  try { const r = await callAPI('fa_push_config'); pushCfg = r && r.success ? r : { enabled: false }; } catch (e) { pushCfg = { enabled: false }; }
  pushRenderCard();
  if (pushCfg.enabled && pushOn()) pushRefresh();   // quietly renews the phone's registration (last seen, new token)
}

function pushRenderCard() {
  const box = document.getElementById('faPushCard');
  if (!box) return;
  if (!faSession || !pushCfg || !pushCfg.enabled || !pushSupported() && !pushIsIos()) { box.innerHTML = ''; box.dataset.sig = ''; return; }
  const later = Number(localStorage.getItem(pushKey('later')) || 0) > Date.now();
  let h = '';
  if (pushOn()) h = '<div class="push-card push-ok">' + faIco('alarm') + '<span>' + faE(faT('push_on')) + '</span><button type="button" class="push-off">' + faE(faT('push_off_btn')) + '</button></div>';
  else if (!later) h = '<button type="button" class="push-card push-ask">' + faIco('alarm') + '<span><b>' + faE(faT('push_card_title')) + '</b><small>' + faE(faT('push_card_sub')) + '</small></span></button>';
  if (box.dataset.sig === h) return;
  box.dataset.sig = h; box.innerHTML = h;
  const ask = box.querySelector('.push-ask'); if (ask) ask.onclick = pushWhySheet;
  const off = box.querySelector('.push-off'); if (off) off.onclick = pushTurnOff;
}

// The explanation comes first. The phone's own permission box only appears after "Allow alerts".
function pushWhySheet() {
  const E = faE, T = faT;
  if (pushIsIos() && !pushStandalone()) return pushIosSheet();
  if (pushSupported() && Notification.permission === 'denied') return pushBlockedSheet();
  const m = faOpenModal('<h3>' + faIco('alarm') + ' ' + E(T('push_why_title')) + '</h3><p class="push-p">' + E(T('push_why_1')) + '</p><p class="push-p">' + E(T('push_why_2')) + '</p>' +
    '<div class="fa-modal-btns"><button class="fa-big push-allow">' + faIco('yes') + '<span>' + E(T('push_allow')) + '</span></button>' +
    '<button class="fa-big push-later">' + faIco('cancel') + '<span>' + E(T('push_later')) + '</span></button></div>', 'fa-sheet');
  m.querySelector('.push-later').onclick = () => { localStorage.setItem(pushKey('later'), String(Date.now() + 864e5)); faCloseModal(m); pushRenderCard(); };
  m.querySelector('.push-allow').onclick = async (ev) => {
    ev.currentTarget.disabled = true;
    const ok = await pushTurnOn();
    faCloseModal(m);
    if (ok === 'denied') pushBlockedSheet(); else if (ok) faToast(T('push_done')); else faToast(T('push_err'), 'bad');
    pushRenderCard();
  };
}

function pushIosSheet() {
  const E = faE, T = faT;
  const m = faOpenModal('<h3>' + faIco('alarm') + ' ' + E(T('push_ios_title')) + '</h3><ol class="push-steps">' +
    [1, 2, 3, 4].map(n => '<li><span class="push-n">' + n + '</span><span>' + E(T('push_ios_' + n)) + '</span></li>').join('') + '</ol>' +
    '<div class="fa-modal-btns"><button class="fa-big push-ok-btn">' + faIco('yes') + '<span>' + E(T('pt_ok')) + '</span></button></div>', 'fa-sheet');
  m.querySelector('.push-ok-btn').onclick = () => faCloseModal(m);
}
function pushBlockedSheet() {
  const m = faOpenModal('<h3>' + faIco('alarm') + ' ' + faE(faT('push_blocked_title')) + '</h3><p class="push-p">' + faE(faT('push_blocked')) + '</p>' +
    '<div class="fa-modal-btns"><button class="fa-big push-ok-btn">' + faIco('yes') + '<span>' + faE(faT('pt_ok')) + '</span></button></div>', 'fa-sheet');
  m.querySelector('.push-ok-btn').onclick = () => faCloseModal(m);
}

function pushLoadScript(src) {
  return new Promise((res, rej) => { if ([...document.scripts].some(s => s.src === src)) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('sdk')); document.head.appendChild(s); });
}
// Gets this phone's alert address from Firebase (needs the service worker) and gives it to the server.
async function pushGetToken() {
  await pushLoadScript(PUSH_SDK + 'firebase-app-compat.js'); await pushLoadScript(PUSH_SDK + 'firebase-messaging-compat.js');
  if (!firebase.apps.length) firebase.initializeApp(pushCfg.config);
  const reg = await navigator.serviceWorker.register('sw.js');
  await navigator.serviceWorker.ready;
  return firebase.messaging().getToken({ vapidKey: pushCfg.vapidKey, serviceWorkerRegistration: reg });
}
async function pushRegister(token) {
  const platform = pushIsIos() ? 'ios' : (/Android/.test(navigator.userAgent) ? 'android' : 'desktop');
  const r = await callAPI('fa_push_register', { body: { fcm: token, platform: platform } });
  return !!(r && r.success);
}
// true = on, 'denied' = the person said no, false = a problem (a plain message is shown by the caller)
async function pushTurnOn() {
  try {
    const p = await Notification.requestPermission();
    if (p !== 'granted') return p === 'denied' ? 'denied' : false;
    const token = await pushGetToken();
    if (!token || !(await pushRegister(token))) return false;
    localStorage.setItem(pushKey('token'), token); localStorage.removeItem(pushKey('later'));
    return true;
  } catch (e) { return false; }
}
async function pushRefresh() {
  try { const t = await pushGetToken(); if (t) { await pushRegister(t); localStorage.setItem(pushKey('token'), t); } } catch (e) { /* quiet */ }
}
async function pushTurnOff() {
  try { await callAPI('fa_push_unregister', { body: { fcm: localStorage.getItem(pushKey('token')) || '' } }); } catch (e) { /* the phone side below still goes off */ }
  localStorage.removeItem(pushKey('token'));
  pushRenderCard();
}

// ---------- admin: who has alerts on, Send test notification ----------
async function pushAdminRender() {
  const box = document.getElementById('pushAdminBox');
  if (!box) return;
  const E = faE, T = faT;
  box.innerHTML = '<p class="hint">' + E(T('tr_loading')) + '</p>';
  let st;
  try { st = await callAPI('fa_admin_push_status'); if (!st || !st.success) throw new Error('x'); }
  catch (e) { box.innerHTML = '<p class="hint">' + E(navigator.onLine ? faErrMsg({ code: 'ERROR' }) : T('offline')) + '</p>'; return; }
  let h = '<h4 class="tr-h2">' + faIco('alarm') + ' ' + E(T('push_adm_title')) + '</h4>';
  if (!st.enabled) h += '<p class="hint push-off-msg">' + E(T('push_adm_off')) + '</p><ul class="push-missing">' + st.missing.map(x => '<li>' + E(x) + '</li>').join('') + '</ul>';
  else h += '<div class="push-adm"><button type="button" class="fa-big push-test">' + faIco('send') + '<span>' + E(T('push_adm_test')) + '</span></button></div>';
  h += '<div class="push-who"><b>' + E(T('push_adm_who')) + '</b>' + st.people.map(p => '<div class="tr-link"><span>' + E(p.name) + '</span><b class="' + (p.on ? 'push-yes' : 'push-no') + '">' + E(p.on ? T('push_on_lbl') : T('push_off_lbl')) + '</b></div>').join('') + '</div>';
  box.innerHTML = h;
  const t = box.querySelector('.push-test');
  if (t) t.onclick = async () => {
    t.disabled = true;
    try { const r = await callAPI('fa_admin_push_test', { body: { fcm: localStorage.getItem(pushKey('token')) || '' } }); faToast(r && r.success ? T('push_adm_sent') : faErrMsg(r), r && r.success ? '' : 'bad'); }
    catch (e) { faToast(navigator.onLine ? faErrMsg({ code: 'ERROR' }) : T('offline'), 'bad'); }
    t.disabled = false;
  };
}
