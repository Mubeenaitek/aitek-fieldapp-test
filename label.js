// ======================================================
// 📷 SCAN LABEL (phone side) - Receive, Delivery Note, Return, serial lookup
// ======================================================
// No live camera scanner (it failed on iPhone and read the wrong barcode on
// Android). Instead: 1-3 photos of the label with the normal camera
// (<input type=file capture>, works on iPhone Safari and Android Chrome).
// - Every barcode / QR code in each photo is decoded here (ZXing C++ as
//   WebAssembly, pinned version from jsdelivr).
// - fa_label_read (Label.js) keeps the photo in Drive, lets Gemini read the
//   printed text, checks the fields and matches the item.
// - Serial unsure -> the candidates as big buttons; the person taps one.
// - Typing a serial is still possible (marked ✏️; the GRN asks a reason).
// - No internet / AI not set up: the decoded barcodes are offered and the
//   photo stays with the unit (sent with the GRN).

const LBL_ZX_JS = 'https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.9/dist/iife/reader/index.js';
const LBL_ZX_WASM = 'https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.9/dist/reader/zxing_reader.wasm';
const LBL_MAX_PHOTOS = 3;
let lblZxP = null;

function lblLoadZx() {
  if (!lblZxP) {
    lblZxP = new Promise((res, rej) => {
      if (window.ZXingWASM) return res();
      const s = document.createElement('script');
      s.src = LBL_ZX_JS;
      s.crossOrigin = 'anonymous';
      s.onload = () => res();
      s.onerror = () => rej(new Error('barcode library'));
      document.head.appendChild(s);
    }).then(() => window.ZXingWASM.prepareZXingModule({
      overrides: { locateFile: (p, prefix) => (/\.wasm$/.test(p) ? LBL_ZX_WASM : prefix + p) }, fireImmediately: true
    })).catch(e => { lblZxP = null; throw e; });
  }
  return lblZxP;
}

// Every barcode / QR code in one photo: [{ text, format }].
async function lblDecode(file) {
  try {
    await lblLoadZx();
    const r = await window.ZXingWASM.readBarcodes(file, { tryHarder: true, maxNumberOfSymbols: 12 });
    return r.filter(x => x.isValid !== false && x.text).map(x => ({ text: String(x.text).trim(), format: String(x.format || '') }));
  } catch (e) {
    try {
      if ('BarcodeDetector' in window) {
        const d = await new window.BarcodeDetector().detect(await createImageBitmap(file));
        return d.map(x => ({ text: String(x.rawValue).trim(), format: String(x.format || '') }));
      }
    } catch (e2) { /* no detector */ }
    return [];
  }
}

const lblNorm = (s) => String(s || '').trim().toUpperCase().replace(/\s+/g, '').slice(0, 60);
const lblCompact = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
function lblEanOk(s) {
  let d = String(s || '').trim();
  if (!/^\d+$/.test(d)) return false;
  if (d.length === 12) d = '0' + d;
  if (d.length !== 8 && d.length !== 13) return false;
  const a = d.split('').map(Number), c = a.pop();
  return (10 - (a.reverse().reduce((t, x, i) => t + x * (i % 2 === 0 ? 3 : 1), 0) % 10)) % 10 === c;
}
// Without the AI: barcodes that can be a serial (not EAN / UPC, not a link, not a MAC).
function lblLocalCandidates(barcodes) {
  const out = [];
  barcodes.forEach(b => {
    const v = lblNorm(b.text);
    if (v.length < 4 || v.length > 40 || /^HTTPS?:/.test(v) || /EAN|UPC/i.test(b.format) || lblEanOk(v)) return;
    if (/^[0-9A-F]{12}$/.test(lblCompact(v)) && /[:\-]/.test(b.text)) return;
    if (out.indexOf(v) === -1) out.push(v);
  });
  return out.slice(0, 5);
}

function lblPickFiles() {
  return new Promise(resolve => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.setAttribute('capture', 'environment');
    let done = false;
    input.onchange = () => { done = true; resolve(input.files && input.files[0] ? input.files[0] : null); };
    input.addEventListener('cancel', () => { if (!done) { done = true; resolve(null); } });
    input.click();
  });
}

