// AITEK InstallPro - Admin > Dispatch (Dispatch.js on the server).
// The Claude skill writes one row per job visit into the DispatchQueue tab. Admin reads the card,
// sees what the checks found, types a reason if a problem can be overridden, and approves.
// Only then are the Jobs, the pickup and the alerts made. Nothing is told to anyone before.
// Admin only: a technician never gets this screen or its data (the routes are admin-only on the server too).
// Customer contact and site access are shown here, in the detail sheet, and nowhere else.

let dspData = { pending: [], decided: [] };

function dspDate(d) {
  if (!d) return '';
  const loc = { ml: 'ml-IN', bn: 'bn-BD' }[faLang()] || 'en-GB';
  try { return new Date(d + 'T12:00:00+03:00').toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return d; }
}

function dspNames(list) { return (list || []).join(', '); }

// A check in plain words (the server only sends the code and the facts).
function dspCheckText(c) {
  const v = Object.assign({}, c.vars || {});
  if (v.date) v.date = dspDate(v.date);
  if (v.what) v.what = String(v.what).split(', ').map(w => faT('dsp_w_' + w)).join(', ');
  return faT('dsp_c_' + c.code, v);
}

function dspProblemCount(r) { return (r.checks || []).filter(c => !c.warn).length; }

function dspChip(status) {
  return '<span class="dsp-chip dsp-chip-' + faE(status) + '">' + faE(faT('dsp_s_' + status)) + '</span>';
}

function dspCard(r, i, list) {
  const n = dspProblemCount(r);
  return '<button type="button" class="dsp-card" data-l="' + list + '" data-i="' + i + '">' +
    '<span class="dsp-top"><b>' + faE(faShortName(r.projectId, r.projectName) || r.projectId) + '</b>' + dspChip(r.status) +
    (n ? '<span class="dsp-bad" aria-label="' + faE(faT('dsp_problems', { n: n })) + '">' + n + '</span>' : '') + '</span>' +
    '<span class="dsp-sub">' + faE([dspDate(r.jobDate), r.siteArrival ? faT('dsp_site') + ' ' + r.siteArrival : '', r.pickupTime ? faT('dsp_pickup') + ' ' + r.pickupTime : ''].filter(Boolean).join(' · ')) + '</span>' +
    '<span class="dsp-sub">' + faE([r.driver ? faT('dsp_driver') + ' ' + r.driver : '', r.crew.length ? faT('dsp_crew') + ' ' + dspNames(r.crew) : ''].filter(Boolean).join(' · ')) + '</span>' +
    '</button>';
}

async function dispatchLoad() {
  const el = document.getElementById('faDispatchQ');
  if (!el || !faIsAdmin()) return;
  el.innerHTML = '<h3>' + faIco('jobs') + ' ' + faE(faT('dsp_title')) + '</h3>' + faSkeleton(2);
  let r = null;
  try { r = await callAPI('fa_admin_dispatchList'); } catch (e) { r = null; }
  if (!r || !r.success) { el.innerHTML = '<h3>' + faIco('jobs') + ' ' + faE(faT('dsp_title')) + '</h3><p class="hint">' + faE(faT('dsp_load_fail')) + '</p>'; return; }
  dspData = r;
  const n = r.pending.length;
  el.innerHTML = '<h3>' + faIco('jobs') + ' ' + faE(faT('dsp_title')) + (n ? ' (' + n + ')' : '') + '</h3>' +
    (n + r.decided.length === 0 ? '<p class="hint dsp-empty">' + faE(faT('dsp_empty')) + '</p>' : '') +
    '<div class="dsp-list">' + r.pending.map((x, i) => dspCard(x, i, 'pending')).join('') + '</div>' +
    (r.decided.length ? '<h4 class="dsp-h4">' + faE(faT('dsp_recent')) + '</h4><div class="dsp-list">' + r.decided.map((x, i) => dspCard(x, i, 'decided')).join('') + '</div>' : '') + '<hr>';
  el.querySelectorAll('.dsp-card').forEach(b => b.onclick = () => dspOpen(dspData[b.dataset.l][+b.dataset.i]));
}

function dspHead(ico, title, sub, cls) {
  return '<div class="f2-head ' + cls + '">' + faIco(ico) + '<div><b>' + faE(title) + '</b>' + (sub ? '<small>' + faE(sub) + '</small>' : '') + '</div></div>';
}

