// ======================================================
// TASKS / SCOPE (admin): progress per project and per system
// ======================================================
// Overview from fa_admin_tasks. Blocked (⏸️ On Hold scope tasks and ❌
// job-card tasks) are shown first and in red. The old System > Task >
// Subtask editor stays below, folded.

let tasksData = null;
let tasksOnlyBlocked = false;

function tasksShow() { tasksLoad(); }

async function tasksLoad() {
  const el = document.getElementById('tasksApp');
  if (!el || !faSession || !(faIsAdmin() || faIsEngineer())) return;
  el.innerHTML = '<p class="hint">⏳ Loading…</p>';
  try {
    const r = await callAPI('fa_admin_tasks', { body: {} });
    if (!r || !r.success) throw new Error((r && r.error) || 'Error');
    tasksData = r;
  } catch (e) { el.innerHTML = '<p class="hint">' + (navigator.onLine ? '❌ ' + faE(e.message) : '📴 ' + faE(faT('offline'))) + '</p>'; return; }
  tasksRender();
}

function tasksBar(pct, cls) {
  if (pct === null || pct === undefined) return '<div class="tk-bar empty"><span>–</span></div>';
  return '<div class="tk-bar' + (cls ? ' ' + cls : '') + '"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i><span>' + pct + '%</span></div>';
}

function tasksRender() {
  const el = document.getElementById('tasksApp');
  const r = tasksData, i = r.insights;
  const list = r.projects.filter(p => !tasksOnlyBlocked || p.blocked.length || p.overdue);
  let h = '<div class="pt-strip">' +
    '<div class="pt-ins"><div class="pt-ins-v">' + i.projects + '</div><div class="pt-ins-l">projects</div></div>' +
    '<div class="pt-ins"><div class="pt-ins-v">' + (i.scopePct === null ? '–' : i.scopePct + '%') + '</div><div class="pt-ins-l">scope done' + (i.scopeTotal ? ' (' + i.scopeDone + '/' + i.scopeTotal + ')' : '') + '</div></div>' +
    '<div class="pt-ins' + (i.blocked ? ' pt-ins-warn' : '') + '"><div class="pt-ins-v">🚫 ' + i.blocked + '</div><div class="pt-ins-l">blocked / ❌</div></div>' +
    '<div class="pt-ins' + (i.overdue ? ' pt-ins-warn' : '') + '"><div class="pt-ins-v">⏰ ' + i.overdue + '</div><div class="pt-ins-l">overdue</div></div></div>' +
    '<label class="tk-filter"><input type="checkbox" id="tkOnly"' + (tasksOnlyBlocked ? ' checked' : '') + '> Only projects with blocked / overdue tasks</label>' +
    (r.unlinked ? '<p class="hint">ℹ️ ' + r.unlinked + ' scope task(s) belong to a Manager.io project that has no Project ID yet – not shown.</p>' : '');
  if (!list.length) h += '<div class="fa-empty">📭<br>' + (tasksOnlyBlocked ? 'Nothing blocked 🎉' : 'No tasks yet.') + '</div>';
  list.forEach(p => {
    h += '<div class="dl-card tk-card' + (p.blocked.length ? ' tk-has-blocked' : '') + '"><div class="dl-card-head"><div><b class="dl-pid">' + faE(p.projectId) + '</b> <span class="dl-pname">' + faE(faShortName(p.projectId, p.name)) + '</span></div>' +
      '<div class="dl-chips">' + (p.blocked.length ? '<span class="bad">🚫 ' + p.blocked.length + ' blocked</span>' : '') + (p.overdue ? '<span class="warn">⏰ ' + p.overdue + ' overdue</span>' : '') + '</div></div>' +
      tasksBar(p.pct, p.blocked.length ? 'blocked' : '') +
      '<div class="tk-sub">' + (p.scope.total ? '📋 Scope ' + p.scope.done + '/' + p.scope.total + (p.scope.active ? ' · ▶️ ' + p.scope.active + ' in progress' : '') : '📋 No scope list yet – job-card tasks shown') +
      (p.jobs.total ? ' · 🗓️ Job cards ' + p.jobs.done + '/' + p.jobs.total + ' (last 60 days)' : '') +
      (p.materials ? ' · 📦 Materials ' + p.materials.pct + '% delivered' : '') + '</div>';
    if (p.blocked.length) h += '<div class="tk-blocked">' + p.blocked.map(b => b.kind === 'SCOPE'
      ? '<div class="tk-b hold">⏸️ <b>On hold</b> · ' + faE(b.system) + ' › ' + faE(b.text) + (b.who ? ' · ' + faE(b.who) : '') + (b.notes ? '<div class="dl-note-text">' + faE(b.notes) + '</div>' : '') + '</div>'
      : '<div class="tk-b prob">❌ <b>' + faE(b.date) + '</b> · task ' + faE(b.taskNo) + ' ' + faE(b.text) + (b.who ? ' · ' + faE(b.who) : '') +
        (b.file ? ' <a class="dl-file" href="' + faE(b.file) + '" target="_blank" rel="noopener">📎</a>' : '') + (b.notes ? '<div class="dl-note-text">' + faE(b.notes) + '</div>' : '') + '</div>').join('') + '</div>';
    if (p.overdueList && p.overdueList.length) h += '<div class="tk-blocked">' + p.overdueList.sort((a, b) => a.due < b.due ? -1 : 1).map(o => '<div class="tk-b late">⏰ <b>Due ' + faE(o.due) + '</b> · ' + faE(o.system) + ' › ' + faE(o.text) +
      ' · ' + faE(o.status) + (o.who ? ' · ' + faE(o.who) : '') + '</div>').join('') + '</div>';
    if (p.systems.length) h += '<div class="tk-systems">' + p.systems.map(s => '<div class="tk-sys"><div class="tk-sys-name">' + faE(s.name) +
      ' <small>' + s.done + '/' + s.total + (s.hold ? ' · ⏸️ ' + s.hold : '') + '</small></div>' + tasksBar(s.pct, s.hold ? 'blocked' : '') + '</div>').join('') + '</div>';
    h += '</div>';
  });
  el.innerHTML = h;
  el.querySelector('#tkOnly').onchange = (e) => { tasksOnlyBlocked = e.target.checked; tasksRender(); };
}
