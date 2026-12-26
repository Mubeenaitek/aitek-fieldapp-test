// ======================================================
// PROJECT VISIBILITY (part A) - phone side
// ======================================================
// Technicians and the engineer get only their own short project list from
// the server (jobs 7 days back .. 7 ahead + AssignedCrew). For anything
// else: ➕ Request a project -> the admin approves (opens + assigns) or
// rejects; the answer shows on Today. The admin box lists all projects
// (Open / Closed filter), opens / closes them (warning first when jobs or
// deliveries are still open), edits the crew and decides the requests.

// ---------- Technician / engineer: ask for a project ----------
function visRequestProject(prefill) {
  return new Promise(resolve => {
    const m = faOpenModal('<h3>➕ ' + faE(faT('req_title')) + '</h3>' +
      '<p class="hint">' + faE(faT('req_hint')) + '</p>' +
      '<div class="form-group"><input class="g-input vis-req-text" maxlength="200" placeholder="' + faE(faT('req_what')) + '" value="' + faE(prefill || '') + '"></div>' +
      '<button type="button" class="fa-big fa-wide vis-req-voice">🎤<span>' + faE(faT('req_why_voice')) + '</span></button>' +
      '<div class="form-group"><input class="g-input vis-req-why" maxlength="500" placeholder="' + faE(faT('req_why_type')) + '"></div>' +
      '<div class="vis-req-msg hint"></div>' +
      '<div class="fa-modal-btns"><button class="fa-big fa-yes">✅<span>' + faE(faT('send')) + '</span></button>' +
      '<button class="fa-big fa-no">✖️<span>' + faE(faT('cancel')) + '</span></button></div>');
    let voice = null;
    const msg = m.querySelector('.vis-req-msg');
    const vBtn = m.querySelector('.vis-req-voice');
    vBtn.onclick = async () => {
      m.style.display = 'none';
      const v = await faRecordVoice('req_why_voice', false);
      m.style.display = '';
      if (v) { voice = v; vBtn.innerHTML = '✅🎤<span>' + faE(faT('req_voice_ok')) + '</span>'; }
    };
    m.querySelector('.fa-no').onclick = () => { faCloseModal(m); resolve(false); };
    m.querySelector('.fa-yes').onclick = async () => {
      const text = m.querySelector('.vis-req-text').value.trim();
      const reason = m.querySelector('.vis-req-why').value.trim();
      if (!text) { msg.textContent = '⚠️ ' + faT('req_need_text'); m.querySelector('.vis-req-text').focus(); return; }
      if (!reason && !voice) { msg.textContent = '⚠️ ' + faT('req_need_why'); return; }
      faCloseModal(m);
      const payload = { type: 'PROJECT_REQUEST', text: text, reason: reason };
      if (voice) payload.files = [{ kind: 'voice', mime: voice.mime, base64: voice.base64 }];
      await faEnqueue(payload, 'fa_project_request'); // saved now, or later when back online
      setTimeout(() => { if (typeof faRefreshToday === 'function') faRefreshToday(); }, 4000);
      resolve(true);
    };
  });
}

// The person's own requests and the admin's answers (on Today).
function visRenderRequests() {
  const el = document.getElementById('faReqList');
  if (!el) return;
  const list = (typeof faTodayData !== 'undefined' && faTodayData && faTodayData.requests) || [];
  const st = { PENDING: '⏳ ' + faT('req_pending'), APPROVED: '✅ ' + faT('req_ok'), REJECTED: '✖️ ' + faT('req_no') };
  el.innerHTML = list.slice(0, 5).map(x => '<div class="fa-leave-item vis-req ' + faE(String(x.status).toLowerCase()) + '">📂 <b>' + faE(x.text) + '</b> <span>' +
    faE(st[x.status] || x.status) + '</span>' + (x.projectId ? '<br><small>' + faE(x.projectId) + '</small>' : '') +
    (x.note ? '<br><small>💬 ' + faE(x.note) + '</small>' : '') + '</div>').join('');
}

// A small "➕ Request a project" link under each project picker (staff only).
function visPickerRequestLink(sel) {
  if (!sel || faIsAdmin() || sel.dataset.visReq) return;
  sel.dataset.visReq = '1';
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'vis-req-link';
  b.textContent = '➕ ' + faT('req_title');
  b.onclick = () => visRequestProject('');
  sel.parentNode.insertBefore(b, sel.nextSibling);
}

