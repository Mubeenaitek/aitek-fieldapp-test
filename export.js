// ======================================================
// EXPORT (admin): preview billable time, then download the Manager.io CSV
// ======================================================
// fa_admin_exportPreview -> lines (person + project + day) with warnings;
// ready lines are ticked; "Download" makes the CSV (fa_admin_exportMake),
// saves it in Drive "Exports", marks the lines exported and downloads it.

let exData = null, exFrom = '', exTo = '';
const exPick = {};   // key -> ticked

const EX_FLAG = {
  NO_FINISH: '⏹️ No Finish tapped', WORKING: '⏳ Still working (today)', NO_START: '▶️ Finish without Start', UNKNOWN_PROJECT: '❓ Project ID not in Projects',
  NO_RATE: '💲 No BillRate in Rates', NO_CUSTOMER: '🏢 No Manager.io customer key', OVERLAP: '⛔ Overlapping times', LONG_DAY: '🕗 Over 14 h'
};

function exportShow() {
  if (!exTo) { exTo = bahrainToday(); exFrom = exTo.slice(0, 8) + '01'; }
  exportLoad();
}

function exMonth(offset) {
  const d = new Date(bahrainToday().slice(0, 8) + '01T12:00:00Z');
  d.setUTCMonth(d.getUTCMonth() + offset);
  exFrom = d.toISOString().slice(0, 10);
  const end = new Date(d); end.setUTCMonth(end.getUTCMonth() + 1); end.setUTCDate(0);
  exTo = end.toISOString().slice(0, 10) > bahrainToday() ? bahrainToday() : end.toISOString().slice(0, 10);
  exportLoad();
}

async function exportLoad() {
  const el = document.getElementById('exportApp');
  if (!el || !faSession || !faIsAdmin()) return;
  el.innerHTML = exHeadHtml() + '<p class="hint">⏳ Loading…</p>';
  exBindHead(el);
  try {
    const r = await callAPI('fa_admin_exportPreview', { body: { from: exFrom, to: exTo } });
    if (!r || !r.success) throw new Error((r && r.error) || 'Error');
    exData = r; exFrom = r.from; exTo = r.to;
    Object.keys(exPick).forEach(k => delete exPick[k]);
    r.lines.forEach(l => { if (l.ready) exPick[l.key] = true; });
  } catch (e) { el.innerHTML = exHeadHtml() + '<p class="hint">' + (navigator.onLine ? '❌ ' + faE(e.message) : '📴 ' + faE(faT('offline'))) + '</p>'; exBindHead(el); return; }
  exRender();
}

function exHeadHtml() {
  return '<div class="ex-head"><button type="button" class="btn-secondary ex-m" data-m="0">This month</button><button type="button" class="btn-secondary ex-m" data-m="-1">Last month</button>' +
    '<label>From <input type="date" id="exFrom" value="' + faE(exFrom) + '"></label><label>To <input type="date" id="exTo" value="' + faE(exTo) + '" max="' + bahrainToday() + '"></label></div>';
}

function exBindHead(el) {
  el.querySelectorAll('.ex-m').forEach(b => b.onclick = () => exMonth(+b.dataset.m));
  ['exFrom', 'exTo'].forEach(id => { const i = el.querySelector('#' + id); if (i) i.onchange = () => { exFrom = el.querySelector('#exFrom').value; exTo = el.querySelector('#exTo').value; exportLoad(); }; });
}

const exBhd = (n) => n === null || n === undefined ? '–' : Number(n).toFixed(3);