// opts: { mode: 'grn'|'dn'|'ret'|'find', projectId, title,
//   item: { code, name, unit, request } - grn: the item is already known (no item question),
//   taken: [serials already on this document], pickable: [{ sn, mac }] - dn/ret: only these,
//   multi: true -> "📷 Next unit" (same item) }
// Resolves { units: [{ serial, manual, mac, ean, partNumber, model, brand, photoUrl, photo }], item } or null.
function lblScan(opts) {
  opts = opts || {};
  const mode = opts.mode || 'grn';
  const taken = (opts.taken || []).map(lblNorm);
  const pickable = opts.pickable ? opts.pickable.map(p => ({ sn: lblNorm(p.sn), mac: lblCompact(p.mac) })) : null;
  return new Promise(resolve => {
    const st = { photos: [], phase: 'photos', res: null, cands: [], chosen: '', manual: false, item: opts.item || null, units: [], msg: '', reqBusy: false, typing: false };
    const m = faOpenModal('<div id="lbBody"></div>', 'lb-modal');
    const body = m.querySelector('#lbBody');
    let closed = false;
    const close = (v) => { if (closed) return; closed = true; faCloseModal(m); resolve(v); };
    const isTaken = (s) => taken.indexOf(s) !== -1 || st.units.some(u => u.serial === s);

    const render = () => {
      let h = '<h3>📷 ' + faE(opts.title || faT('lb_title')) + '</h3>';
      if (st.item && mode === 'grn') h += '<p class="lb-item">📦 <b>' + faE(st.item.name) + '</b>' + (st.item.request ? ' <small>⏳ ' + faE(st.item.request) + '</small>' : '') + '</p>';
      if (st.units.length) h += '<p class="lb-count">✅ ' + faE(faT('lb_count', { n: st.units.length })) + ': ' + st.units.map(u => faE(u.serial)).join(', ') + '</p>';
      if (st.phase === 'photos') {
        h += '<p class="hint">' + faE(faT('lb_hint')) + '</p><div class="lb-thumbs">' +
          st.photos.map((p, i) => '<span class="lb-thumb"><img src="data:image/jpeg;base64,' + p.base64 + '" alt=""><button type="button" data-del="' + i + '" aria-label="remove">✖️</button></span>').join('') + '</div>' +
          (st.photos.length < LBL_MAX_PHOTOS ? '<button type="button" class="fa-big fa-wide lb-take">📷<span>' + faE(faT(st.photos.length ? 'lb_more' : 'lb_take')) + '</span></button>' : '') +
          (st.photos.length ? '<button type="button" class="fa-big fa-wide fa-yes lb-read">🔎<span>' + faE(faT('lb_read')) + '</span></button>' : '');
      } else if (st.phase === 'reading') {
        h += '<p class="lb-status">⏳ ' + faE(faT('lb_reading')) + '</p>';
      } else {
        h += lblResultHtml(st, mode, pickable, isTaken);
      }
      if (st.phase === 'result' && mode === 'grn' && st.res && st.res.fields && st.res.fields.mac && !st.manual && st.units.some(u => u.mac === st.res.fields.mac)) h += '<div class="lb-bad">❌ ' + faE(faT('lb_mac_known', { where: (st.units.find(u => u.mac === st.res.fields.mac) || {}).serial })) + '</div>';
      if (st.msg) h += '<div class="lb-msg">' + faE(st.msg) + '</div>';
      if (st.phase !== 'reading') {
        h += st.typing
          ? '<div class="sc-type"><input class="g-input" id="lbTyped" autocomplete="off" autocapitalize="characters" placeholder="✏️ ' + faE(faT('lb_type')) + '"><button type="button" class="btn-secondary" id="lbTypedOk">✅</button></div>'
          : '<button type="button" class="fa-link lb-typebtn">✏️ ' + faE(faT('lb_type')) + '</button>';
      }
      const mac = st.res && st.res.fields && !st.manual ? st.res.fields.mac : '';
      const macTaken = mode === 'grn' && mac && st.units.some(u => u.mac === mac);
      const canUse = st.chosen && (mode !== 'grn' || st.item) && !(mode === 'grn' && st.res && st.res.macKnown) && !macTaken && !isTaken(st.chosen) && !lblBlocked(st, mode, pickable);
      h += '<div class="fa-modal-btns">' +
        (st.phase === 'result' || st.chosen ? '<button class="fa-big fa-yes lb-use"' + (canUse ? '' : ' disabled') + '>✅<span>' + faE(faT(mode === 'grn' ? 'lb_save' : 'lb_use')) + '</span></button>' +
          (opts.multi ? '<button class="fa-big lb-next"' + (canUse ? '' : ' disabled') + '>📷<span>' + faE(faT('lb_next')) + '</span></button>' : '') : '') +
        '<button class="fa-big fa-no lb-cancel">' + (st.units.length ? '✅' : '✖️') + '<span>' + faE(faT(st.units.length ? 'sc_done' : 'cancel')) + '</span></button></div>';
      body.innerHTML = h;
      bind();
    };

    const unitNow = () => {
      const f = (st.res && st.res.fields) || {};
      const sameMac = f.mac && st.res.macSerial === st.chosen;
      return { serial: st.chosen, manual: st.manual, mac: st.manual && !sameMac ? '' : (f.mac || ''), ean: f.ean || '', partNumber: f.partNumber || '', model: f.model || '', brand: f.brand || '',
        photoUrl: (st.res && st.res.photoUrls && st.res.photoUrls[0]) || '', photo: (st.res && st.res.photoUrls && st.res.photoUrls.length) || !st.photos.length ? null : { mime: 'image/jpeg', base64: st.photos[0].base64 } };
    };
    const reset = () => Object.assign(st, { photos: [], phase: 'photos', res: null, cands: [], chosen: '', manual: false, msg: '', typing: false });

    const read = async () => {
      st.phase = 'reading'; st.msg = ''; render();
      const barcodes = [];
      for (const p of st.photos) (await lblDecode(p.file)).forEach(b => { if (!barcodes.some(x => x.text === b.text)) barcodes.push(b); });
      let r = null;
      if (navigator.onLine) {
        try {
          r = await callAPI('fa_label_read', { body: { photos: st.photos.map(p => ({ base64: p.base64, mime: 'image/jpeg' })), barcodes: barcodes, projectId: opts.projectId || '', mode: mode } });
        } catch (e) { r = null; }
      }
      if (r && r.success) {
        st.res = r;
        if (r.aiMessage) st.msg = '⚠️ ' + r.aiMessage;
        if (r.fields && r.fields.warnings && r.fields.warnings.indexOf('No label found in the photo') !== -1) st.msg = '⚠️ ' + faT('lb_no_label');
      } else {
        // Offline / AI not set up / failed: the barcodes only. The photo stays with the unit.
        st.res = { success: true, offline: true, fields: { candidates: lblLocalCandidates(barcodes), serialCertain: false, barcodes: barcodes }, photoUrls: [], known: {} };
        st.msg = r && r.code === 'NO_AI' ? '⚠️ ' + r.error : r && r.error ? '⚠️ ' + r.error : '📶 ' + faT('lb_offline');
      }
      lblChoose(st, mode, pickable, isTaken);
      if (mode === 'grn' && !st.item && st.res.match) {
        const mt = st.res.match;
        if (mt.auto) st.item = { code: mt.auto.code, name: mt.auto.name, unit: mt.auto.unit };
        else if (mt.exact) st.itemPre = mt.exact;
      }
      st.phase = 'result';
      render();
    };

    const take = (next) => {
      const u = unitNow();
      st.units.push(u);
      if (next) { reset(); render(); return; }
      close({ units: st.units, item: st.item });
    };

    function bind() {
      const q = (s) => body.querySelector(s);
      body.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { st.photos.splice(+b.dataset.del, 1); render(); });
      if (q('.lb-take')) q('.lb-take').onclick = async () => {
        const f = await lblPickFiles();
        if (!f) return;
        const base64 = await compressImageForScan(f, 1600, 0.8);
        st.photos.push({ file: f, base64: base64 });
        render();
      };
      if (q('.lb-read')) q('.lb-read').onclick = read;
      body.querySelectorAll('[data-sn]').forEach(b => b.onclick = () => { st.chosen = b.dataset.sn; st.manual = false; render(); });
      body.querySelectorAll('[data-item]').forEach(b => b.onclick = () => {
        const list = lblItemChoices(st);
        const it = list[+b.dataset.item];
        st.item = { code: it.code, name: it.name, unit: it.unit || '', request: it.request || '' };
        render();
      });
      if (q('.lb-newitem')) q('.lb-newitem').onclick = async () => {
        if (st.reqBusy) return;
        const f = (st.res && st.res.fields) || {};
        if (!navigator.onLine) { st.msg = '📶 ' + faT('lb_offline'); render(); return; }
        st.reqBusy = true;
        try {
          const r = await callAPI('fa_label_request', { body: { clientId: faUuid(), brand: f.brand, model: f.model, partNumber: f.partNumber, productName: f.productName,
            ean: f.ean, mac: f.mac, projectId: opts.projectId || '', photoUrls: (st.res && st.res.photoUrls) || [] } });
          if (r && r.success) { st.item = { code: '', name: r.name, unit: '', request: r.requestId }; st.msg = '🆕 ' + faT('lb_req_sent', { id: r.requestId }); }
          else st.msg = '⚠️ ' + ((r && r.error) || faT('failed'));
        } catch (e) { st.msg = '⚠️ ' + faT('failed'); }
        st.reqBusy = false;
        render();
      };
      if (q('.lb-typebtn')) q('.lb-typebtn').onclick = () => { st.typing = true; render(); const i = q('#lbTyped'); if (i) i.focus(); };
      if (q('#lbTypedOk')) {
        const ok = () => { const v = lblNorm(q('#lbTyped').value); if (!v) return; st.chosen = v; st.manual = true; st.typing = false; if (st.phase === 'photos' && !st.res) st.phase = 'result'; render(); };
        q('#lbTypedOk').onclick = ok;
        q('#lbTyped').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } };
      }
      if (q('.lb-use')) q('.lb-use').onclick = () => take(false);
      if (q('.lb-next')) q('.lb-next').onclick = () => take(true);
      q('.lb-cancel').onclick = () => close(st.units.length ? { units: st.units, item: st.item } : null);
    }
    render();
  });
}