// ---------- Admin: requests + all projects ----------
let visAll = { projects: [], staff: [] };
let visReqs = [];

function visAdminHtml() {
  return '<h3>📁 Projects – who sees what</h3>' +
    '<p class="hint">Technicians and the engineer see <b>only</b> open projects where they have a job (7 days back to 7 days ahead) or that list them in the crew. ' +
    'Anything else they ask for with ➕ Request a project. Closing a project hides it from them; records are never deleted.</p>' +
    '<details id="visReqBox" open><summary>📨 Project requests <span id="visReqCount"></span></summary><div id="visReqList"><p class="hint">Loading…</p></div></details>' +
    '<details id="visAllBox"><summary>📂 All projects – open / close / crew</summary>' +
    '<div class="form-row"><div class="form-group"><select id="visFilter"><option value="open">🟢 Open</option><option value="closed">🔒 Closed</option><option value="all">All</option></select></div>' +
    '<div class="form-group"><input class="g-input" id="visSearch" placeholder="🔎 Search ID / name / crew"></div></div>' +
    '<div id="visAllList"><p class="hint">Open to load…</p></div></details>' +
    '<span id="faProjOpenMsg"></span>';
}

function visAdminInit() {
  if (!document.getElementById('visReqBox')) return;
  document.getElementById('visAllBox').addEventListener('toggle', (e) => { if (e.target.open) visAllLoad(); });
  document.getElementById('visFilter').onchange = visAllRender;
  document.getElementById('visSearch').oninput = visAllRender;
  visReqLoad();
}

async function visAllLoad() {
  const el = document.getElementById('visAllList');
  if (!visAll.projects.length) el.innerHTML = '<p class="hint">Loading…</p>';
  let r;
  try { r = await callAPI('fa_admin_projectsAll', { body: {} }); } catch (e) { r = { success: false, error: e.message }; }
  if (!r || !r.success) { el.innerHTML = '<p class="hint">❌ ' + faE((r && r.error) || 'failed') + '</p>'; return; }
  visAll = r;
  visAllRender();
}

function visAllRender() {
  const el = document.getElementById('visAllList');
  if (!el) return;
  const f = document.getElementById('visFilter').value;
  const q = document.getElementById('visSearch').value.trim().toLowerCase();
  const rows = visAll.projects.filter(p => (f === 'all' || (f === 'open') === p.open) &&
    (!q || (p.projectId + ' ' + p.name + ' ' + p.crew.join(' ')).toLowerCase().indexOf(q) !== -1));
  const shown = rows.slice(0, 60);
  el.innerHTML = shown.length ? '<div class="fa-scope-wrap"><table class="fuel-table fa-scope-table"><tr><th>Project</th><th>Crew</th><th></th></tr>' +
    shown.map(p => '<tr><td><b>' + faE(p.projectId) + '</b> ' + (p.open ? '🟢' : '🔒') + '<br><small>' + faE(faShortName(p.projectId, p.name)) + '</small>' +
      (p.open ? (p.openedBy ? '<br><small>opened ' + faE(p.openedBy + ' ' + p.openedAt) + '</small>' : '') : '<br><small>' + faE(p.status) + (p.closedBy ? ' · ' + faE(p.closedBy + ' ' + p.closedAt) : '') + '</small>') +
      '</td><td>' + (p.crew.length ? faE(p.crew.join(', ')) : '<small class="hint">—</small>') + '<br><button type="button" class="btn-secondary vis-crew" data-p="' + faE(p.projectId) + '">👷 Crew</button></td>' +
      '<td><button type="button" class="btn-secondary vis-tog" data-p="' + faE(p.projectId) + '" data-open="' + (p.open ? '0' : '1') + '">' + (p.open ? '🔒 Close' : '🔓 Open') + '</button></td></tr>').join('') +
    '</table></div>' + (rows.length > shown.length ? '<p class="hint">Showing 60 of ' + rows.length + ' – search to find others.</p>' : '')
    : '<p class="hint">' + (q ? 'Nothing found.' : 'No projects here.') + '</p>';
  el.querySelectorAll('.vis-tog').forEach(b => b.onclick = () => visSetOpen(b.dataset.p, b.dataset.open === '1'));
  el.querySelectorAll('.vis-crew').forEach(b => b.onclick = () => visCrewEdit(b.dataset.p));
}

