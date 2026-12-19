// AITEK InstallPro - loading screen (L3) and the small skeleton (Phase 2).
// While the app opens, the AITEK bars bounce and a step list ticks off as each
// call really returns: Signed in, Jobs, Tasks and scope, Bills.
//   faLoadStart({ admin })   called once by faStartApp (fieldapp.js)
//   faLoadDone(key)          called when that step's call has returned (or failed: the copy
//                            on the phone is used, so the user is never kept waiting)
// It shows only if the open takes longer than a moment, stays at least a moment so it never
// flashes, and goes away by itself after 15 seconds whatever happens.
// faSkeleton(n) is the grey placeholder used where a list is still loading.

const FA_L3_DELAY_MS = 350;
const FA_L3_MIN_MS = 700;
const FA_L3_MAX_MS = 15000;
let faL3 = null;

function faSkeleton(n) {
  let h = '<div class="sk-wrap" aria-hidden="true">';
  for (let i = 0; i < (n || 2); i++) h += '<div class="sk-card"><i class="sk-line sk-w60"></i><i class="sk-line sk-w90"></i><i class="sk-line sk-w40"></i></div>';
  return h + '</div>';
}

function faLoadStart(opts) {
  faLoadEnd(true);
  const keys = ['in', 'jobs', 'scope'].concat(opts && opts.admin ? [] : ['bills']);
  faL3 = { steps: keys.map(k => ({ key: k, done: k === 'in' })), el: null, shownAt: 0, timers: [] };
  faL3.timers.push(setTimeout(faL3Show, FA_L3_DELAY_MS));
  faL3.timers.push(setTimeout(() => faLoadEnd(true), FA_L3_MAX_MS));
}

function faLoadDone(key) {
  if (!faL3) return;
  const s = faL3.steps.find(x => x.key === key);
  if (!s || s.done) return;
  s.done = true;
  if (faL3.steps.every(x => x.done)) faLoadEnd(false);
  else faL3Paint();
}

function faL3Html() {
  const firstOpen = faL3.steps.findIndex(s => !s.done);
  const items = faL3.steps.map((s, i) => {
    const cls = s.done ? 'ok' : (i === firstOpen ? 'run' : 'wait');
    const mark = s.done ? faIco('yes') : '<span class="l3-dot"></span>';
    return '<li class="l3-' + cls + '">' + mark + '<span>' + faE(faT('l3_' + s.key)) + '</span></li>';
  }).join('');
  return '<div class="l3-bars" aria-hidden="true"><i></i><i></i><i></i></div>' +
    '<b class="l3-title">' + faE(faT('l3_title')) + '</b><ul class="l3-steps">' + items + '</ul>' +
    (navigator.onLine === false ? '<p class="l3-off">' + faE(faT('l3_offline')) + '</p>' : '');
}

function faL3Paint() { if (faL3 && faL3.el) faL3.el.innerHTML = faL3Html(); }

function faL3Show() {
  if (!faL3 || faL3.el) return;
  const el = document.createElement('div');
  el.id = 'faLoading'; el.className = 'l3';
  el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  faL3.el = el; faL3.shownAt = Date.now();
  el.innerHTML = faL3Html();
  document.body.appendChild(el);
}

// quick = remove now; otherwise keep the screen up for a short minimum so it does not flash.
function faLoadEnd(quick) {
  const l = faL3;
  if (!l) return;
  faL3 = null;
  l.timers.forEach(clearTimeout);
  if (!l.el) return;
  const gone = () => { if (l.el.remove) l.el.remove(); };
  const wait = quick ? 0 : Math.max(0, FA_L3_MIN_MS - (Date.now() - l.shownAt));
  if (wait) setTimeout(gone, wait); else gone();
}