// Pick the serial when it is clear; else leave it to the person.
function lblChoose(st, mode, pickable, isTaken) {
  const f = st.res.fields || {};
  let c = (f.candidates || []).slice();
  if (st.res.macSerial && c.indexOf(st.res.macSerial) === -1) c.unshift(st.res.macSerial);
  if (pickable) {
    const ok = (s) => pickable.some(p => p.sn === s);
    const byMac = f.mac ? pickable.find(p => p.mac && p.mac === lblCompact(f.mac)) : null;
    if (byMac && c.indexOf(byMac.sn) === -1) c.unshift(byMac.sn);
    const inList = c.filter(ok);
    st.notHere = c.filter(s => !ok(s));
    c = inList;
    st.cands = c;
    st.chosen = c.length === 1 && !isTaken(c[0]) ? c[0] : '';
    return;
  }
  st.cands = c;
  st.chosen = f.serialCertain && f.serial && !isTaken(f.serial) ? f.serial : '';
}

function lblBlocked(st, mode, pickable) {
  if (!st.chosen) return true;
  if (mode === 'grn' && st.res && st.res.known && st.res.known[st.chosen]) return true;
  if (pickable && !pickable.some(p => p.sn === st.chosen)) return true;
  return false;
}

function lblItemChoices(st) {
  const mt = (st.res && st.res.match) || {};
  const list = [];
  if (st.itemPre) list.push(st.itemPre);
  (mt.suggestions || []).forEach(x => list.push(x));
  if (st.res && st.res.request) list.push({ code: '', name: st.res.request.name, unit: '', request: st.res.request.requestId });
  return list;
}