function dspRow(label, value) { return value ? '<div class="dsp-kv"><span>' + faE(label) + '</span><b>' + faE(value) + '</b></div>' : ''; }

function dspDetailHtml(r) {
  const probs = (r.checks || []);
  const blocked = probs.filter(c => c.block);
  const tasks = '<ol class="dsp-tasks">' + r.tasks.map(t => '<li>' + faE(t.text) + (t.photo ? ' <span class="dsp-ph">' + faIco('photo') + faE(faT('dsp_photo')) + '</span>' : '') + '</li>').join('') + '</ol>';
  const probHtml = probs.length ? '<h4 class="dsp-h4">' + faE(faT('dsp_checks')) + '</h4><ol class="f2-probs dsp-probs">' + probs.map((c, i) =>
    '<li class="' + (c.warn ? 'dsp-warn' : '') + '"><span class="f2-n">' + (i + 1) + '</span><span class="f2-why">' + faE(dspCheckText(c)) + '</span></li>').join('') + '</ol>'
    : (r.status === 'PENDING' ? '<p class="dsp-ok">' + faIco('yes') + faE(faT('dsp_no_checks')) + '</p>' : '');
  const made = r.status !== 'PENDING' ? '<h4 class="dsp-h4">' + faE(dspStatusTitle(r)) + '</h4>' +
    '<p class="dsp-res">' + faE(faT('dsp_made_jobs', { n: r.made.jobCount })) + (r.made.transportId ? ' · ' + faE(faT('dsp_made_pickup', { id: r.made.transportId })) : '') + '</p>' +
    (r.result ? '<p class="dsp-res dsp-raw">' + faE(r.result) + '</p>' : '') + '<p class="hint">' + faE(faT('dsp_by', { name: r.decidedBy || '-' }) + (r.decidedAt ? ' · ' + r.decidedAt : '')) + '</p>' : '';
  let act = '';
  if (r.status === 'PENDING') {
    if (blocked.length) act = '<p class="dsp-block">' + faIco('lock') + '<span>' + faE(faT('dsp_blocked')) + '</span></p>';
    else if (r.needsReason) act = '<label class="tr-lbl" for="dspWhy">' + faE(faT('dsp_why')) + '</label><input type="text" id="dspWhy" class="tr-in" maxlength="300" autocomplete="off" placeholder="' + faE(faT('dsp_why_hint')) + '">';
    act += '<div class="fa-modal-btns"><button type="button" class="fa-big dsp-edit">' + faIco('note') + '<span>' + faE(faT('dsp_edit')) + '</span></button></div>';
    act += '<div class="fa-modal-btns">' + (blocked.length ? '' : '<button type="button" class="fa-big dsp-go" ' + (r.needsReason ? 'disabled' : '') + '>' + faIco('yes') + '<span>' + faE(faT('dsp_approve')) + '</span></button>') +
      '<button type="button" class="fa-big dsp-no">' + faIco('no') + '<span>' + faE(faT('dsp_reject')) + '</span></button></div>' +
      '<div class="dsp-rej" hidden><label class="tr-lbl" for="dspRejWhy">' + faE(faT('dsp_rej_why')) + '</label><input type="text" id="dspRejWhy" class="tr-in" maxlength="300" autocomplete="off">' +
      '<div class="fa-modal-btns"><button type="button" class="fa-big dsp-rej-go" disabled>' + faIco('send') + '<span>' + faE(faT('dsp_rej_go')) + '</span></button></div></div>';
  }
  return '<h3>' + faE(faShortName(r.projectId, r.projectName) || r.projectId) + ' ' + dspChip(r.status) + '</h3>' +
    '<p class="hint">' + faE(r.projectId + ' · ' + dspDate(r.jobDate) + ' · ' + r.dispatchId) + '</p>' +
    '<div class="dsp-box">' + dspRow(faT('dsp_site'), r.siteArrival) + dspRow(faT('dsp_pickup'), r.pickupTime) + dspRow(faT('dsp_place'), r.pickupPlace) + dspRow(faT('dsp_lead'), r.leadMinutes === null || r.leadMinutes === undefined ? '' : faT('dsp_min', { n: r.leadMinutes })) +
      dspRow(faT('dsp_driver'), r.driver) + dspRow(faT('dsp_car'), r.car) + dspRow(faT('dsp_passengers'), dspNames(r.passengers)) + dspRow(faT('dsp_crew'), dspNames(r.crew)) + dspRow(faT('dsp_for'), r.customerAssigned) + '</div>' +
    '<h4 class="dsp-h4">' + faE(faT('dsp_tasks')) + '</h4>' + tasks +
    (r.bringNote ? '<h4 class="dsp-h4">' + faE(faT('dsp_bring')) + '</h4><p>' + faE(r.bringNote) + '</p>' : '') +
    ((r.customerContact || r.siteAccessNote) ? '<div class="dsp-priv"><small>' + faIco('lock') + faE(faT('dsp_admin_only')) + '</small>' + dspRow(faT('dsp_contact'), r.customerContact) + dspRow(faT('dsp_access'), r.siteAccessNote) + '</div>' : '') +
    probHtml + made + act +
    '<div class="fa-modal-btns"><button type="button" class="fa-big dsp-close">' + faIco('cancel') + '<span>' + faE(faT('cancel')) + '</span></button></div>';
}

