// AITEK InstallPro - shared item picker: Division -> Sub-category -> Brand -> item.
// The item list is loaded once, only when a picker is first opened, kept on
// the phone, and filtered here. Typing searches only inside what is chosen;
// "Search all items" is a separate, deliberate tap.

const IP_KEY = 'aitekCatalog';
const IP_MAX_AGE_MS = 12 * 3600 * 1000;
const IP_SHORT = 30;    // this few items left: show them, skip the next questions
const IP_SHOWN = 60;    // never draw more item buttons than this
let ipMem = null;       // { at, items: [{div, sub, brand, name, desc, unit, code}] }
let ipLoading = null;

function ipUnpack(rows) {
  return (rows || []).map(r => ({ div: r[0], sub: r[1], brand: r[2], name: r[3], desc: r[4], unit: r[5], code: r[6] }));
}

function ipFetch() {
  if (ipLoading) return ipLoading;
  ipLoading = (async () => {
    try {
      const r = await callAPI('fa_catalog');
      if (!r || !r.success) return null;
      ipMem = { at: Date.now(), items: ipUnpack(r.items) };
      window._inventoryData = ipMem.items;
      try { localStorage.setItem(IP_KEY, JSON.stringify({ at: ipMem.at, rows: r.items })); } catch (e) { /* phone storage full: memory only */ }
      return ipMem.items;
    } catch (e) { return null; } finally { ipLoading = null; }
  })();
  return ipLoading;
}

// Saved copy at once (refreshed behind the screen when old), else the server.
async function ipCatalog() {
  if (!ipMem) {
    try {
      const s = JSON.parse(localStorage.getItem(IP_KEY) || 'null');
      if (s && s.rows && s.rows.length) { ipMem = { at: s.at, items: ipUnpack(s.rows) }; window._inventoryData = ipMem.items; }
    } catch (e) { /* bad copy: load again */ }
  }
  if (ipMem) { if (Date.now() - ipMem.at > IP_MAX_AGE_MS && navigator.onLine) ipFetch(); return ipMem.items; }
  return ipFetch();
}

function ipForget() {
  ipMem = null;
  try { localStorage.removeItem(IP_KEY); } catch (e) { /* nothing saved */ }
}

function ipMatch(it, words) {
  const hay = (it.name + ' ' + (it.code || '') + ' ' + (it.desc || '') + ' ' + (it.brand || '')).toLowerCase();
  return words.every(w => hay.indexOf(w) !== -1);
}

function ipDivName(code) {
  const k = 'ip_div_' + code, s = faT(k);
  return s === k ? '' : s;
}