function lblResultHtml(st, mode, pickable, isTaken) {
  const f = (st.res && st.res.fields) || {};
  const known = (st.res && st.res.known) || {};
  let h = '';
  // Serial
  if (st.chosen) {
    h += '<div class="lb-sn ok">S/N <b>' + faE(st.chosen) + '</b>' + (st.manual ? ' ✏️' : '') + '</div>';
    if (mode === 'grn' && known[st.chosen]) h += '<div class="lb-bad">❌ ' + faE(faT('lb_known', { where: known[st.chosen] })) + '</div>';
    if (isTaken(st.chosen)) h += '<div class="lb-bad">❌ ' + faE(faT('lb_taken')) + '</div>';
    if (st.cands.length > 1) h += '<button type="button" class="fa-link lb-change" data-sn="">🔁 ' + faE(faT('lb_which')) + '</button>';
  } else if (st.cands.length) {
    h += '<p class="lb-q">' + faE(faT('lb_which')) + '</p><div class="lb-cands">' + st.cands.map(s =>
      '<button type="button" class="fa-big fa-wide lb-cand' + ((mode === 'grn' && known[s]) || isTaken(s) ? ' bad' : '') + '" data-sn="' + faE(s) + '"><span>' + faE(s) +
      ((mode === 'grn' && known[s]) ? ' ❌ ' + faE(known[s]) : isTaken(s) ? ' ❌' : '') + '</span></button>').join('') + '</div>';
  } else {
    h += '<div class="lb-bad">' + faE(faT(pickable && (st.notHere || []).length ? 'lb_not_here' : 'lb_no_serial', { list: (st.notHere || []).join(', ') })) + '</div>';
  }
  if (pickable && (st.notHere || []).length && st.cands.length) h += '<p class="hint">⚠️ ' + faE(faT('lb_not_here', { list: st.notHere.join(', ') })) + '</p>';
  // What else the label says
  const facts = [['Brand', f.brand], ['Model', f.model], ['P/N', f.partNumber], ['MAC', f.mac], ['EAN', f.ean]].filter(x => x[1]);
  if (facts.length) h += '<p class="lb-facts">' + facts.map(x => '<span><small>' + x[0] + '</small> ' + faE(x[1]) + '</span>').join('') + '</p>';
  if (mode === 'grn' && st.res && st.res.macKnown) h += '<div class="lb-bad">❌ ' + faE(faT('lb_mac_known', { where: st.res.macKnown })) + '</div>';
  // Item (Receive only)
  if (mode === 'grn' && !st.item) {
    const list = lblItemChoices(st);
    h += '<p class="lb-q">' + faE(faT('lb_item')) + '</p><div class="lb-items">' + list.map((it, i) =>
      '<button type="button" class="fa-big fa-wide lb-itembtn' + (i === 0 && st.itemPre ? ' pre' : '') + '" data-item="' + i + '"><span><b>' + faE(it.name) + '</b>' +
      (it.request ? ' ⏳ ' + faE(it.request) : it.inScope ? ' 📋' : it.code ? ' <small>' + faE(it.code) + '</small>' : '') + '</span></button>').join('') + '</div>' +
      (st.res && !st.res.offline ? '<button type="button" class="fa-big fa-wide lb-newitem">🆕<span>' + faE(faT('lb_none')) + '</span></button>' : '');
  }
  return h;
}