function dspStatusTitle(r) { return faT('dsp_s_' + r.status); }

function dspOpen(r) {
  if (!r) return;
  const m = faOpenModal(dspDetailHtml(r), 'fa-sheet fa-dsp');
  const body = () => m.querySelector('.fa-modal');
  const done = () => { faCloseModal(m); dispatchLoad(); };
  m.querySelectorAll('.dsp-close').forEach(b => b.onclick = () => faCloseModal(m));
  const ed = m.querySelector('.dsp-edit');
  if (ed) ed.onclick = () => dspEditOpen(m, r, done);
  const go = m.querySelector('.dsp-go'), why = m.querySelector('#dspWhy');
  if (why) why.oninput = () => { go.disabled = why.value.trim().length < 5; };
  if (go) go.onclick = () => dspApprove(m, r, why ? why.value.trim() : '', done);
  const no = m.querySelector('.dsp-no'), box = m.querySelector('.dsp-rej');
  if (no) no.onclick = () => { box.hidden = !box.hidden; if (!box.hidden) m.querySelector('#dspRejWhy').focus(); };
  const rw = m.querySelector('#dspRejWhy'), rg = m.querySelector('.dsp-rej-go');
  if (rw) rw.oninput = () => { rg.disabled = rw.value.trim().length < 3; };
  if (rg) rg.onclick = () => dspReject(m, r, rw.value.trim(), done);
  return body;
}

function dspSheet(m, html, done) {
  m.querySelector('.fa-modal').innerHTML = html;
  m.querySelectorAll('.dsp-done').forEach(b => b.onclick = done);
}

function dspSending(m) {
  dspSheet(m, dspHead('clock', faT('dsp_sending'), '', 'f2-wait') + '<div class="dsp-wait" role="status" aria-live="polite"><div class="l3-bars" aria-hidden="true"><i></i><i></i><i></i></div></div>');
}

function dspWaitState(m, again, done) {
  dspSheet(m, dspHead('clock', faT('f2_wait'), '', 'f2-wait') + '<p class="f2-next">' + faE(faT('dsp_wait_body')) + '</p>' +
    '<div class="fa-modal-btns"><button type="button" class="fa-big dsp-try">' + faIco('retry') + '<span>' + faE(faT('f2_try')) + '</span></button>' +
    '<button type="button" class="fa-big dsp-done">' + faIco('cancel') + '<span>' + faE(faT('cancel')) + '</span></button></div>', done);
  m.querySelector('.dsp-try').onclick = again;
}

