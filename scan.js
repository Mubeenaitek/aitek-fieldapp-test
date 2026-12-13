// ======================================================
// CAMERA SCANNER (part C) - barcodes / QR codes / serial labels
// ======================================================
// html5-qrcode, pinned version, loaded only when the camera is first used
// (works on Android Chrome and iPhone Safari; needs https). One scan per
// unit: the list grows with each new code, a code already in the list or
// already known to the server (Serial_Tracker / an earlier GRN) is refused.
// Typing a serial by hand is possible but marked "typed" - the GRN then
// asks for a reason (AuditLog).

const SCAN_LIB = 'https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js';
let scanLibP = null;

function scanLoadLib() {
  if (window.Html5Qrcode) return Promise.resolve();
  if (!scanLibP) {
    scanLibP = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = SCAN_LIB;
      s.crossOrigin = 'anonymous';
      s.onload = () => res();
      s.onerror = () => { scanLibP = null; rej(new Error('scanner library')); };
      document.head.appendChild(s);
    });
  }
  return scanLibP;
}

const scanNorm = (s) => String(s || '').trim().toUpperCase().slice(0, 60);

// opts: { title, target: units wanted (0 = any), list: [...serials so far],
//   manual: [...typed ones], others: [...serials on other lines], check: ask
//   the server, single: one code then close }
// Resolves { list, manual } (single: { code }) or null when cancelled.
function scanOpen(opts) {
  opts = opts || {};
  const list = (opts.list || []).slice(), manual = (opts.manual || []).slice();
  const others = (opts.others || []).map(scanNorm);
  return new Promise(resolve => {
    const m = faOpenModal('<h3>📷 ' + faE(opts.title || '') + '</h3>' +
      '<div id="scanCam" class="sc-cam"></div>' +
      '<div class="sc-status" id="scStatus">⏳ ' + faE(faT('sc_starting')) + '</div>' +
      (opts.single ? '' : '<div class="sc-count" id="scCount"></div><div class="sc-list" id="scList"></div>') +
      '<div class="sc-type"><input class="g-input" id="scTyped" autocomplete="off" autocapitalize="characters" placeholder="✏️ ' + faE(faT('sc_type')) + '">' +
      '<button type="button" class="btn-secondary" id="scAdd">➕</button></div>' +
      '<div class="fa-modal-btns"><button class="fa-big fa-yes" id="scDone">✅<span>' + faE(faT(opts.single ? 'cancel' : 'sc_done')) + '</span></button></div>', 'sc-modal');
    const status = m.querySelector('#scStatus');
    let q = null, closed = false, last = '', lastAt = 0, busy = false;
    const say = (txt, cls) => { status.textContent = txt; status.className = 'sc-status ' + (cls || ''); };
    const render = () => {
      if (opts.single) return;
      const full = opts.target && list.length >= opts.target;
      m.querySelector('#scCount').innerHTML = '<b class="' + (full ? 'ok' : '') + '">' + list.length + (opts.target ? ' / ' + opts.target : '') + '</b> ' + faE(faT('sc_scanned'));
      m.querySelector('#scList').innerHTML = list.map((s, i) => '<span class="sc-sn">' + (manual.indexOf(s) !== -1 ? '✏️ ' : '') + faE(s) +
        ' <button type="button" data-i="' + i + '" aria-label="remove">✖️</button></span>').join('');
      m.querySelectorAll('.sc-sn button').forEach(b => b.onclick = () => {
        const s = list.splice(+b.dataset.i, 1)[0];
        const k = manual.indexOf(s); if (k !== -1) manual.splice(k, 1);
        render();
      });
    };
    const stop = async () => { if (q) { try { await q.stop(); } catch (e) { /* not running */ } try { q.clear(); } catch (e) { /* gone */ } q = null; } };
    const close = async (v) => { if (closed) return; closed = true; await stop(); faCloseModal(m); resolve(v); };
    const add = async (raw, typed) => {
      const code = scanNorm(raw);
      if (!code || busy) return;
      if (opts.single) { if (navigator.vibrate) navigator.vibrate(80); close({ code: code }); return; }
      if (list.indexOf(code) !== -1 || others.indexOf(code) !== -1) { say('⚠️ ' + code + ' – ' + faT('sc_already'), 'warn'); return; }
      if (opts.target && list.length >= opts.target) { say('✅ ' + faT('sc_full'), 'ok'); return; }
      if (opts.check && navigator.onLine) {
        busy = true;
        try {
          const r = await callAPI('fa_serial_check', { body: { serials: [code] } });
          if (r && r.success && r.known && r.known[code]) { say('❌ ' + code + ' – ' + faT('sc_known', { where: r.known[code] }), 'bad'); busy = false; return; }
        } catch (e) { /* offline: the server checks again on save */ }
        busy = false;
      }
      list.push(code);
      if (typed) manual.push(code);
      if (navigator.vibrate) navigator.vibrate(80);
      say('✅ ' + code, 'ok');
      render();
      if (opts.target && list.length >= opts.target) { say('✅ ' + faT('sc_full'), 'ok'); await stop(); }
    };
    m.querySelector('#scAdd').onclick = () => { const i = m.querySelector('#scTyped'); add(i.value, true); i.value = ''; };
    m.querySelector('#scTyped').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); m.querySelector('#scAdd').click(); } };
    m.querySelector('#scDone').onclick = () => close(opts.single ? null : { list: list, manual: manual });
    render();
    scanLoadLib().then(() => {
      if (closed) return;
      q = new Html5Qrcode('scanCam', { verbose: false });
      return q.start({ facingMode: 'environment' }, { fps: 10, qrbox: (w, h) => ({ width: Math.floor(Math.min(w, 320) * 0.9), height: Math.floor(Math.min(h, 240) * 0.6) }) },
        (text) => {
          const now = Date.now();
          if (text === last && now - lastAt < 2500) return; // the same label still in view
          last = text; lastAt = now;
          add(text, false);
        }, () => { /* nothing found in this frame */ })
        .then(() => { if (!closed) say('📷 ' + faT('sc_point')); });
    }).catch(() => { if (!closed) say('⚠️ ' + faT('sc_no_camera'), 'warn'); });
  });
}

// Admin: copy the ItemFlags tab into the Inventory "Serialized" column.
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