// 🔍 Find a serial number (Goods tab, bottom): photo -> serial -> lookup.
async function lblLookup() {
  const r = await lblScan({ mode: 'find', title: faT('lb_title') });
  if (!r || !r.units.length) return;
  const i = document.getElementById('lookupSerial');
  if (i) i.value = r.units[0].serial;
  if (typeof lookupSerial === 'function') lookupSerial();
}

// Admin: serialized items (was in scan.js, removed with the live scanner).
// Run again after every Manager.io re-import (it replaces Inventory).
function scanAdminHtml() {
  return '<h3>🔢 Serialized items</h3>' +
    '<p class="hint">The list of items that need one serial per unit lives in the ItemFlags tab (Serialized = Y). After a Manager.io re-import of Inventory, tap this to copy the flags back.</p>' +
    '<button type="button" class="btn-secondary" id="scSync">🔄 Copy ItemFlags → Inventory</button> <span id="scSyncMsg" class="hint"></span>';
}

function scanAdminBind() {
  const b = document.getElementById('scSync');
  if (!b) return;
  b.onclick = async () => {
    const m = document.getElementById('scSyncMsg');
    b.disabled = true; m.textContent = '⏳';
    try {
      const r = await callAPI('fa_admin_serializedSync', { body: {} });
      m.textContent = r && r.success ? '✅ ' + r.serialized + ' of ' + r.items + ' items marked Serialized' : '❌ ' + ((r && r.error) || 'failed');
    } catch (e) { m.textContent = '❌ ' + e.message; }
    b.disabled = false;
  };
}