// Open / close. Closing with open jobs or undelivered items: warning first.
async function visSetOpen(pid, open, confirm) {
  const msg = document.getElementById('faProjOpenMsg');
  if (!open && !confirm && !(await faConfirm('🔒', 'Close ' + pid + '? Technicians and the engineer will not see it any more (you can open it again).'))) return false;
  let r;
  try { r = await callAPI('fa_admin_projectOpen', { body: { projectId: pid, open: open, confirm: !!confirm } }); } catch (e) { r = { success: false, error: e.message }; }
  if (r && r.code === 'NEEDS_CONFIRM') {
    if (!(await faConfirm('⚠️', r.error + '. Close it anyway?'))) return false;
    return visSetOpen(pid, open, true);
  }
  if (!r || !r.success) { if (msg) msg.textContent = '❌ ' + ((r && r.error) || 'failed'); return false; }
  if (msg) msg.textContent = r.closing ? '⏳ ' + pid + ': waiting for ' + r.waiting.join(', ') + ' to press Finish (until ' + r.until.slice(-5) + ')' + (r.notStarted && r.notStarted.length ? '. Never pressed Start: ' + r.notStarted.join(', ') : '') : (open ? '🔓 Opened ' : '🔒 Closed ') + pid;
  faLoadProjectsForForms();
  if (document.getElementById('visAllBox').open) visAllLoad();
  return true;
}

function visCrewEdit(pid) {
  const p = visAll.projects.find(x => x.projectId === pid);
  if (!p) return;
  const m = faOpenModal('<h3>👷 ' + faE(pid) + '</h3><p class="hint">They see this project even without a job.</p><div class="vis-crew-list">' +
    visAll.staff.map(n => '<label class="vis-crew-row"><input type="checkbox" value="' + faE(n) + '"' + (p.crew.indexOf(n) !== -1 ? ' checked' : '') + '> ' + faE(n) + '</label>').join('') + '</div>' +
    '<div class="fa-modal-btns"><button class="fa-big fa-yes">✅<span>Save</span></button><button class="fa-big fa-no">✖️<span>Cancel</span></button></div>');
  m.querySelector('.fa-no').onclick = () => faCloseModal(m);
  m.querySelector('.fa-yes').onclick = async () => {
    const crew = Array.from(m.querySelectorAll('input:checked')).map(i => i.value);
    faCloseModal(m);
    let r;
    try { r = await callAPI('fa_admin_projectCrew', { body: { projectId: pid, crew: crew } }); } catch (e) { r = { success: false, error: e.message }; }
    const msg = document.getElementById('faProjOpenMsg');
    msg.textContent = r && r.success ? '✅ Crew saved for ' + pid : '❌ ' + ((r && r.error) || 'failed');
    visAllLoad();
  };
}

async function visReqLoad() {
  const el = document.getElementById('visReqList');
  let r;
  try { r = await callAPI('fa_admin_projectRequests', { body: {} }); } catch (e) { r = { success: false, error: e.message }; }
  if (!r || !r.success) { el.innerHTML = '<p class="hint">❌ ' + faE((r && r.error) || 'failed') + '</p>'; return; }
  visReqs = r.requests || [];
  document.getElementById('visReqCount').textContent = r.pending ? '(' + r.pending + ' waiting)' : '';
  if (!r.pending) document.getElementById('visReqBox').open = false;
  el.innerHTML = visReqs.length ? visReqs.map(x => '<div class="db-row vis-req-row"><b>' + faE(x.person) + '</b> · ' + faE(x.at) + ' · ' +
    (x.status === 'PENDING' ? '⏳' : x.status === 'APPROVED' ? '✅ ' + faE(x.projectId) : '✖️') +
    '<br>📂 <b>' + faE(x.text) + '</b><br><small>' + faE(x.reason || '') + (x.voiceEN ? ' 🎤 “' + faE(x.voiceEN) + '”' : '') +
    (x.fileUrl ? ' <a href="' + faE(x.fileUrl) + '" target="_blank" rel="noopener">🎧 voice</a>' : '') + '</small>' +
    (x.status === 'PENDING' ? '<div class="db-sir-btns"><button type="button" class="vis-ok" data-r="' + faE(x.requestId) + '">✅ Approve…</button>' +
      '<button type="button" class="vis-no" data-r="' + faE(x.requestId) + '">✖️ Reject…</button></div>' : (x.note ? '<br><small>💬 ' + faE(x.note) + '</small>' : '')) +
    '</div>').join('') : '<p class="hint">No requests.</p>';
  el.querySelectorAll('.vis-ok').forEach(b => b.onclick = () => visApprove(b.dataset.r));
  el.querySelectorAll('.vis-no').forEach(b => b.onclick = () => visReject(b.dataset.r));
}

