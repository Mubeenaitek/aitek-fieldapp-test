// ======================================================
// POINTS (Phase 4): team ring + thank-you on Today (M1), Job finished (M2), badges + team goal + my month (M3/M4),
// points detail with "Ask admin to check" (P1), and the office part (Send thank-you, Settings, checks asked).
// Server: Points.js. No leaderboard, no ranking, nothing about pay anywhere. No emoji: icons come from icons.js.
// ======================================================

let ptTeamData = null, ptTimer = null, ptAudio = null;
const PT_RULES = ['pickup_on_time', 'start_on_arrival', 'photos_all', 'no_problems', 'slip_no_photo', 'slip_finish_no_start', 'slip_after_finish', 'missed_report', 'driver_late', 'crew_late', 'start_nyf'];
const PT_SETTING_KEYS = ['badge_photo_pro', 'badge_on_time', 'badge_clean_bills', 'badge_voice_star', 'badge_stock_keeper', 'badge_customer_signed', 'day_target', 'team_month_target', 'team_reward_text'];

// ---------- M1: Today ----------
function ptInit() {
  if (!faSession || !faIsTech() || ptTimer) return;
  try { ptTeamData = JSON.parse(localStorage.getItem(faStoreKey('fa_pt_team')) || 'null'); } catch (e) { ptTeamData = null; }   // saved copy first
  ptRenderCard();
  ptLoadTeam();
  ptTimer = setInterval(() => { if (faSession && faIsTech() && navigator.onLine && !document.hidden) ptLoadTeam(); }, 300000);
}
async function ptLoadTeam() {
  try {
    const r = await callAPI('fa_points_team');
    if (r && r.success) { ptTeamData = r; localStorage.setItem(faStoreKey('fa_pt_team'), JSON.stringify(r)); }
  } catch (e) { /* keep the saved copy */ }
  ptRenderCard();
}

function ptRing(points, target) {
  const R = 30, C = 2 * Math.PI * R, frac = target > 0 ? Math.max(0, Math.min(points / target, 1)) : 0;
  return '<svg class="pt-ring" viewBox="0 0 72 72" role="img" aria-label="' + faE(faT('pt_day_of', { n: points, t: target })) + '">' +
    '<circle cx="36" cy="36" r="' + R + '" fill="none" stroke="#DDE1E7" stroke-width="8"/>' +
    '<circle cx="36" cy="36" r="' + R + '" fill="none" stroke="#1E6FD9" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + (C * frac).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 36 36)"/>' +
    '<text x="36" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#0B3A73">' + faE(points) + '</text></svg>';
}

function ptRenderCard() {
  const box = document.getElementById('faPointsCard');
  if (!box) return;
  if (!faSession || !faIsTech() || !ptTeamData || !ptTeamData.day) { box.innerHTML = ''; box.dataset.sig = ''; return; }
  const d = ptTeamData, th = d.thanks;
  const html = '<div class="pt-card" role="button" tabindex="0" aria-label="' + faE(faT('tab_points')) + '">' +
    '<div class="pt-card-top">' + ptRing(d.day.points, d.day.target) +
    '<div class="pt-card-txt"><b>' + faE(faT('pt_day_title')) + '</b><span>' + faE(faT('pt_day_of', { n: d.day.points, t: d.day.target })) + '</span>' +
    '<span class="pt-streak">' + faIco('star') + faE(d.streak > 0 ? faT('pt_streak', { n: d.streak }) : faT('pt_streak0')) + '</span></div></div>' +
    (th ? '<div class="pt-thanks"><b>' + faE(faT('pt_thanks')) + '</b>' + (th.text ? '<p>' + faE(th.text) + '</p>' : '') +
      (th.hasVoice ? '<button type="button" class="fa-big pt-play" data-id="' + faE(th.thanksId) + '">' + faIco('voice') + '<span>' + faE(faT('pt_play')) + '</span></button>' : '') + '</div>' : '') + '</div>';
  if (box.dataset.sig === html) return;
  box.dataset.sig = html; box.innerHTML = html;
  const card = box.querySelector('.pt-card');
  card.onclick = (e) => { if (!e.target.closest('.pt-play')) faSelectTab('points'); };
  card.onkeydown = (e) => { if (e.key === 'Enter') faSelectTab('points'); };
  const p = box.querySelector('.pt-play');
  if (p) p.onclick = () => ptPlay(p.dataset.id);
}

