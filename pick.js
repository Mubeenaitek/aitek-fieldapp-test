// ======================================================
// PICK LIST CHECK on the phone ("get ready" before site)
// ======================================================
// One box per line of "Our scope". Tap = ✅ picked from store (asks how
// many when more than 1). Hold (or tap a box already answered) = all
// choices: ✅ ♻️ 🔑 ❌ 🛒 ⬜. Saved through the offline queue (fa_pick_set);
// the screen updates at once. The bar turns green when every line is
// answered with ✅ ♻️ 🔑 ❌ (or already delivered 📦).

const PK_ICON = { '': '⬜', CLEAR: '⬜', PICKED: '✅', LEFTOVER: '♻️', RENT: '🔑', NOTUSED: '❌', MISSING: '🛒', DELIVERED: '📦' };
const PK_READY = ['PICKED', 'LEFTOVER', 'RENT', 'NOTUSED'];
const PK_CHOICES = ['PICKED', 'LEFTOVER', 'RENT', 'NOTUSED', 'MISSING', 'CLEAR'];
window._pkOpen = window._pkOpen || {}; // <details> left open / closed by the user (kept on re-render)

const pkR3 = (n) => Math.round(n * 1000) / 1000;

// Same rule as the server (Picks.js pickLineStatus_).
function pkStatus(item, state, qty) {
  const left = item.tool ? item.qty : Math.max(0, pkR3(item.qty - (item.done || 0)));
  if (!item.tool && item.qty > 0 && left <= 0) return { state: 'DELIVERED', ready: true, missing: 0, left: 0 };
  if (!state || state === 'CLEAR') return { state: '', ready: false, missing: 0, left: left };
  const q = Number(qty) || 0, out = { state: state, qty: q, left: left, by: faSession ? faSession.name : '' };
  if (state === 'MISSING') return Object.assign(out, { ready: false, missing: left });
  if ((state === 'PICKED' || state === 'LEFTOVER') && q < left) return Object.assign(out, { ready: false, part: true, missing: pkR3(left - q) });
  return Object.assign(out, { ready: PK_READY.indexOf(state) !== -1, missing: 0 });
}

function pkSummary(items) {
  const s = { total: 0, ready: 0, open: 0, green: false };
  (items || []).forEach(i => { s.total++; if (i.pick && i.pick.ready) s.ready++; else s.open++; });
  s.green = s.total > 0 && s.ready === s.total;
  return s;
}

function pkBarHtml(items) {
  const s = pkSummary(items);
  if (!s.total) return '';
  return '<div class="pk-bar' + (s.green ? ' green' : '') + '"><i style="width:' + Math.round(s.ready / s.total * 100) + '%"></i><span>' +
    faE(s.green ? faT('pk_green') : faT('pk_ready', { r: s.ready, t: s.total })) + '</span></div>';
}

function pkBoxHtml(pid, item) {
  const p = item.pick || {}, st = p.state || '';
  return '<button type="button" class="pk-box pk-' + (st || 'none').toLowerCase() + (p.part ? ' pk-amber' : '') + '" data-pk-p="' + faE(pid) + '" data-pk-k="' + faE(item.key || '') + '"' +
    (st === 'DELIVERED' ? ' disabled' : '') + ' aria-label="' + faE(faT(st === 'DELIVERED' ? 'pk_delivered' : 'pk_' + (st || 'CLEAR'))) + '">' + PK_ICON[st] + '</button>' +
    (p.part ? '<small class="pk-part">' + p.qty + '/' + p.left + '</small>' : '');
}

// Every copy of this line (today's card and "Coming up" may both show it).
function pkFind(pid, key) {
  const out = [];
  [(window._faScope || {})[pid], faTodayData && faTodayData.upcoming && (faTodayData.upcoming.scope || {})[pid]].forEach(list => {
    (list || []).forEach(i => { if (i.key === key) out.push(i); });
  });
  return out;
}

function pkWire(root) {
  if (!root) return;
  root.querySelectorAll('.pk-box').forEach(b => {
    let t = null, long = false;
    const cancel = () => clearTimeout(t);
    b.addEventListener('pointerdown', () => { long = false; t = setTimeout(() => { long = true; pkMenu(b.dataset.pkP, b.dataset.pkK); }, 550); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, cancel));
    b.addEventListener('contextmenu', e => e.preventDefault());
    b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); if (!long) pkTap(b.dataset.pkP, b.dataset.pkK); };
  });
  root.querySelectorAll('details[data-pk-open]').forEach(d => d.addEventListener('toggle', () => { window._pkOpen[d.dataset.pkOpen] = d.open; }));
}

function pkTap(pid, key) {
  const it = pkFind(pid, key)[0];
  if (!it) return;
  const st = (it.pick || {}).state || '';
  if (st && st !== 'MISSING') return pkMenu(pid, key); // already answered: show the choices
  return pkChoose(pid, key, 'PICKED');
}