function exRender() {
  const el = document.getElementById('exportApp');
  const r = exData, i = r.insights;
  const picked = r.lines.filter(l => l.ready && exPick[l.key]);
  const pickH = picked.reduce((s, l) => s + l.hours, 0), pickA = picked.reduce((s, l) => s + (l.amount || 0), 0);
  const problems = r.lines.filter(l => l.blocked.length && !l.exported);
  let h = exHeadHtml() +
    '<div class="pt-strip">' +
    '<div class="pt-ins"><div class="pt-ins-v">' + i.ready + '</div><div class="pt-ins-l">lines ready · ' + i.readyHours.toFixed(2) + ' h</div></div>' +
    '<div class="pt-ins"><div class="pt-ins-v">' + exBhd(i.readyAmount) + '</div><div class="pt-ins-l">BHD to bill</div></div>' +
    '<div class="pt-ins' + (i.problems ? ' pt-ins-warn' : '') + '"><div class="pt-ins-v">⚠️ ' + i.problems + '</div><div class="pt-ins-l">to fix first</div></div>' +
    '<div class="pt-ins"><div class="pt-ins-v">📤 ' + i.exported + '</div><div class="pt-ins-l">already exported</div></div></div>';
  if (problems.length || r.warnings.length) h += '<div class="dl-card ex-warn"><h4>⚠️ Fix these first (they are left out of the CSV)</h4>' +
    problems.map(l => '<div class="tk-b prob"><b>' + faE(l.date) + '</b> · ' + faE(l.person) + ' · ' + faE(l.projectId) + ' — ' + l.blocked.map(f => faE(EX_FLAG[f] || f) + (f === 'OVERLAP' && l.overlapWith ? ' with ' + faE(l.overlapWith) : '')).join(', ') + '</div>').join('') +
    r.warnings.map(w => '<div class="tk-b prob"><b>' + faE(w.date) + '</b> · ' + faE(w.person) + ' — ❓ ' + faE(w.text) + '</div>').join('') +
    '<p class="hint">Fix the time in the Events sheet (or the rate in Rates / customer key in Customers), then reload this page.</p></div>';
  if (!r.lines.length) h += '<div class="fa-empty">📭<br>No Start / Finish between ' + faE(r.from) + ' and ' + faE(r.to) + '.</div>';
  else {
    h += '<div class="dl-card"><h4>🧾 Lines ' + faE(r.from) + ' → ' + faE(r.to) + '</h4><div class="fa-scope-wrap"><table class="fuel-table ex-table"><tr><th><input type="checkbox" id="exAll"' +
      (picked.length && picked.length === r.lines.filter(l => l.ready).length ? ' checked' : '') + '></th><th>Date</th><th>Project</th><th>Person</th><th>Time</th><th>Hours</th><th>Rate</th><th>Bill BHD</th><th>Cost BHD</th><th></th></tr>' +
      r.lines.map(l => '<tr class="' + (l.exported ? 'ex-done' : l.blocked.length ? 'ex-bad' : '') + '"><td>' + (l.ready ? '<input type="checkbox" class="ex-pick" data-k="' + faE(l.key) + '"' + (exPick[l.key] ? ' checked' : '') + '>' : '') + '</td>' +
        '<td>' + faE(l.date) + '</td><td>' + faE(l.projectId) + '</td><td>' + faE(l.person) + '</td><td>' + faE(l.from) + '–' + faE(l.to || '?') + '</td><td>' + l.hours.toFixed(2) + '</td>' +
        '<td>' + (l.rate === null ? '–' : l.rate.toFixed(3)) + '</td><td>' + exBhd(l.amount) + '</td><td>' + exBhd(l.cost) + '</td><td>' +
        (l.exported ? '📤 ' + faE(l.exported.at) : l.blocked.length ? '⚠️' : '✅') + (l.flags.indexOf('LONG_DAY') !== -1 ? ' 🕗' : '') + '</td></tr>').join('') + '</table></div></div>';
    const tbl = (title, rows, first) => '<div class="dl-card"><h4>' + title + '</h4><div class="fa-scope-wrap"><table class="fuel-table"><tr><th>' + first + '</th><th>Hours</th><th>Bill BHD</th><th>Cost BHD</th></tr>' +
      rows.map(x => '<tr><td>' + faE(x.person || (x.projectId + (x.name ? ' – ' + faShortName(x.projectId, x.name) : ''))) + '</td><td>' + x.hours.toFixed(2) + '</td><td>' + exBhd(x.amount) + '</td><td>' + exBhd(x.cost) + '</td></tr>').join('') + '</table></div></div>';
    h += '<div class="ex-totals">' + tbl('👷 Per person', r.perPerson, 'Person') + tbl('🏗️ Per project', r.perProject, 'Project') + '</div>';
  }
  h += '<button type="button" class="fa-big fa-wide pt-save ex-make"' + (picked.length ? '' : ' disabled') + '>📥<span>Download CSV – ' + picked.length + ' line(s), ' + pickH.toFixed(2) + ' h, BHD ' + exBhd(pickA) + '</span></button>' +
    '<p class="hint">The lines are marked exported so they are never exported twice. Import the file in Manager.io → Billable Time.</p>' +
    (r.files.length ? '<div class="dl-card"><h4>📁 Recent exports (Drive › Exports)</h4>' + r.files.map(f => '<div class="ex-file"><a href="' + faE(f.url) + '" target="_blank" rel="noopener">📄 ' + faE(f.name) + '</a> <small>' +
      f.lines + ' line(s) · ' + f.hours.toFixed(2) + ' h · ' + faE(f.by) + '</small></div>').join('') + '</div>' : '');
  el.innerHTML = h;
  exBindHead(el);
  el.querySelectorAll('.ex-pick').forEach(c => c.onchange = () => { exPick[c.dataset.k] = c.checked; exRender(); });
  const all = el.querySelector('#exAll');
  if (all) all.onchange = () => { r.lines.forEach(l => { if (l.ready) exPick[l.key] = all.checked; }); exRender(); };
  const mk = el.querySelector('.ex-make');
  mk.onclick = async () => {
    if (!(await faConfirm('📥', 'Make the CSV of ' + picked.length + ' line(s) and mark them exported?'))) return;
    mk.disabled = true;
    try {
      const res = await callAPI('fa_admin_exportMake', { body: { from: r.from, to: r.to, keys: picked.map(l => l.key) } });
      if (!res || !res.success) throw new Error((res && res.error) || 'Error');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([res.csv], { type: 'text/csv' }));
      a.download = res.fileName;
      document.body.appendChild(a); a.click(); a.remove();
      faToast('✅ ' + res.count + ' line(s) exported', 'ok');
      exportLoad();
    } catch (e) { faToast(navigator.onLine ? '❌ ' + e.message : '📴 ' + faT('offline'), 'warn'); mk.disabled = false; }
  };
}