async function ptPlay(id) {
  try {
    const r = await callAPI('fa_points_thanksAudio', { body: { thanksId: id } });
    if (!r || !r.success) { faToast(faErrMsg(r), 'bad'); return; }
    if (ptAudio) ptAudio.pause();
    ptAudio = new Audio('data:' + r.mime + ';base64,' + r.base64); ptAudio.play();
  } catch (e) { faToast(navigator.onLine ? faErrMsg({ code: 'ERROR' }) : faT('offline'), 'warn'); }
}

// ---------- M2: Job finished ----------
function ptReason(l) { return faT(l.reasonKey) || l.rule; }
function ptLineHtml(l) {
  const chip = l.status === 'NOT-YOUR-FAULT' ? '<span class="pt-chip pt-chip-nyf">' + faE(faT('pt_nyf')) + '</span>' : l.status === 'WAIVED' ? '<span class="pt-chip pt-chip-ok">' + faE(faT('pt_waived')) + '</span>' : '';
  const dim = l.status !== 'ACTIVE' ? ' pt-dim' : '';
  return '<div class="pt-line' + dim + '"><b class="pt-pts ' + (l.points < 0 ? 'pt-neg' : 'pt-pos') + '">' + (l.points > 0 ? '+' : '') + l.points + '</b><span class="pt-why">' + faE(ptReason(l)) + (l.team ? ' <small>(' + faE(faT('pt_team_line')) + ')</small>' : '') + '</span>' + chip + '</div>';
}

function ptOnSaved(rec, res) {
  if (res && res.dropOff && typeof trLoadMine === 'function') trRefresh();   // show the drop-off at once
  if (rec && rec.type === 'FINISH' && res && res.points && res.points.lines) ptCelebrate(res.points);
  if (rec && ['FINISH', 'DONE', 'START'].indexOf(rec.type) !== -1) setTimeout(ptLoadTeam, 1500);
}

function ptCelebrate(p) {
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cols = ['#0B3A73', '#1E6FD9', '#F5B301', '#1F9D55', '#E94B35'];
  let cf = '';
  if (!reduce) for (let i = 0; i < 28; i++) cf += '<i class="pt-cf" style="--x:' + Math.round(Math.random() * 100) + '%;--d:' + (Math.random() * 0.8).toFixed(2) + 's;--c:' + cols[i % cols.length] + '"></i>';
  const big = p.teamTotal ? faT('pt_job_team', { n: p.teamTotal }) : faT('pt_job_total', { n: p.total });
  const m = faOpenModal('<div class="pt-party">' + cf + '</div><div class="pt-done">' + faIco('star') + '<h3>' + faE(faT('pt_job_done')) + '</h3>' +
    '<div class="pt-bignum">' + faE(big) + '</div>' + (p.teamTotal ? '<div class="pt-sub">' + faE(faT('pt_job_total', { n: p.total })) + '</div>' : '') +
    '<div class="pt-lines">' + p.lines.map(ptLineHtml).join('') + '</div>' +
    '<div class="fa-modal-btns"><button class="fa-big pt-ok">' + faIco('yes') + '<span>' + faE(faT('pt_ok')) + '</span></button></div></div>', 'fa-sheet pt-modal');
  m.querySelector('.pt-ok').onclick = () => faCloseModal(m);
}

// ---------- M3 / M4 / P1: the Points tab ----------
function pointsShow() {
  const el = document.getElementById('pointsApp');
  if (!el || !faSession) return;
  el.innerHTML = (faIsAdmin() ? '<div id="ptAdmin"></div>' : '') + (faIsTech() ? '<div id="ptMe"></div>' : '');
  if (faIsTech()) ptLoadMe();
  if (faIsAdmin()) ptLoadAdmin();
}