function pkMenu(pid, key) {
  const it = pkFind(pid, key)[0];
  if (!it || (it.pick || {}).state === 'DELIVERED') return;
  const choices = PK_CHOICES.filter(c => !(it.tool && c === 'LEFTOVER'));
  const m = faOpenModal('<h3 class="pk-title">' + faE(it.name || it.code) + '</h3><p class="hint">' + it.qty + ' ' + faE(it.unit || '') + '</p>' +
    '<div class="pk-menu">' + choices.map(c => '<button type="button" class="pk-choice pk-c-' + c.toLowerCase() + ((it.pick || {}).state === c ? ' on' : '') + '" data-c="' + c + '">' +
      '<span class="pk-ci">' + PK_ICON[c] + '</span><span>' + faE(faT('pk_' + c)) + '</span></button>').join('') + '</div>' +
    '<button type="button" class="fa-big fa-wide pk-cancel">✖️<span>' + faE(faT('cancel')) + '</span></button>');
  m.querySelectorAll('.pk-choice').forEach(b => b.onclick = () => { faCloseModal(m); pkChoose(pid, key, b.dataset.c); });
  m.querySelector('.pk-cancel').onclick = () => faCloseModal(m);
}

function pkAskQty(it, left) {
  return new Promise(resolve => {
    const m = faOpenModal('<h3 class="pk-title">' + faE(it.name || it.code) + '</h3><div class="fa-modal-text">' + faE(faT('pk_how_many')) + '</div>' +
      '<div class="pk-qty"><button type="button" class="pk-q-minus">−</button><input type="number" inputmode="decimal" min="0" step="any" value="' + left + '">' +
      '<button type="button" class="pk-q-plus">+</button></div><p class="hint">/ ' + left + ' ' + faE(it.unit || '') + '</p>' +
      '<div class="fa-modal-btns"><button class="fa-big fa-yes">✅<span>OK</span></button><button class="fa-big fa-no">✖️<span>' + faE(faT('cancel')) + '</span></button></div>');
    const inp = m.querySelector('input');
    m.querySelector('.pk-q-minus').onclick = () => { inp.value = Math.max(0, pkR3((Number(inp.value) || 0) - 1)); };
    m.querySelector('.pk-q-plus').onclick = () => { inp.value = pkR3((Number(inp.value) || 0) + 1); };
    m.querySelector('.fa-yes').onclick = () => { const q = Number(inp.value); if (!(q > 0)) { inp.focus(); return; } faCloseModal(m); resolve(q); };
    m.querySelector('.fa-no').onclick = () => { faCloseModal(m); resolve(null); };
  });
}

// ♻️ Which old project? Projects whose site still has this item first.
async function pkPickProject(pid, key) {
  if (!navigator.onLine) { faToast('📴 ' + faT('offline'), 'warn'); return null; }
  let r;
  try { r = await callAPI('fa_pick_sources', { body: { projectId: pid, key: key } }); } catch (e) { r = null; }
  if (!r || !r.success) { faToast('❌ ' + ((r && r.error) || faT('offline')), 'warn'); return null; }
  return new Promise(resolve => {
    const m = faOpenModal('<h3>♻️ ' + faE(faT('pk_from')) + '</h3>' +
      (r.withStock.length ? '<p class="hint">' + faE(faT('pk_from_stock')) + '</p><div class="pk-menu">' + r.withStock.map(p =>
        '<button type="button" class="pk-choice" data-p="' + faE(p.projectId) + '"><span class="pk-ci">♻️</span><span><b>' + faE(p.projectId) + '</b> ' + faE(p.qty + ' ' + (p.unit || '')) +
        '<br><small>' + faE(p.name) + '</small></span></button>').join('') + '</div>' : '') +
      '<p class="hint">' + faE(faT('pk_other')) + '</p><select class="pk-other"><option value="">—</option>' +
      r.all.map(p => '<option value="' + faE(p.projectId) + '">' + faE(p.projectId + ' – ' + faShortName(p.projectId, p.name)) + '</option>').join('') + '</select>' +
      '<div class="fa-modal-btns"><button class="fa-big fa-yes">✅<span>OK</span></button><button class="fa-big fa-no">✖️<span>' + faE(faT('cancel')) + '</span></button></div>');
    m.querySelectorAll('.pk-choice').forEach(b => b.onclick = () => { faCloseModal(m); resolve(b.dataset.p); });
    m.querySelector('.fa-yes').onclick = () => { const v = m.querySelector('.pk-other').value; if (!v) return; faCloseModal(m); resolve(v); };
    m.querySelector('.fa-no').onclick = () => { faCloseModal(m); resolve(null); };
  });
}

async function pkChoose(pid, key, state) {
  const it = pkFind(pid, key)[0];
  if (!it) return;
  const left = it.tool ? it.qty : Math.max(0, pkR3(it.qty - (it.done || 0)));
  const payload = { type: 'PICK', projectId: pid, key: key, state: state };
  if (state === 'LEFTOVER') { const from = await pkPickProject(pid, key); if (!from) return; payload.fromProject = from; }
  if (state === 'PICKED' || state === 'LEFTOVER') {
    if (!it.tool && left > 1) { const q = await pkAskQty(it, left); if (q === null) return; payload.qty = q; }
    else payload.qty = left || 1;
  }
  if (state === 'NOTUSED') {
    const v = await faRecordVoice('pk_why', false);
    if (!v) return;
    payload.files = [Object.assign({ kind: 'voice' }, v)];
  }
  pkFind(pid, key).forEach(i => { i.pick = pkStatus(i, state, payload.qty); });
  await faEnqueue(payload, 'fa_pick_set'); // saves (or waits offline) and redraws Today
}

// ▶️ Start with a list that is not green: warn (the admin is told anyway).
async function pkStartOk(pid) {
  const s = pkSummary((window._faScope || {})[pid]);
  if (!s.total || s.green) return true;
  return faConfirm('⚠️', faT('pk_start_warn', { n: s.open }));
}