async function dspApprove(m, r, reason, done) {
  dspSending(m);
  let res;
  try { res = await callAPI('fa_admin_dispatchApprove', { dispatchId: r.dispatchId, overrideReason: reason, clientId: faUid() }); }
  catch (e) { return dspWaitState(m, () => dspApprove(m, r, reason, done), done); }
  if (res && res.success) {
    dspSheet(m, dspHead('yes', faT('dsp_sent'), '', 'f2-ok') + '<ul class="f2-list"><li>' + faE(faT('dsp_made_jobs', { n: res.jobCount })) + '</li><li>' +
      faE(res.transportId ? faT('dsp_sent_pickup', { t: res.pickupTime }) : faT('dsp_sent_nopickup')) + '</li></ul>' +
      '<div class="fa-modal-btns"><button type="button" class="fa-big dsp-done">' + faIco('yes') + '<span>' + faE(faT('f2_done')) + '</span></button></div>', done);
    return;
  }
  // Half made: say exactly which part exists and which does not. Nothing is undone.
  if (res && res.code === 'DISPATCH_FAILED') {
    dspSheet(m, dspHead('no', faT('dsp_part'), faT('f2_kept'), 'f2-bad') + '<ol class="f2-probs"><li class="dsp-made"><span class="f2-n">1</span><span class="f2-why">' + faE(faT('dsp_made_jobs', { n: res.jobCount })) + '</span></li>' +
      '<li><span class="f2-n">2</span><span class="f2-why">' + faE(faT('dsp_pickup_not')) + '</span></li></ol><p class="f2-next">' + faE(faT('dsp_part_next')) + '</p>' +
      '<div class="fa-modal-btns"><button type="button" class="fa-big dsp-done">' + faIco('cancel') + '<span>' + faE(faT('f2_close')) + '</span></button></div>', done);
    return;
  }
  const probs = (res && res.problems) ? res.problems.filter(c => !c.warn) : [];
  dspSheet(m, dspHead('no', faT('dsp_not_sent'), '', 'f2-bad') + '<ol class="f2-probs"><li><span class="f2-n">1</span><span class="f2-why">' + faE((res && res.error) || faErrMsg({ code: 'ERROR' })) + '</span></li>' +
    probs.map((c, i) => '<li><span class="f2-n">' + (i + 2) + '</span><span class="f2-why">' + faE(dspCheckText(c)) + '</span></li>').join('') + '</ol>' +
    '<div class="fa-modal-btns"><button type="button" class="fa-big dsp-done">' + faIco('cancel') + '<span>' + faE(faT('f2_close')) + '</span></button></div>', done);
}

async function dspReject(m, r, reason, done) {
  dspSending(m);
  let res;
  try { res = await callAPI('fa_admin_dispatchReject', { dispatchId: r.dispatchId, reason: reason }); }
  catch (e) { return dspWaitState(m, () => dspReject(m, r, reason, done), done); }
  if (res && res.success) {
    dspSheet(m, dspHead('yes', faT('dsp_s_REJECTED'), '', 'f2-ok') + '<p class="f2-next">' + faE(faT('dsp_rej_note')) + '</p>' +
      '<div class="fa-modal-btns"><button type="button" class="fa-big dsp-done">' + faIco('yes') + '<span>' + faE(faT('f2_done')) + '</span></button></div>', done);
    return;
  }
  dspSheet(m, dspHead('no', faT('dsp_not_sent'), '', 'f2-bad') + '<ol class="f2-probs"><li><span class="f2-n">1</span><span class="f2-why">' + faE((res && res.error) || faErrMsg({ code: 'ERROR' })) + '</span></li></ol>' +
    '<div class="fa-modal-btns"><button type="button" class="fa-big dsp-done">' + faIco('cancel') + '<span>' + faE(faT('f2_close')) + '</span></button></div>', done);
}

// ---- Editing a waiting request ----
// Column -> what the form starts with (the same text the server compares with).
function dspEditValues(r) {
  return { ProjectID: r.projectId, JobDate: r.jobDate, Country: r.country, SiteArrival: r.siteArrival, PickupTime: r.pickupTime, PickupPlace: r.pickupPlace,
    Driver: r.driver, Car: r.car, Passengers: dspNames(r.passengers), Crew: dspNames(r.crew), TaskText: r.tasks.map(t => t.text).join('\n'),
    PhotoTasks: r.tasks.filter(t => t.photo).map(t => t.no).join(', '), BringNote: r.bringNote, CustomerAssigned: r.customerAssigned,
    CustomerContact: r.customerContact, SiteAccessNote: r.siteAccessNote };
}