async function ptCall(action, body) {
  const r = await callAPI(action, { body: body || {} });
  if (!r || !r.success) { const e = new Error('x'); e.res = r; throw e; }
  return r;
}
function ptFail(e) { faToast(e && e.res ? faErrMsg(e.res) : (navigator.onLine ? faErrMsg({ code: 'ERROR' }) : faT('offline')), 'bad'); }

async function ptLoadMe() {
  const box = document.getElementById('ptMe');
  if (!box) return;
  box.innerHTML = faSkeleton ? faSkeleton(2) : '';
  try {
    const [team, month, badges, mine] = await Promise.all([ptCall('fa_points_team'), ptCall('fa_points_month'), ptCall('fa_points_badges'), ptCall('fa_points_mine')]);
    ptTeamData = team; ptRenderCard();
    ptRenderMe(box, team, month, badges, mine);
  } catch (e) { box.innerHTML = '<p class="hint">' + faE(navigator.onLine ? faErrMsg({ code: 'ERROR' }) : faT('offline')) + '</p><button type="button" class="fa-big pt-retry">' + faIco('retry') + '<span>' + faE(faT('retry')) + '</span></button>'; box.querySelector('.pt-retry').onclick = ptLoadMe; }
}

function ptRenderMe(box, team, month, badges, mine) {
  const E = faE, T = faT;
  let h = '<h3 class="tr-h">' + faIco('star') + '<span>' + E(T('tab_points').replace(/^\S+\s/, '')) + '</span></h3>';
  if (team.month && team.month.target) {   // the goal card exists only once the owner has set a target
    const g = team.month, pct = Math.max(0, Math.min(100, Math.round(g.points * 100 / g.target)));
    h += '<div class="pt-goal"><b>' + E(T('pt_goal_title')) + '</b><div class="pt-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + g.target + '" aria-valuenow="' + g.points + '"><i style="width:' + pct + '%"></i></div>' +
      '<div class="pt-goal-row"><span>' + E(T('pt_day_of', { n: g.points, t: g.target })) + '</span><span>' + E(T('pt_goal_left', { n: g.daysLeft })) + '</span></div>' +
      (g.reward ? '<div class="pt-reward"><b>' + E(T('pt_goal_reward')) + ':</b> ' + E(g.reward) + '</div>' : '') + '</div>';
  }
  h += '<div class="pt-month"><b>' + E(T('pt_my_month')) + '</b><div class="pt-month-grid">' +
    [['pt_plus', '+' + month.plus], ['pt_minus', String(month.minus)], ['pt_total', String(month.total)], ['pt_good_days', String(month.goodDays)]].map(x => '<div><small>' + E(T(x[0])) + '</small><b>' + E(x[1]) + '</b></div>').join('') + '</div></div>';
  h += '<h4 class="tr-h2">' + E(T('pt_badges')) + '</h4><div class="pt-badges">' + badges.badges.map(b => {
    const pct = Math.min(100, Math.round(b.count * 100 / b.target));
    return '<div class="pt-badge' + (b.done ? ' pt-badge-done' : '') + '"><div class="pt-badge-ic">' + faIco('star') + '</div><b>' + E(T('pt_b_' + b.key)) + '</b>' +
      '<div class="pt-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + b.target + '" aria-valuenow="' + Math.min(b.count, b.target) + '"><i style="width:' + pct + '%"></i></div>' +
      '<small>' + E(b.done ? T('pt_b_got') : T('pt_day_of', { n: b.count, t: b.target })) + '</small></div>';
  }).join('') + '</div>';
  h += '<h4 class="tr-h2">' + E(T('pt_lines')) + '</h4>';
  if (!mine.lines.length) h += '<p class="hint">' + E(T('pt_none')) + '</p>';
  mine.lines.forEach(l => {
    h += '<div class="pt-row" data-id="' + E(l.pointId) + '"><div class="pt-row-date">' + E(l.date) + (l.projectId ? ' · ' + E(l.projectId) : '') + '</div>' + ptLineHtml(l) +
      '<details class="pt-how"><summary>' + E(T('pt_how')) + '</summary><p>' + E(T(l.tipKey)) + '</p></details>';
    if (l.points < 0 && l.status === 'ACTIVE') {
      h += l.review === 'OPEN' ? '<div class="pt-asked">' + E(T('pt_asked')) + '</div>' : '<button type="button" class="fa-big pt-askbtn">' + faIco('send') + '<span>' + E(T('pt_ask')) + '</span></button>';
    }
    h += '</div>';
  });
  box.innerHTML = h;
  box.querySelectorAll('.pt-askbtn').forEach(b => b.onclick = () => ptAskSheet(b.closest('.pt-row').dataset.id));
}

