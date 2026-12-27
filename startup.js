// AITEK InstallPro - start-up in two calls.
// Right after login the app used to ask the server 8 to 15 separate questions (Today, projects,
// lists, month numbers, the admin boxes ...). Every Apps Script call takes 2-5 s and they queue,
// so the first screen took 30-40 s. faStartupBegin() sends two combined calls (fa_startup) side by
// side: a small one with what the opening screen waits for, and one with everything else. Each
// screen then asks as before, and callAPI (script.js) hands it the saved part once.
// Safe fallbacks: if fa_startup is not on the server (older version), fails, or a part failed or
// does not match, the screen simply makes its own call like before. Nothing here stores PINs or
// anything on disk: the parts live in memory for 90 s.

const FA_ST_TTL_MS = 90000;
// What the loading screen waits for (loading.js: jobs, tasks and scope, bills).
const FA_ST_FIRST = ['fa_today', 'fa_projects', 'fa_petty'];
const FA_ST_LISTS = ['fa_projects', 'getDropdownData', 'fa_users', 'fa_fuel'];
let faSt = null;   // { parts: { key: response }, plan: [{key, action, body}], wait: { key: {done, promise} }, at }

// Same rule as callAPI: empty values are not sent.
function faStKey(action, body) {
  const o = {};
  Object.keys(body || {}).sort().forEach(k => { const v = body[k]; if (v === undefined || v === null || v === '' || k === 'action' || k === 'token') return; o[k] = v; });
  return action + '|' + JSON.stringify(o);
}

// The reads each role's start-up makes today (same actions and bodies as the screens use).
function faStartupPlan() {
  if (!faSession) return [];
  const admin = faIsAdmin(), every = typeof faEveryone === 'function' && faEveryone();
  const date = every ? ((typeof faAdminDate !== 'undefined' && faAdminDate) || bahrainToday()) : bahrainToday();
  const month = bahrainToday().slice(0, 7);
  const L = [['fa_today', { all: every, date: date }], ['fa_projects', {}], ['getDropdownData', {}], ['fa_fuel', {}], ['fa_points_team', {}], ['fa_push_config', {}]];
  if (admin) {
    L.push(['fa_users', {}], ['fa_admin_dashboard', {}], ['fa_admin_golive', {}], ['fa_admin_setupQueue', {}], ['fa_admin_picks', {}],
      ['fa_admin_projectRequests', {}], ['fa_admin_receiptLines', {}], ['fa_admin_workers', {}], ['fa_admin_workersReport', { month: month }],
      ['fa_admin_month', { month: month }], ['fa_mileage', { days: 30 }]);
  }
  if (!admin || (typeof faIsTech === 'function' && faIsTech())) {
    L.push(['fa_my_month', {}], ['fa_leave_mine', {}], ['fa_sr_mine', {}], ['fa_petty', {}], ['fa_transport_mine', {}], ['fa_transport_driver', {}]);
    if (faSession.usesCar) L.push(['fa_car_info', {}]);
  }
  const seen = {};
  return L.map(([action, body]) => ({ key: faStKey(action, body), action: action, body: body })).filter(p => !seen[p.key] && (seen[p.key] = 1));
}

function faStartupBegin() {
  faSt = null;
  if (!faSession || !navigator.onLine) return;
  const plan = faStartupPlan();
  const st = { parts: {}, plan: plan, wait: {}, at: Date.now() };
  faSt = st;
  const send = (list) => {
    if (!list.length) return;
    const w = { done: false, promise: null };
    list.forEach(p => { st.wait[p.key] = w; });
    w.promise = (async () => {
      try {
        const r = await callAPI('fa_startup', { body: { calls: list.map(p => ({ key: p.key, action: p.action, body: p.body })) } });
        if (r && r.success && r.parts) Object.assign(st.parts, r.parts);     // otherwise: every screen asks for itself
      } catch (e) { /* offline or old server: screens ask for themselves */ }
      w.done = true;
    })();
  };
  send(plan.filter(p => FA_ST_FIRST.indexOf(p.action) !== -1));
  // The admin dashboard is the slowest read and the admin's first screen: it does not queue behind the rest.
  send(plan.filter(p => p.action === 'fa_admin_dashboard'));
  send(plan.filter(p => FA_ST_FIRST.indexOf(p.action) === -1 && p.action !== 'fa_admin_dashboard'));
}

// Called by callAPI before it goes to the server. Returns the saved part once, or null.
async function faStartupTake(action, body) {
  const st = faSt;
  if (!st) return null;
  const key = faStKey(action, body);
  const w = st.wait[key];
  if (!w) return null;
  if (!w.done) await w.promise;
  if (Date.now() - st.at > FA_ST_TTL_MS) return null;
  const part = st.parts[key];
  // Each part is used once (so a screen opened later asks the server for fresh data); the plain lists that
  // several screens read at start-up can be reused for a few seconds.
  if (!(FA_ST_LISTS.indexOf(action) !== -1 && Date.now() - st.at < 20000)) delete st.parts[key];
  return part && part.success !== false ? part : null;        // a failed part: the screen asks again itself
}