function dspEditHtml(r) {
  const v = dspEditValues(r), all = (list, extra) => list.concat(extra.filter(x => x && list.indexOf(x) === -1));
  const people = dspData.people || [];
  const field = (col, label, input) => '<label class="tr-lbl" data-col="' + col + '">' + faE(label) + input + '</label>';
  const text = (col, label, type) => field(col, label, '<input type="' + (type || 'text') + '" class="tr-in dsp-in" name="' + col + '" value="' + faE(v[col] || '') + '" autocomplete="off">');
  const area = (col, label, rows) => field(col, label, '<textarea class="tr-in dsp-in" name="' + col + '" rows="' + rows + '">' + faE(v[col] || '') + '</textarea>');
  const pick = (col, label, options) => field(col, label, '<select class="tr-in dsp-in" name="' + col + '">' + options.map(o => '<option value="' + faE(o) + '"' + (o === v[col] ? ' selected' : '') + '>' + faE(o || '-') + '</option>').join('') + '</select>');
  const ticks = (col, label, chosen) => '<fieldset class="dsp-ticks" data-col="' + col + '"><legend>' + faE(label) + '</legend>' + all(people, chosen).map(n =>
    '<label><input type="checkbox" name="' + col + '" value="' + faE(n) + '"' + (chosen.indexOf(n) !== -1 ? ' checked' : '') + '><span>' + faE(n) + '</span></label>').join('') + '</fieldset>';
  return '<h3>' + faIco('note') + ' ' + faE(faT('dsp_edit')) + '</h3><p class="hint">' + faE(r.dispatchId) + '</p><div class="dsp-form">' +
    pick('ProjectID', faT('dsp_e_project'), all(dspData.projects || [], [v.ProjectID])) + text('JobDate', faT('dsp_w_JobDate'), 'date') + text('Country', faT('dsp_e_country')) +
    ticks('Crew', faT('dsp_crew'), r.crew) + text('SiteArrival', faT('dsp_site'), 'time') + area('TaskText', faT('dsp_tasks'), 5) + text('PhotoTasks', faT('dsp_w_PhotoTasks')) +
    text('PickupTime', faT('dsp_pickup'), 'time') + text('PickupPlace', faT('dsp_place')) + pick('Driver', faT('dsp_driver'), all([''].concat(people), [v.Driver])) + text('Car', faT('dsp_car')) +
    ticks('Passengers', faT('dsp_passengers'), r.passengers) + area('BringNote', faT('dsp_bring'), 2) + text('CustomerAssigned', faT('dsp_for')) +
    area('CustomerContact', faT('dsp_contact'), 2) + area('SiteAccessNote', faT('dsp_access'), 2) + '</div>' +
    '<label class="tr-lbl" for="dspEditWhy">' + faE(faT('tr_fix_why')) + '</label><input type="text" id="dspEditWhy" class="tr-in" maxlength="300" autocomplete="off">' +
    '<p class="dsp-block dsp-edit-err" role="alert" hidden></p>' +
    '<div class="fa-modal-btns"><button type="button" class="fa-big dsp-save" disabled>' + faIco('yes') + '<span>' + faE(faT('dsp_save')) + '</span></button>' +
    '<button type="button" class="fa-big dsp-done">' + faIco('cancel') + '<span>' + faE(faT('cancel')) + '</span></button></div>';
}

// Only the columns the admin changed are sent.
function dspEditChanges(m, r) {
  const before = dspEditValues(r), now = {}, out = {};
  m.querySelectorAll('.dsp-in').forEach(i => { now[i.name] = i.value; });
  ['Crew', 'Passengers'].forEach(c => { now[c] = Array.from(m.querySelectorAll('input[name="' + c + '"]:checked')).map(i => i.value).join(', '); });
  Object.keys(now).forEach(c => { if (String(now[c]).trim() !== String(before[c] || '').trim()) out[c] = now[c].trim(); });
  return out;
}

function dspEditOpen(m, r, done) {
  dspSheet(m, dspEditHtml(r), () => faCloseModal(m));
  const why = m.querySelector('#dspEditWhy'), save = m.querySelector('.dsp-save'), err = m.querySelector('.dsp-edit-err'), clientId = faUid();
  why.oninput = () => { save.disabled = why.value.trim().length < 5; };
  save.onclick = async () => {
    save.disabled = true; err.hidden = true;
    let res = null;
    try { res = await callAPI('fa_admin_dispatchEdit', { body: { dispatchId: r.dispatchId, changes: dspEditChanges(m, r), reason: why.value.trim(), clientId: clientId } }); } catch (e) { res = null; }
    if (!res || !res.success) { err.textContent = res ? faErrMsg(res) + (res.columns ? ': ' + res.columns.map(c => faT('dsp_w_' + c)).join(', ') : '') : faT('offline'); err.hidden = false; save.disabled = false; return; }
    faCloseModal(m); faToast(faT('tr_saved'));
    await dispatchLoad();
    dspOpen((dspData.pending || []).find(x => x.dispatchId === r.dispatchId));   // show it again with fresh checks
  };
}