// Approve: choose the project (best guess from the text first); it is opened if closed and the person added to the crew.
async function visApprove(id) {
  const q = visReqs.find(x => x.requestId === id);
  if (!q) return;
  if (!visAll.projects.length) await visAllLoad();
  const words = String(q.text).toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2);
  const score = (p) => words.filter(w => (p.projectId + ' ' + p.name).toLowerCase().indexOf(w) !== -1).length;
  const list = visAll.projects.slice().sort((a, b) => score(b) - score(a) || (b.open - a.open) || a.projectId.localeCompare(b.projectId));
  const m = faOpenModal('<h3>✅ ' + faE(q.person) + ' – ' + faE(q.text) + '</h3><p class="hint">Which project? If it is closed it will be opened. ' + faE(q.person) + ' is added to its crew.</p>' +
    '<input class="g-input vis-ap-q" placeholder="🔎 Search"><select class="vis-ap-sel" size="8" style="width:100%"></select>' +
    '<div class="form-group"><input class="g-input vis-ap-note" maxlength="300" placeholder="Note for ' + faE(q.person) + ' (optional)"></div>' +
    '<div class="fa-modal-btns"><button class="fa-big fa-yes">✅<span>Approve</span></button><button class="fa-big fa-no">✖️<span>Cancel</span></button></div>');
  const sel = m.querySelector('.vis-ap-sel');
  const fill = () => {
    const s = m.querySelector('.vis-ap-q').value.trim().toLowerCase();
    sel.innerHTML = list.filter(p => !s || (p.projectId + ' ' + p.name).toLowerCase().indexOf(s) !== -1).slice(0, 80)
      .map(p => '<option value="' + faE(p.projectId) + '">' + (p.open ? '🟢 ' : '🔒 ') + faE(p.projectId + ' – ' + faShortName(p.projectId, p.name)) + '</option>').join('');
    if (sel.options.length) sel.selectedIndex = 0;
  };
  fill();
  m.querySelector('.vis-ap-q').oninput = fill;
  m.querySelector('.fa-no').onclick = () => faCloseModal(m);
  m.querySelector('.fa-yes').onclick = async () => {
    if (!sel.value) return;
    const body = { requestId: id, decision: 'APPROVED', projectId: sel.value, note: m.querySelector('.vis-ap-note').value.trim() };
    faCloseModal(m);
    await visDecide(body);
  };
}

async function visReject(id) {
  const q = visReqs.find(x => x.requestId === id);
  const m = faOpenModal('<h3>✖️ ' + faE(q ? q.person + ' – ' + q.text : id) + '</h3>' +
    '<div class="form-group"><input class="g-input vis-rj-note" maxlength="300" placeholder="Why? (the technician sees this)"></div>' +
    '<div class="fa-modal-btns"><button class="fa-big fa-yes">✖️<span>Reject</span></button><button class="fa-big fa-no">↩️<span>Cancel</span></button></div>');
  m.querySelector('.fa-no').onclick = () => faCloseModal(m);
  m.querySelector('.fa-yes').onclick = async () => {
    const note = m.querySelector('.vis-rj-note').value.trim();
    if (!note) { m.querySelector('.vis-rj-note').focus(); return; }
    faCloseModal(m);
    await visDecide({ requestId: id, decision: 'REJECTED', note: note });
  };
}

async function visDecide(body) {
  let r;
  try { r = await callAPI('fa_admin_projectRequestDecide', { body: body }); } catch (e) { r = { success: false, error: e.message }; }
  const msg = document.getElementById('faProjOpenMsg');
  msg.textContent = r && r.success ? (r.status === 'APPROVED' ? '✅ Approved – ' + r.projectId : '✖️ Rejected') : '❌ ' + ((r && r.error) || 'failed');
  visReqLoad();
  if (document.getElementById('visAllBox').open) visAllLoad();
  faLoadProjectsForForms();
}