// opts: { top: [{code,name,unit}] shown first (project list), allowNew: "use what I typed", title }
// Resolves { code, name, unit, key, isNew } or null.
function ipPick(opts) {
  const o = opts || {};
  return new Promise(resolve => {
    const m = faOpenModal('<h3>' + faIco('goods') + ' ' + faE(o.title || faT('g_pick_item')) + '</h3><div class="ip-path"></div>' +
      '<input class="g-input ip-q" type="search" placeholder="' + faE(faT('g_search')) + '">' +
      '<div class="ip-body"></div>' +
      (o.allowNew ? '<button type="button" class="fa-big fa-wide g-new-item ip-new">' + faIco('note') + '<span>' + faE(faT('g_not_listed')) + '</span></button>' : '') +
      '<button type="button" class="fa-big fa-wide fa-pp-cancel ip-cancel">' + faIco('cancel') + '<span>' + faE(faT('cancel')) + '</span></button>', 'ip-modal');
    const q = m.querySelector('.ip-q'), body = m.querySelector('.ip-body'), path = m.querySelector('.ip-path');
    const sel = { div: null, sub: null, brand: null };
    let all = null, everything = false, shown = [];
    const done = (v) => { faCloseModal(m); resolve(v); };
    const give = (it, isNew) => done({ code: it.code || '', name: it.name, unit: it.unit || '', key: '', isNew: !!isNew, inScope: !!it.inScope });

    const itemButtons = (list, start) => list.map((it, n) => '<button type="button" class="g-pick" data-n="' + (start + n) + '"><b>' + faE(it.name) + '</b><small>' +
      faE([it.desc, it.code !== it.name ? it.code : '', it.unit].filter(Boolean).join(' · ')) + '</small></button>').join('');

    const items = (list, head) => {
      const cut = list.slice(0, IP_SHOWN);
      const h = head + itemButtons(cut, shown.length);
      shown = shown.concat(cut);
      return h + (list.length > cut.length ? '<p class="hint">' + faE(faT('ip_more', { n: list.length - cut.length })) + '</p>' : '') +
        (!list.length ? '<p class="hint">' + faE(faT('g_nothing')) + '</p>' : '');
    };

    const groups = (list, field) => {
      const n = {};
      list.forEach(it => { const k = it[field] || ''; n[k] = (n[k] || 0) + 1; });
      return Object.keys(n).sort((a, b) => (a === '' || a === 'OTHER') - (b === '' || b === 'OTHER') || n[b] - n[a]).map(k => ({ k: k, n: n[k] }));
    };

    const draw = () => {
      shown = [];
      const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      // Where we are; a tap goes back to that step.
      const crumbs = [['', faT('ip_start')]];
      if (everything) crumbs.push(['all', faT('ip_all')]);
      if (sel.div !== null) crumbs.push(['div', sel.div]);
      if (sel.sub !== null) crumbs.push(['sub', sel.sub]);
      if (sel.brand !== null) crumbs.push(['brand', sel.brand || faT('ip_nobrand')]);
      path.innerHTML = crumbs.length > 1 ? crumbs.map(c => '<button type="button" class="ip-crumb" data-to="' + c[0] + '">' + faE(c[1]) + '</button>').join('') : '';

      let h = '';
      const top = (o.top || []).filter(it => ipMatch(it, words));
      const atStart = sel.div === null && !everything;
      if (atStart && top.length) h += items(top, '<p class="ip-head">' + faE(faT('ip_project')) + '</p>');
      if (!all) {
        h += '<p class="hint">' + faE(faT(all === null ? 'ip_loading' : 'ip_offline')) + '</p>';
      } else if (everything) {
        h += words.length ? items(all.filter(it => ipMatch(it, words)), '') : '<p class="hint">' + faE(faT('ip_type')) + '</p>';
      } else {
        let list = all.filter(it => (sel.div === null || it.div === sel.div) && (sel.sub === null || it.sub === sel.sub) && (sel.brand === null || (it.brand || '') === sel.brand));
        // The next question that still splits the list (a level with one answer is skipped).
        let next = sel.div === null ? 'div' : null, g = next ? groups(list, next) : [];
        if (!next && list.length > IP_SHORT) {
          ['sub', 'brand'].some(f => { if (sel[f] !== null) return false; const x = groups(list, f); if (x.length < 2) return false; next = f; g = x; return true; });
        }
        if (words.length && !atStart) h += items(list.filter(it => ipMatch(it, words)), '');
        else {
          if (next && g.length) {
            h += '<p class="ip-head">' + faE(faT('ip_q_' + next)) + '</p><div class="ip-grid">' + g.map(x => {
              const name = next === 'div' ? ipDivName(x.k) : '';
              return '<button type="button" class="ip-group" data-f="' + next + '" data-v="' + faE(x.k) + '"><b>' + faE(x.k || faT('ip_nobrand')) + '</b>' +
                (name ? '<span>' + faE(name) + '</span>' : '') + '<small>' + x.n + '</small></button>';
            }).join('') + '</div>';
            if (words.length) h = '<p class="hint">' + faE(faT('ip_first')) + '</p>' + h;
          } else h += items(list, '');
        }
        if (atStart) h += '<button type="button" class="ip-every">' + faIco('search') + '<span>' + faE(faT('ip_every')) + '</span></button>';
      }
      body.innerHTML = h;
      body.querySelectorAll('.g-pick').forEach(b => b.onclick = () => give(shown[+b.dataset.n]));
      body.querySelectorAll('.ip-group').forEach(b => b.onclick = () => { sel[b.dataset.f] = b.dataset.v; q.value = ''; draw(); });
      const ev = body.querySelector('.ip-every');
      if (ev) ev.onclick = () => { everything = true; draw(); q.focus(); };
      path.querySelectorAll('.ip-crumb').forEach(b => b.onclick = () => {
        const to = b.dataset.to;
        if (to === '') { everything = false; sel.div = sel.sub = sel.brand = null; }
        if (to === 'div') sel.sub = sel.brand = null;
        if (to === 'sub') sel.brand = null;
        q.value = ''; draw();
      });
    };

    let t = null;
    q.oninput = () => { clearTimeout(t); t = setTimeout(draw, 200); };
    const nb = m.querySelector('.ip-new');
    if (nb) nb.onclick = () => {
      const name = q.value.trim();
      if (!name) { q.focus(); return; }
      give({ code: '', name: name, unit: '' }, true);
    };
    m.querySelector('.ip-cancel').onclick = () => done(null);
    draw();
    ipCatalog().then(list => { all = list || false; draw(); });
  });
}

// Old item boxes (Daily materials, Serial items, admin scope): when the box
// would offer the whole catalogue (no project list), open the picker instead.
document.addEventListener('focusin', (e) => {
  const el = e.target;
  if (!el || !el.matches || !el.matches('.material-search, .serial-item-search, #faScopeName')) return;
  const own = JSON.parse(el.dataset.options || '[]');
  if (own.length) return;   // the project's own short list: the normal dropdown
  el.blur();
  ipPick({ allowNew: el.id === 'faScopeName' }).then(it => {
    if (!it) return;
    const value = it.code || it.name;
    el.value = el.id === 'faScopeName' ? value : it.name + (it.code && it.code !== it.name ? ' (' + it.code + ')' : '');
    const row = el.closest('.material-row, .serial-item-block');
    const hidden = row && row.querySelector('.material-item-select, .serial-item-hidden');
    if (hidden) {
      if (hidden.tagName === 'SELECT') hidden.innerHTML = '<option value="' + faE(value) + '">' + faE(value) + '</option>';
      hidden.value = value;
    }
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
});