function ptAskSheet(pointId) {
  const E = faE, T = faT;
  const m = faOpenModal('<h3>' + faIco('send') + ' ' + E(T('pt_ask')) + '</h3><label class="tr-lbl">' + E(T('pt_ask_why')) + '<input type="text" id="ptAskTxt" class="tr-in" maxlength="300" autocomplete="off"></label>' +
    '<div class="fa-modal-btns"><button class="fa-big tr-go pt-go">' + faIco('send') + '<span>' + E(T('send')) + '</span></button><button class="fa-big tr-no">' + faIco('cancel') + '<span>' + E(T('cancel')) + '</span></button></div>', 'fa-sheet');
  m.querySelector('.tr-no').onclick = () => faCloseModal(m);
  m.querySelector('.pt-go').onclick = async (ev) => {
    ev.currentTarget.disabled = true;
    try { await ptCall('fa_points_ask', { pointId: pointId, text: m.querySelector('#ptAskTxt').value.trim() }); faCloseModal(m); faToast(T('pt_ask_sent')); ptLoadMe(); }
    catch (e) { ptFail(e); ev.currentTarget.disabled = false; }
  };
}

// ---------- Office part ----------
async function ptLoadAdmin() {
  const box = document.getElementById('ptAdmin');
  if (!box) return;
  box.innerHTML = '<p class="hint">' + faE(faT('tr_loading')) + '</p>';
  try {
    const [rev, set, all, tp] = await Promise.all([ptCall('fa_admin_points_reviews'), ptCall('fa_admin_settings_get'), ptCall('fa_admin_points_all'), ptCall('fa_admin_tasksPhoto', { date: ptPhotoDate })]);
    ptRenderAdmin(box, rev, set, all, tp);
  } catch (e) { box.innerHTML = '<p class="hint">' + faE(navigator.onLine ? faErrMsg({ code: 'ERROR' }) : faT('offline')) + '</p>'; }
}

