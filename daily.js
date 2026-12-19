// ======================================================
// DAILY (admin): the day per project, assembled automatically
// ======================================================
// Read-only view of what technicians recorded (fa_admin_daily); the admin
// can only add remarks. The old daily-report form stays below, folded.

let dailyDate = '';
let dailyData = null;

const DAILY_REASON = { traffic: '🚗 Traffic', client: '🏢 Client not ready', overran: '⏱️ Previous job overran', car: '⛽ Car / fuel', other: '💬 Other' };

function dailyShow() {
  if (!dailyDate) dailyDate = bahrainToday();
  dailyLoad();
}

function dailyShift(days) {
  const d = new Date(dailyDate + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  dailyDate = d.toISOString().slice(0, 10);
  dailyLoad();
}

async function dailyLoad() {
  const el = document.getElementById('dailyApp');
  if (!el || !faSession || !faIsAdmin()) return;
  el.innerHTML = dailyHeadHtml() + '<p class="hint">⏳ Loading…</p>';
  dailyBindHead(el);
  try {
    const r = await callAPI('fa_admin_daily', { body: { date: dailyDate } });
    if (!r || !r.success) throw new Error((r && r.error) || 'Error');
    dailyData = r;
  } catch (e) { el.innerHTML = dailyHeadHtml() + '<p class="hint">' + (navigator.onLine ? '❌ ' + faE(e.message) : '📴 ' + faE(faT('offline'))) + '</p>'; dailyBindHead(el); return; }
  dailyRender();
}

function dailyHeadHtml() {
  const today = bahrainToday();
  return '<div class="dl-head"><button type="button" class="dl-nav" data-d="-1" aria-label="previous day">◀</button>' +
    '<input type="date" id="dlDate" value="' + faE(dailyDate) + '">' +
    '<button type="button" class="dl-nav" data-d="1" aria-label="next day">▶</button>' +
    (dailyDate !== today ? '<button type="button" class="btn-secondary dl-today">Today</button>' : '') + '</div>';
}

function dailyBindHead(el) {
  el.querySelectorAll('.dl-nav').forEach(b => b.onclick = () => dailyShift(+b.dataset.d));
  const t = el.querySelector('.dl-today');
  if (t) t.onclick = () => { dailyDate = bahrainToday(); dailyLoad(); };
  const i = el.querySelector('#dlDate');
  if (i) i.onchange = () => { if (i.value) { dailyDate = i.value; dailyLoad(); } };
}

function dailyFilesHtml(files) {
  return files.map(f => '<a class="dl-file" href="' + faE(f.url) + '" target="_blank" rel="noopener">' + (f.kind === 'voice' ? '🎤' : '📷') + '</a>').join('');
}

function dailyRender() {
  const el = document.getElementById('dailyApp');
  const r = dailyData;
  const i = r.insights;
  let h = dailyHeadHtml() +
    '<div class="pt-strip dl-insights">' +
    '<div class="pt-ins"><div class="pt-ins-v">' + i.projects + '</div><div class="pt-ins-l">projects</div></div>' +
    '<div class="pt-ins"><div class="pt-ins-v">' + i.people + '</div><div class="pt-ins-l">AITEK people</div></div>' +
    '<div class="pt-ins"><div class="pt-ins-v">' + i.staffHours.toFixed(1) + ' h</div><div class="pt-ins-l">staff' + (i.outsideHours ? ' + ' + i.outsideHours.toFixed(1) + ' h outside' : '') + '</div></div>' +
    '<div class="pt-ins' + (i.problems || i.noFinish ? ' pt-ins-warn' : '') + '"><div class="pt-ins-v">✅ ' + i.done + ' · ❌ ' + i.problems + '</div><div class="pt-ins-l">tasks' + (i.changes ? ' · ⚠️ ' + i.changes + ' change(s)' : '') +
      (i.noFinish ? ' · ' + i.noFinish + ' no Finish' : '') + '</div></div></div>';
  if (!r.projects.length) h += '<div class="fa-empty">📭<br>Nothing recorded on ' + faE(r.date) + '.</div>';
  r.projects.forEach((p, pi) => {
    const s = p.summary;
    h += '<div class="dl-card"><div class="dl-card-head"><div><b class="dl-pid">' + faE(p.projectId) + '</b> <span class="dl-pname">' + faE(faShortName(p.projectId, p.name)) + '</span></div>' +
      '<div class="dl-chips"><span>👷 ' + s.staffHours.toFixed(1) + ' h</span>' + (s.outsideHours ? '<span>🧑‍🔧 ' + s.outsideHours.toFixed(1) + ' h</span>' : '') +
      (s.tasks ? '<span>✅ ' + s.done + '/' + s.tasks + '</span>' : '') + (s.problems ? '<span class="bad">❌ ' + s.problems + '</span>' : '') +
      (p.changes.length ? '<span class="warn">⚠️ ' + p.changes.length + '</span>' : '') + (s.late ? '<span class="warn">🕗 ' + s.late + ' late</span>' : '') + '</div></div>';
    // Crew
    if (p.crew.length) h += '<h4>👷 Crew</h4><div class="fa-scope-wrap"><table class="fuel-table"><tr><th>Person</th><th>Planned</th><th>Start</th><th>Finish</th><th>Hours</th><th></th></tr>' +
      p.crew.map(c => '<tr><td>' + faE(c.person) + '</td><td>' + faE(c.planned || '–') + '</td><td>' + faE(c.start || '–') + '</td><td>' + faE(c.finish || '–') + '</td><td>' +
        (c.minutes ? (c.minutes / 60).toFixed(2) : '–') + '</td><td>' +
        (c.absent ? '🚫 absent' : !c.start ? '<span class="car-due">not started</span>' : '') +
        (c.noFinish && r.date !== bahrainToday() ? '<span class="car-due">no Finish</span>' : '') +
        (c.delayMin > 10 ? ' +' + c.delayMin + ' min' + (c.reason ? ' · ' + faE(DAILY_REASON[c.reason] || c.reason) : '') : '') + '</td></tr>').join('') + '</table></div>';
    if (typeof edJobsHtml === 'function') h += edJobsHtml(p, r.date);
    // Tasks
    if (p.tasks.length) h += '<h4>📋 Tasks</h4><ol class="dl-tasks">' + p.tasks.map(t => '<li class="' + (t.status === 'DONE' ? 'ok' : t.status === 'PROBLEM' ? 'bad' : '') + '">' +
      (t.status === 'DONE' ? '✅' : t.status === 'PROBLEM' ? '❌' : '⬜') + ' <b>' + faE(t.taskNo) + '</b> ' + faE(t.text || '') +
      (t.time ? ' <small>' + faE(t.time) + (t.by ? ' · ' + faE(t.by) : '') + '</small>' : '') + '</li>').join('') + '</ol>';
    // Site changes + notes
    const notes = [].concat(p.changes.map(c => Object.assign({ type: 'CHANGE' }, c)), p.notes).sort((a, b) => a.time < b.time ? -1 : 1);
    if (notes.length) h += '<h4>🗒️ Notes, voice and site changes</h4><div class="dl-notes">' + notes.map(n => '<div class="dl-note ' + n.type.toLowerCase() + '">' +
      '<span class="dl-note-t">' + faE(n.time) + '</span> ' + ({ CHANGE: '⚠️ Site change', PROBLEM: '❌ Problem', NOTE: '🗒️ Note' })[n.type] + ' · ' + faE(n.person) + ' ' + dailyFilesHtml(n.files) +
      (n.sir ? ' <a class="dl-sir" href="' + faE(n.sir.url) + '" target="_blank" rel="noopener">📄 ' + faE(n.sir.no) + '</a> <small>' + faE(({ AWAITING_APPROVAL: 'draft to you', SENT: 'sent', CONFIRMED: '✅ confirmed', REJECTED: '❌ rejected', CANCELLED: 'not needed' })[n.sir.status] || n.sir.status) + '</small>' : (n.type === 'CHANGE' ? ' <small>(no SIR yet)</small>' : '')) +
      (n.text ? '<div class="dl-note-text">' + (n.taskNo ? '<b>Task ' + faE(n.taskNo) + ':</b> ' : '') + faE(n.text) + '</div>' : (n.files.some(f => f.kind === 'voice') ? '<div class="hint">Translation will appear here once voice translation is switched on.</div>' : '')) + '</div>').join('') + '</div>';
    // Outside workers
    if (p.outside.length) h += '<h4>🧑‍🔧 Outside workers</h4><div class="fa-scope-wrap"><table class="fuel-table"><tr><th>Name</th><th>Company</th><th>In</th><th>Out</th><th>Hours</th></tr>' +
      p.outside.map(w => '<tr><td>' + faE(w.name) + '</td><td>' + faE(w.company) + '</td><td>' + faE(w.timeIn) + '</td><td>' + faE(w.timeOut || '–') + '</td><td>' + (w.hours ? w.hours.toFixed(2) : '–') + '</td></tr>').join('') + '</table></div>';
    // Materials
    if (p.materials.length) h += '<h4>📦 Materials delivered</h4><ul class="dl-mat">' + p.materials.map(m => '<li>' + faE(m.name) + ' – <b>' + faE(m.qty) + ' ' + faE(m.unit) + '</b> <small>' + faE(m.docNo) +
      (m.status === 'PENDING' ? ' · ⏳ needs approval' : m.status === 'REJECTED' ? ' · refused' : '') + '</small></li>').join('') + '</ul>';
    // Old daily-report form
    if (p.legacy.length) h += '<h4>📝 Daily report form</h4>' + p.legacy.map(l => '<div class="dl-note"><small>' + faE([l.workType, l.crew, l.from && l.to ? l.from + '–' + l.to : ''].filter(Boolean).join(' · ')) + '</small>' +
      '<div class="dl-note-text">' + faE(l.text) + '</div>' + (l.issues ? '<div class="dl-note-text">⚠️ ' + faE(l.issues) + '</div>' : '') + '</div>').join('');
    // Remarks (admin, add only)
    h += '<h4>💬 Remarks</h4>' + (p.remarks.length ? p.remarks.map(m => '<div class="dl-remark">' + faE(m.text) + ' <small>— ' + faE(m.by) + ', ' + faE(m.at) + '</small></div>').join('') : '') +
      '<div class="dl-addrem"><textarea rows="2" class="dl-remtext" data-p="' + pi + '" placeholder="Add a remark (cannot be edited later)"></textarea>' +
      '<button type="button" class="btn-secondary dl-remsave" data-p="' + pi + '">➕ Add remark</button></div>' + dailyDiaryHtml(p, pi) + '</div>';
  });
  el.innerHTML = h;
  dailyBindHead(el);
  el.querySelectorAll('.dl-diarymake').forEach(b => b.onclick = () => dailyDiaryMake(b, dailyData.projects[+b.dataset.p], b.dataset.v === '1'));
  el.querySelectorAll('.dl-remsave').forEach(b => b.onclick = async () => {
    const p = dailyData.projects[+b.dataset.p];
    const ta = el.querySelector('.dl-remtext[data-p="' + b.dataset.p + '"]');
    const text = ta.value.trim();
    if (!text) { ta.focus(); return; }
    b.disabled = true;
    try {
      const r = await callAPI('fa_admin_dailyRemark', { body: { date: dailyData.date, projectId: p.projectId, text: text } });
      if (!r || !r.success) throw new Error((r && r.error) || 'Error');
      faToast('✅ Remark added', 'ok');
      dailyLoad();
    } catch (e) { faToast(navigator.onLine ? '❌ ' + e.message : '📴 ' + faT('offline'), 'warn'); b.disabled = false; }
  });
}

// Site Diary PDF (Diary.js): made at 21:00, never overwritten. The admin can
// make it now, or a new version (v2 ...) after adding a remark.
function dailyDiaryHtml(p, pi) {
  const list = (dailyData.diaries || {})[p.projectId] || [];
  const links = list.map(d => '<a href="' + faE(d.url) + '" target="_blank" rel="noopener">📄 Site Diary' + (d.version > 1 ? ' v' + d.version : '') + '</a> <small>' + faE(d.by + ', ' + d.at) + '</small>').join('<br>');
  return '<h4>📘 Site Diary (PDF in 02 Site Diary)</h4><div class="dl-diary">' + (links || '<span class="hint">Not made yet – made automatically at 21:00.</span>') +
    '<div><button type="button" class="btn-secondary dl-diarymake" data-p="' + pi + '" data-v="' + (list.length ? 1 : 0) + '">' + (list.length ? '➕ Make a new version (the old one stays)' : '📘 Make diary now') + '</button></div></div>';
}

async function dailyDiaryMake(b, p, newVersion) {
  if (newVersion && !(await faConfirm('📘', 'Make a new version of the ' + dailyData.date + ' Site Diary for ' + p.projectId + '? The old one is kept.'))) return;
  b.disabled = true; b.textContent = '⏳ Making PDF…';
  try {
    const r = await callAPI('fa_admin_diaryMake', { body: { date: dailyData.date, projectId: p.projectId, newVersion: newVersion } });
    if (!r || !r.success) throw new Error((r && r.error) || 'Error');
    faToast(r.skipped ? 'ℹ️ Already made' : '✅ Site Diary' + (r.version > 1 ? ' v' + r.version : '') + ' saved', 'ok');
    dailyLoad();
  } catch (e) { faToast(navigator.onLine ? '❌ ' + e.message : '📴 ' + faT('offline'), 'warn'); dailyLoad(); }
}