let ptPhotoDate = '';
function ptRenderAdmin(box, rev, set, all, tp) {
  const E = faE, T = faT;
  let h = '<h3 class="tr-h">' + faIco('star') + '<span>' + E(T('pt_adm_title')) + '</span></h3>' +
    '<div class="pt-admin-card"><b>' + E(T('pt_thank_title')) + '</b><label class="tr-lbl">' + E(T('pt_thank_ph')) + '<input type="text" id="ptThText" class="tr-in" maxlength="300" autocomplete="off"></label>' +
    '<div class="tr-btns"><button type="button" class="fa-big pt-th-voice">' + faIco('voice') + '<span>' + E(T('pt_thank_voice')) + '</span></button><button type="button" class="fa-big pt-th-send">' + faIco('send') + '<span>' + E(T('send')) + '</span></button></div><div class="pt-th-ok" style="display:none">' + E(T('tr_photo_added')) + '</div></div>';
  h += '<h4 class="tr-h2">' + E(T('pt_reviews')) + '</h4>';
  if (!rev.open.length) h += '<p class="hint">' + E(T('pt_no_reviews')) + '</p>';
  rev.open.forEach(r => {
    h += '<div class="tr-req" data-rid="' + E(r.reviewId) + '"><div><b>' + E(r.person) + '</b> · ' + E(r.line ? r.line.date : '') + (r.line ? ' · ' + E(ptReason(r.line)) + ' ' + r.line.points : '') + '</div>' + (r.text ? '<div class="tr-why">' + E(r.text) + '</div>' : '') +
      '<div class="tr-btns"><button type="button" class="fa-big pt-dec" data-s="APPROVED">' + faIco('yes') + '<span>' + E(T('pt_approve')) + '</span></button><button type="button" class="fa-big pt-dec" data-s="REJECTED">' + faIco('no') + '<span>' + E(T('pt_reject')) + '</span></button></div></div>';
  });
  h += '<h4 class="tr-h2">' + E(T('pt_settings')) + '</h4><div class="pt-set">' + set.settings.map(s => '<label class="tr-lbl">' + E(T('pt_set_' + s.key)) +
    '<span class="pt-set-row"><input class="tr-in" data-key="' + E(s.key) + '" value="' + E(s.value) + '" ' + (s.key === 'team_reward_text' ? 'maxlength="200"' : 'inputmode="numeric"') + '><button type="button" class="fa-big pt-set-save">' + faIco('save') + '<span>' + E(T('pt_save')) + '</span></button></span></label>').join('') + '</div>';
  h += '<h4 class="tr-h2">' + E(T('pt_photo_list')) + '</h4><label class="tr-lbl"><input type="date" id="ptPhDate" class="tr-in" value="' + E(tp.date) + '"></label>';
  if (!tp.tasks.length) h += '<p class="hint">' + E(T('pt_photo_none')) + '</p>';
  tp.tasks.forEach(t => { h += '<label class="pt-photo-box"><input type="checkbox" class="pt-ph" data-p="' + E(t.projectId) + '" data-n="' + t.taskNo + '"' + (t.photoRequired ? ' checked' : '') + '><span>' + E(t.projectId) + ' · ' + E(t.en) + '</span></label>'; });
  h += '<button type="button" class="fa-big pt-oldrule">' + faIco('retry') + '<span>' + E(T('pt_old_rule')) + '</span></button>';
  h += '<h4 class="tr-h2">' + E(T('pt_people')) + '</h4>' + all.people.map(p => '<div class="tr-link"><span>' + E(p.person) + '</span><b>' + p.total + '</b></div>').join('');
  box.innerHTML = h;
  let voice = null;
  box.querySelector('.pt-th-voice').onclick = async () => { const v = await faRecordVoice('pt_thank_voice', false); if (v) { voice = v; box.querySelector('.pt-th-ok').style.display = ''; } };
  box.querySelector('.pt-th-send').onclick = async (ev) => {
    const text = box.querySelector('#ptThText').value.trim();
    ev.currentTarget.disabled = true;
    try { await ptCall('fa_admin_thanks', { text: text, files: voice ? [voice] : [], clientId: faUid() }); faToast(T('pt_thank_sent')); box.querySelector('#ptThText').value = ''; voice = null; box.querySelector('.pt-th-ok').style.display = 'none'; }
    catch (e) { ptFail(e); }
    ev.currentTarget.disabled = false;
  };
  box.querySelector('#ptPhDate').onchange = (ev) => { ptPhotoDate = ev.target.value; ptLoadAdmin(); };
  box.querySelectorAll('.pt-ph').forEach(c => c.onchange = async () => {
    try { await ptCall('fa_admin_taskPhoto', { date: tp.date, projectId: c.dataset.p, taskNo: Number(c.dataset.n), required: c.checked }); faToast(T('pt_saved')); } catch (e) { c.checked = !c.checked; ptFail(e); }
  });
  box.querySelector('.pt-oldrule').onclick = async () => { try { const r = await ptCall('fa_admin_points_oldRule'); faToast(T('pt_old_rule_done', { n: r.waived })); } catch (e) { ptFail(e); } };
  box.querySelectorAll('.pt-dec').forEach(b => b.onclick = async () => {
    b.disabled = true;
    try { await ptCall('fa_admin_points_decide', { reviewId: b.closest('.tr-req').dataset.rid, status: b.dataset.s }); faToast(T('pt_saved')); ptLoadAdmin(); } catch (e) { ptFail(e); b.disabled = false; }
  });
  box.querySelectorAll('.pt-set-save').forEach(b => b.onclick = async () => {
    const inp = b.parentNode.querySelector('input'); b.disabled = true;
    try { await ptCall('fa_admin_settings_set', { key: inp.dataset.key, value: inp.value }); faToast(T('pt_saved')); } catch (e) { ptFail(e); }
    b.disabled = false;
  });
}
