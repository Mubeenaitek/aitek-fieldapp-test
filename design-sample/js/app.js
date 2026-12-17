// AITEK Field App design sample. Mock only: nothing is sent anywhere, nothing is stored.
(() => {
  "use strict";
  const M = window.MOCK, T = window.T;
  const $ = (s, r = document) => r.querySelector(s);
  const app = $("#app"), guide = $("#guide"), frame = $("#frame");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- state (memory only) ---------- */
  const fresh = () => ({
    pick: null, pin: "",
    started: "07:34", finished: null,
    done: Object.fromEntries(M.jobs[0].tasks.map((k) => [k.no, k.done])),
    rec: false, recSec: 0,
    cat: "materials", claimed: {},
    scan: "idle", serials: {}, dnProject: M.jobs[0].pid,
    ret: M.returns.map((r) => r.qty), reason: "r_unused",
    odo: "", odoErr: "", receipt: false, pettyReceipt: false,
    adm: {}
  });
  let S = fresh();
  let recTimer = 0;

  /* ---------- routing: #/<screen>[/<sub>]?u=<person>&l=<lang> ---------- */
  function parse() {
    const [path, q = ""] = location.hash.replace(/^#\/?/, "").split("?");
    const p = new URLSearchParams(q);
    const [screen = "login", sub = ""] = path.split("/");
    const u = M.people[p.get("u")] ? p.get("u") : null;
    const l = T[p.get("l")] ? p.get("l") : (u ? M.people[u].lang : "en");
    return { screen: u ? screen : "login", sub, u, l };
  }
  const R = () => parse();
  function href(screen, o = {}) {
    const r = R();
    const u = "u" in o ? o.u : r.u, l = o.l || r.l;
    const p = new URLSearchParams();
    if (u) p.set("u", u);
    p.set("l", l);
    return "#/" + screen + "?" + p.toString();
  }
  const go = (screen, o) => {
    const h = href(screen, o);
    if (location.hash === h) render(); else location.hash = h.slice(1);
  };

  /* ---------- helpers ---------- */
  const t = (k, v = {}) => (T[R().l][k] ?? T.en[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n] ?? "");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const icon = (n, c = "") => `<svg class="icon ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const bd = (n) => "BD " + Math.abs(n).toFixed(3);
  const locale = () => ({ en: "en-GB", ml: "ml-IN", bn: "bn-BD" }[R().l]);
  const dateLabel = () => new Date(M.today + "T08:00:00").toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "long" });
  const now = () => new Date().toTimeString().slice(0, 5);
  const person = (id) => M.people[id];
  const tasksL = (k) => k[R().l] || k.en;

  let toastTimer = 0;
  function toast(msg) {
    const el = $("#toast");
    el.innerHTML = icon("ok") + "<span>" + esc(msg) + "</span>";
    el.setAttribute("data-show", "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.removeAttribute("data-show"), 2600);
  }
  function confirmSheet(title, text, yes, no) {
    const d = $("#sheet");
    $("#sheet-title").textContent = title;
    $("#sheet-text").textContent = text || "";
    $("#sheet-text").hidden = !text;
    $("#sheet-yes").textContent = yes;
    $("#sheet-no").textContent = no;
    return new Promise((res) => {
      d.addEventListener("close", () => res(d.returnValue === "yes"), { once: true });
      d.showModal();
    });
  }

  /* ---------- chrome ---------- */
  const LANGS = [["en", "EN", "English"], ["ml", "മല", "Malayalam"], ["bn", "বাং", "Bengali"]];
  function langSwitch() {
    const l = R().l;
    return `<div class="langs" role="group" aria-label="Language">${LANGS.map(([k, s, n]) =>
      `<button type="button" lang="${k}" aria-label="${n}" aria-pressed="${k === l}" data-lang="${k}" id="lang-${k}">${s}</button>`).join("")}</div>`;
  }
  function topbar(withUser) {
    const r = R();
    const who = withUser && r.u ? `<button type="button" class="who" id="who" aria-label="${esc(t("change_user"))}: ${esc(person(r.u).name)}">${person(r.u).initials}</button>` : "";
    return `<header class="topbar"><img class="logo" src="assets/brand/aitek-logo-lockup-on-blue.png" alt="AITEK" width="72" height="40"><span class="spacer"></span>${langSwitch()}${who}</header>`;
  }
  const TAB_ICON = { today: "today", tasks: "tasks", petty: "petty", goods: "goods", car: "car", admin: "admin" };
  function tabbar() {
    const r = R();
    const tabs = M.tabs[person(r.u).role];
    return `<nav class="tabbar" aria-label="Main">${tabs.map((k) =>
      `<a href="${href(k === "goods" ? "goods/receive" : k)}" id="tab-${k}" ${r.screen === k ? 'aria-current="page"' : ""}>${icon(TAB_ICON[k])}<span>${esc(t(k))}</span></a>`).join("")}</nav>`;
  }
  function head(title, sub, art) {
    return `<div class="screen-head"><div><h1>${esc(title)}</h1>${sub ? `<p class="sub">${sub}</p>` : ""}</div>${art ? `<img class="art" src="assets/drawings/${art}.svg" alt="" width="120" height="72">` : ""}</div>`;
  }

  /* ---------- screens ---------- */
  function scrLogin() {
    const r = R();
    const people = Object.entries(M.people);
    const roleL = { tech: "tech", engineer: "engineer", admin: "admin_role" };
    const pinPart = S.pick ? `
      <section class="pin" aria-labelledby="pin-h">
        <h2 id="pin-h">${esc(t("pin"))}</h2>
        <div class="dots" role="img" aria-label="${S.pin.length} / 4">${[0, 1, 2, 3].map((i) => `<i ${i < S.pin.length ? "data-on" : ""}></i>`).join("")}</div>
        <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" class="key" data-key="${n}" id="key-${n}">${n}</button>`).join("")}
          <button type="button" class="key key-plain" data-act="pin-back" id="key-back">${esc(t("back"))}</button>
          <button type="button" class="key" data-key="0" id="key-0">0</button>
          <button type="button" class="key key-plain" data-act="pin-del" id="key-del">${esc(t("del"))}</button></div>
        <p class="pin-note">${esc(t("pin_note"))}</p>
      </section>` : "";
    return `<div class="login">${topbar(false)}
      <main class="login-body">
        <div class="login-hero">
          <div><h1>${esc(S.pick ? person(S.pick).name : t("who"))}</h1><p class="sub">${esc(S.pick ? t(roleL[person(S.pick).role]) : t("pick_name"))}</p></div>
          <div class="login-art" aria-hidden="true">
            <canvas class="sphere" id="sphere" width="100" height="100"></canvas>
            <div class="ring"><svg viewBox="0 0 100 100"><defs><path id="ring-path" d="M50,50 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0"/></defs><text><textPath href="#ring-path" textLength="258" lengthAdjust="spacing">We Design / We Install / We Support /</textPath></text></svg></div>
          </div>
        </div>
        ${S.pick ? pinPart : `<div class="people" role="group" aria-label="${esc(t("who"))}">${people.map(([id, p]) =>
          `<button type="button" class="person-btn" data-pick="${id}" id="pick-${id}" aria-pressed="false"><span class="avatar">${p.initials}</span><span>${esc(p.name)}</span><span class="role">${esc(t(roleL[p.role]))}</span></button>`).join("")}</div>`}
      </main></div>`;
  }

  function scrToday() {
    const j = M.jobs[0];
    const started = !!S.started, finished = !!S.finished;
    const crew = j.crew.map(([id, role]) => `<span class="person"><span class="avatar" aria-hidden="true">${person(id).initials}</span>${esc(person(id).name)}${role ? ` <span class="role">${esc(t("lead"))}</span>` : ""}</span>`).join("");
    const tasks = j.tasks.map((k) => {
      const d = S.done[k.no];
      const txt = esc(tasksL(k));
      return `<li class="task" ${d ? "data-done" : ""} ${!started || finished ? "data-off" : ""}>
        <button type="button" class="tick" data-tick="${k.no}" id="tick-${k.no}" aria-pressed="${d}" ${d ? 'aria-disabled="true"' : ""} aria-label="${esc(t("done"))}: ${txt}">${d ? icon("check") : ""}</button>
        <div class="task-body"><p class="task-text">${txt}</p>${d ? `<div class="task-status"><span class="lock">${icon("lock")}${esc(t("done"))}</span>
        ${!finished ? `<button type="button" class="btn btn-text" data-undo="${k.no}" id="undo-${k.no}">${esc(t("undo"))}</button>` : ""}</div>` : ""}</div></li>`;
    }).join("");
    const startBtn = started
      ? `<button type="button" class="btn btn-big" disabled id="btn-start">${icon("check")}${esc(t("started", { t: S.started }))}</button>`
      : `<button type="button" class="btn btn-primary btn-big" data-act="start" id="btn-start">${icon("play")}${esc(t("start"))}</button>`;
    const finBtn = finished
      ? `<button type="button" class="btn btn-big" disabled id="btn-finish">${icon("check")}${esc(t("finished", { t: S.finished }))}</button>`
      : `<button type="button" class="btn btn-navy btn-big" data-act="finish" id="btn-finish" ${started ? "" : "disabled"}>${icon("stop")}${esc(t("finish"))}</button>`;
    const mm = String(Math.floor(S.recSec / 60)), ss = String(S.recSec % 60).padStart(2, "0");
    return head(t("today"), esc(dateLabel()), null) + `
      <p class="sync">${icon("cloud")}${esc(t("all_saved"))}</p>
      <article class="card" aria-labelledby="job-h">
        <div class="card-head"><div><span class="pid">${j.pid}</span><h2 id="job-h" style="margin-top:8px">${esc(j.name)}</h2></div>
          <img class="art" src="assets/drawings/install.svg" alt="" width="120" height="72" style="width:110px;height:64px;object-fit:contain"></div>
        <div class="meta"><span>${icon("clock")}<span class="num">${j.time}</span></span><span>${icon("pin")}${esc(j.place)}</span></div>
        <div class="crew" aria-label="${esc(t("crew"))}">${crew}</div>
        <hr class="divider">
        <div class="row-2">${startBtn}${finBtn}</div>
        <h3 class="section-title">${esc(t("work_list"))}</h3>
        <ul class="tasks">${tasks}</ul>
        <div class="tiles">
          <button type="button" class="tile ${S.rec ? "is-rec" : ""}" data-act="voice" id="btn-voice" aria-pressed="${S.rec}">${icon("mic")}<span>${S.rec ? esc(t("recording")) + ` <span class="num">${mm}:${ss} / 2:00</span>` : esc(t("voice"))}</span></button>
          <button type="button" class="tile" data-act="photo" id="btn-photo">${icon("camera")}<span>${esc(t("photo"))}</span></button>
        </div>
        <button type="button" class="btn btn-ghost btn-big btn-block" data-act="report" id="btn-report">${icon("report")}${esc(t("report"))}</button>
      </article>`;
  }

  function scrTasks() {
    const l = R().l;
    const j = M.tomorrow[0];
    const list = (arr) => `<ul class="recent">${arr.map((x) => `<li><span>${esc(x)}</span></li>`).join("")}</ul>`;
    return head(t("tasks"), esc(t("prep")), "cabling") + `
      <h2 class="section-title">${esc(t("coming"))}</h2>
      <article class="card" aria-labelledby="tmr-h">
        <div class="card-head"><div><span class="chip chip-info">${esc(t("tomorrow"))}</span><h2 id="tmr-h" style="margin-top:8px">${esc(j.name)}</h2></div><span class="pid">${j.pid}</span></div>
        <div class="meta"><span>${icon("clock")}<span class="num">${j.time}</span></span><span>${icon("pin")}${esc(j.place)}</span></div>
        <div class="crew">${j.crew.map((id) => `<span class="person"><span class="avatar" aria-hidden="true">${person(id).initials}</span>${esc(person(id).name)}</span>`).join("")}</div>
        <hr class="divider">
        <h3 class="section-title">${esc(t("work_list"))}</h3>${list(j.tasks[l])}
        <h3 class="section-title">${esc(t("materials"))}</h3>${list(j.materials[l])}
        <h3 class="section-title">${esc(t("tools"))}</h3>${list(j.tools[l])}
      </article>
      <div class="card empty"><img src="assets/drawings/support.svg" alt="" width="200" height="120"><h2>${esc(t("none_week"))}</h2><p>${esc(t("none_week_hint"))}</p></div>`;
  }

  function scrPetty() {
    const p = person(R().u);
    const hold = p.balance >= 0;
    const cats = [["materials", "cable"], ["food", "food"], ["tools", "tool"], ["parking", "parking"], ["taxi", "car"], ["other", "other"]];
    const bills = M.bills.map((b) => {
      const c = S.claimed[b.id];
      return `<article class="card bill" aria-labelledby="bill-${b.id}">
        <div class="thumb" aria-hidden="true">${icon("receipt", "icon-lg")}</div>
        <div><div class="bill-top"><h3 id="bill-${b.id}" class="section-title">${esc(b.supplier)}</h3><span class="bill-amt">${bd(b.amount)}</span></div>
          <p class="small">${esc(t("bill", { n: b.billNo }))}, ${esc(b.date)}</p><p class="small"><span class="pid" style="margin-top:6px">${b.pid}</span></p></div>
        <div class="bill-actions">${c ? `<span class="chip chip-warn">${icon("clock")}${esc(t("claimed"))}</span>`
          : `<button type="button" class="btn btn-primary btn-block" data-claim="${b.id}" id="claim-${b.id}">${icon("receipt")}${esc(t("claim"))}</button>`}</div>
      </article>`;
    }).join("");
    const other = `<div class="card form">
        <div class="fieldset"><label for="p-amt">${esc(t("amount"))}</label><input class="input" id="p-amt" inputmode="decimal" autocomplete="off" placeholder="0.000"><p class="help"></p></div>
        <button type="button" class="photo-slot" data-act="petty-receipt" id="p-receipt" ${S.pettyReceipt ? "data-taken" : ""}>${icon(S.pettyReceipt ? "ok" : "camera")}<span>${esc(S.pettyReceipt ? t("receipt_ok") : t("receipt"))}</span></button>
        <button type="button" class="btn btn-primary btn-big btn-block" data-act="petty-save" id="p-save">${esc(t("save"))}</button></div>`;
    return head(t("petty"), "", "docchain") + `
      <section class="balance" aria-labelledby="bal-h">
        <h2 id="bal-h" class="label" style="color:inherit;font-weight:500">${esc(t("balance"))}</h2>
        <p class="amount">${bd(p.balance)}</p>
        <p class="which">${icon(hold ? "petty" : "return")}${esc(hold ? t("you_hold") : t("owed"))}</p>
        <p class="note">${esc(hold ? t("hold_note") : t("owed_note"))}</p>
      </section>
      <h2 class="section-title">${esc(t("what_for"))}</h2>
      <div class="tiles tiles-3" role="group" aria-label="${esc(t("what_for"))}">${cats.map(([k, ic]) =>
        `<button type="button" class="tile" data-cat="${k}" id="cat-${k}" aria-pressed="${S.cat === k}">${icon(ic)}<span>${esc(t("cat_" + k))}</span></button>`).join("")}</div>
      ${S.cat === "materials" ? `<h2 class="section-title">${esc(t("unpaid"))}</h2>${bills}` : other}`;
  }

  function scrGoods(sub) {
    sub = ["receive", "dn", "return"].includes(sub) ? sub : "receive";
    const seg = `<nav class="seg" aria-label="${esc(t("goods"))}">${[["receive", "receive"], ["dn", "dn"], ["return", "ret"]].map(([k, l]) =>
      `<a href="${href("goods/" + k)}" id="seg-${k}" ${sub === k ? 'aria-current="page"' : ""}>${esc(t(l))}</a>`).join("")}</nav>`;
    let body = "";
    if (sub === "receive") {
      if (S.scan === "result") {
        const f = M.scan.fields.map(([k, v, c]) => `<div class="field-row"><dt>${k}</dt><dd>${esc(v)}</dd>
          <span class="conf">${c < 75 ? `<span class="chip chip-warn">${icon("warn")}${esc(t("check"))}</span>` : `<span class="conf-bar" aria-hidden="true"><i style="transform:scaleX(${c / 100})"></i></span>`}<span>${c}%</span></span></div>`).join("");
        body = `<article class="card" aria-labelledby="scan-h">
          <h2 id="scan-h">${esc(t("scan"))}</h2>
          <dl class="fields">${f}</dl>
          <div class="match">${icon("ok", "icon-lg")}<div><span class="small">${esc(t("matched"))}</span><strong>${esc(M.scan.match)}</strong><span class="small">${esc(M.scan.matchNote)}</span></div></div>
          <button type="button" class="btn btn-primary btn-big btn-block" data-act="scan-use" id="scan-use">${icon("check")}${esc(t("use_this"))}</button>
          <button type="button" class="btn btn-ghost btn-block" data-act="scan" id="scan-again">${icon("scan")}${esc(t("scan_again"))}</button>
        </article>`;
      } else {
        const busy = S.scan === "reading";
        body = `<div class="card empty"><img src="assets/drawings/procura.svg" alt="" width="200" height="120"><p>${esc(t("scan_hint"))}</p></div>
          <button type="button" class="btn btn-primary btn-big btn-block ${busy ? "is-loading" : ""}" data-act="scan" id="scan-btn" ${busy ? 'aria-busy="true"' : ""}>${icon("scan")}${esc(busy ? t("reading") : t("scan"))}</button>`;
      }
    } else if (sub === "dn") {
      const n = Object.values(S.serials).filter(Boolean).length;
      body = `<div class="card form">
        <div class="fieldset"><label for="dn-proj">${esc(t("project"))}</label><select class="input" id="dn-proj" data-model="dnProject">${M.jobs.concat(M.tomorrow).map((j) => `<option value="${j.pid}" ${S.dnProject === j.pid ? "selected" : ""}>${j.pid} ${esc(j.name)}</option>`).join("")}</select></div>
        <fieldset class="fieldset" style="border:0;padding:0;margin:0"><legend class="label" style="padding:0;margin-bottom:6px">${esc(t("pick_serials"))}</legend>
          <ul class="picklist">${M.serials.map((s) => `<li><label class="pick"><input type="checkbox" data-serial="${s.sn}" id="sn-${s.sn}" ${S.serials[s.sn] ? "checked" : ""}><span><span class="sn">${s.sn}</span><br><span class="small">${esc(s.item)}</span></span></label></li>`).join("")}</ul></fieldset>
        <p class="sync" style="color:var(--color-ink)" aria-live="polite">${esc(t("picked", { n }))}</p>
        <button type="button" class="btn btn-primary btn-big btn-block" data-act="dn-make" id="dn-make" ${n ? "" : "disabled"}>${icon("truck")}${esc(t("make_dn"))}</button></div>`;
    } else {
      body = `<div class="card form">
        <div class="fieldset"><label for="rt-proj">${esc(t("ret_from"))}</label><select class="input" id="rt-proj">${M.jobs.map((j) => `<option>${j.pid} ${esc(j.name)}</option>`).join("")}</select></div>
        <div>${M.returns.map((r, i) => `<div class="ret-row"><span>${esc(r[R().l] || r.en)}</span>
          <span class="stepper"><button type="button" data-step="${i}" data-d="-1" id="st-${i}-m" aria-label="−1">${icon("minus")}</button><output class="num" aria-live="polite">${S.ret[i]}</output><button type="button" data-step="${i}" data-d="1" id="st-${i}-p" aria-label="+1">${icon("plus")}</button></span></div>`).join("")}</div>
        <div class="fieldset"><span class="label">${esc(t("why"))}</span><div class="chips-pick" role="group" aria-label="${esc(t("why"))}">${["r_unused", "r_faulty", "r_extra"].map((k) =>
          `<button type="button" data-reason="${k}" id="rs-${k}" aria-pressed="${S.reason === k}">${esc(t(k))}</button>`).join("")}</div></div>
        <button type="button" class="btn btn-primary btn-big btn-block" data-act="ret-save" id="ret-save">${icon("return")}${esc(t("save"))}</button></div>`;
    }
    return head(t("goods"), "", sub === "receive" ? null : "procura") + seg + body;
  }

  function scrCar() {
    const c = M.car;
    return head(t("car"), "", null) + `
      <div class="card form">
        <div class="car-pick"><img src="assets/drawings/vehicle.svg" alt="" width="110" height="64"><div><h2>${esc(t("fuel"))}</h2><p class="small" style="color:var(--color-ink-2)">${esc(c.name)}</p></div></div>
        <div class="fieldset"><label for="odo">${esc(t("odometer"))}</label>
          <input class="input" id="odo" inputmode="numeric" autocomplete="off" value="${esc(S.odo)}" data-model="odo" ${S.odoErr ? 'aria-invalid="true"' : ""} aria-describedby="odo-help">
          <p class="help ${S.odoErr ? "err" : ""}" id="odo-help">${esc(S.odoErr ? t(S.odoErr) : t("last_km", { km: c.lastKm.toLocaleString("en-GB") }))}</p></div>
        <div class="row-2">
          <div class="fieldset"><label for="lit">${esc(t("litres"))}</label><input class="input" id="lit" inputmode="decimal" autocomplete="off"></div>
          <div class="fieldset"><label for="amt">${esc(t("amount"))}</label><input class="input" id="amt" inputmode="decimal" autocomplete="off"></div>
        </div>
        <button type="button" class="photo-slot" data-act="car-receipt" id="car-receipt" ${S.receipt ? "data-taken" : ""}>${icon(S.receipt ? "ok" : "camera")}<span>${esc(S.receipt ? t("receipt_ok") : t("receipt"))}</span></button>
        <button type="button" class="btn btn-primary btn-big btn-block" data-act="car-save" id="car-save">${icon("fuel")}${esc(t("save"))}</button>
      </div>
      <section class="card" aria-labelledby="rec-h"><h2 id="rec-h" class="section-title">${esc(t("recent"))}</h2>
        <ul class="recent">${c.fills.map(([d, km, a]) => `<li><span>${d}</span><span class="num">${km}</span><b>${a}</b></li>`).join("")}</ul></section>`;
  }

  function scrAdmin() {
    const A = M.admin;
    const who = (id) => `<span class="person"><span class="avatar" aria-hidden="true">${person(id).initials}</span>${esc(person(id).name)}</span>`;
    const decided = (key) => S.adm[key];
    const st = { ok: ["chip-ok", "ok", "ready"], warn: ["chip-warn", "warn", "st_check"], bad: ["chip-bad", "bad", "not_ready"] };
    const card = (id, title, n, inner) => `<section class="card" aria-labelledby="${id}"><div class="card-head"><h2 id="${id}">${esc(title)}</h2>${n != null ? `<span class="count">${n}</span>` : ""}</div>${inner}</section>`;
    const bills = A.bills.map((b, i) => {
      const k = "b" + i, d = decided(k);
      return `<div class="item"><div class="item-top">${who(b.who)}<span class="bill-amt">${bd(b.amount)}</span></div>
        <p class="small">${esc(b.supplier)}, ${esc(t("bill", { n: b.billNo }))}</p><div><span class="pid">${b.pid}</span></div>
        ${b.flag ? `<div><span class="chip chip-warn">${icon("warn")}${esc(t("f_noreceipt"))}</span></div>` : ""}
        <div class="item-actions">${d ? `<span class="chip chip-ok">${icon("ok")}${esc(t("approved"))}</span>` :
          `<button type="button" class="btn btn-navy" data-adm="${k}" id="adm-${k}">${esc(t("approve"))}</button><button type="button" class="btn btn-ghost" data-ask="${k}" id="ask-${k}">${esc(t("ask"))}</button>`}</div></div>`;
    }).join("");
    const crew = A.crew.map((c) => { const [cls, ic, lab] = st[c.state];
      return `<div class="item"><div class="item-top">${who(c.who)}<span class="chip ${cls}">${icon(ic)}${esc(t(lab))}</span></div><p class="small">${esc(t({ ok: "n_started", warn: "n_missing", bad: "n_nostart" }[c.state]))}</p></div>`; }).join("");
    const reqs = A.requests.map((q, i) => {
      const k = "r" + i, d = decided(k);
      return `<div class="item"><div class="item-top">${who(q.who)}</div><p>${esc(t("asks_for", { who: person(q.who).name }))} <span class="pid">${q.pid}</span> ${esc(q.name)}</p><p class="small">${esc(t("why_helping"))}</p>
        <div class="item-actions">${d ? `<span class="chip chip-ok">${icon("ok")}${esc(t("approved"))}</span>` :
          `<button type="button" class="btn btn-navy" data-adm="${k}" id="adm-${k}">${esc(t("approve"))}</button><button type="button" class="btn btn-ghost" data-ask="${k}" id="dec-${k}">${esc(t("decline"))}</button>`}</div></div>`;
    }).join("");
    const tmr = A.tomorrow.map((j) => `<div class="item"><div class="item-top"><span class="pid">${j.pid}</span><span class="num">${j.time}</span></div><p><strong>${esc(j.name)}</strong></p><p class="small">${esc(j.crew)}</p></div>`).join("");
    return head(t("admin"), esc(dateLabel()), "attendance") + `<div class="admin-grid">
      ${card("a-bills", t("bills_verify"), A.bills.filter((_, i) => !decided("b" + i)).length, bills)}
      ${card("a-crew", t("crew_ready"), null, crew)}
      ${card("a-req", t("requests"), A.requests.filter((_, i) => !decided("r" + i)).length, reqs)}
      ${card("a-tmr", t("jobs_tomorrow"), A.tomorrow.length, tmr)}</div>`;
  }

  /* ---------- sample guide (wide screens only) ---------- */
  function renderGuide() {
    const r = R();
    const peopleLinks = Object.entries(M.people).map(([id, p]) => {
      const home = M.tabs[p.role][0];
      return `<li><a href="#/${home === "goods" ? "goods/receive" : home}?u=${id}&l=${p.lang}" ${r.u === id ? 'aria-current="page"' : ""}>${esc(p.name)}</a></li>`;
    }).join("");
    const screens = r.u ? M.tabs[person(r.u).role].flatMap((k) => k === "goods" ? [["goods/receive", t("goods") + ": " + t("receive")], ["goods/dn", t("goods") + ": " + t("dn")], ["goods/return", t("goods") + ": " + t("ret")]] : [[k, t(k)]])
      .map(([k, n]) => `<li><a href="${href(k)}" ${(r.screen + (r.sub ? "/" + r.sub : "")) === k || (r.screen === k) ? 'aria-current="page"' : ""}>${esc(n)}</a></li>`).join("") : "";
    guide.innerHTML = `<h2>${esc(t("guide_title"))}</h2><p>${esc(t("guide_note"))}</p>
      <ul><li><a href="${href("login", { u: null })}" ${r.screen === "login" ? 'aria-current="page"' : ""}>${esc(t("login"))}</a></li></ul>
      <h3>${esc(t("who"))}</h3><ul>${peopleLinks}</ul>
      ${screens ? `<h3>${esc(person(r.u).name)}</h3><ul>${screens}</ul>` : ""}
      <ul><li><a href="#" data-act="reset">Start the sample over</a></li></ul>`;
  }

  /* ---------- render ---------- */
  let lastScreen = "";
  function render() {
    const r = R();
    const focusId = document.activeElement && document.activeElement.id;
    document.documentElement.lang = r.l;
    document.body.dataset.lang = r.l;
    frame.toggleAttribute("data-wide", r.screen === "admin");
    if (r.screen === "login") {
      app.innerHTML = scrLogin();
      startSphere();
    } else {
      const body = { today: scrToday, tasks: scrTasks, petty: scrPetty, goods: () => scrGoods(r.sub), car: scrCar, admin: scrAdmin }[r.screen] || scrToday;
      app.innerHTML = topbar(true) + `<main id="main">${body()}</main>` + tabbar();
    }
    renderGuide();
    const key = r.screen + r.sub + r.u;
    if (focusId && document.getElementById(focusId)) document.getElementById(focusId).focus({ preventScroll: true });
    else if (key !== lastScreen) window.scrollTo(0, 0);
    lastScreen = key;
  }

  /* ---------- events ---------- */
  document.addEventListener("click", async (e) => {
    const el = e.target.closest("button, a[data-act]");
    if (!el || el.disabled || el.getAttribute("aria-disabled") === "true") return;
    const d = el.dataset, r = R();
    if (d.lang) return go(r.screen + (r.sub ? "/" + r.sub : ""), { l: d.lang });
    if (el.id === "who") { S.pick = null; S.pin = ""; return go("login", { u: null }); }
    if (d.pick) { S.pick = d.pick; S.pin = ""; return go("login", { u: null, l: person(d.pick).lang }); }
    if (d.key) {
      if (S.pin.length < 4) S.pin += d.key;
      render();
      if (S.pin.length === 4) {
        const id = S.pick, home = M.tabs[person(id).role][0];
        setTimeout(() => { S.pin = ""; S.pick = null; go(home, { u: id, l: R().l }); }, reduce.matches ? 0 : 180);
      }
      return;
    }
    if (d.tick) {
      if (!S.started) return toast(t("start_first"));
      S.done[d.tick] = true; render(); return toast(t("task_saved"));
    }
    if (d.undo) {
      const ok = await confirmSheet(t("undo_q"), tasksL(M.jobs[0].tasks.find((k) => String(k.no) === d.undo)), t("yes"), t("no"));
      if (ok) { S.done[d.undo] = false; render(); }
      return;
    }
    if (d.cat) { S.cat = d.cat; return render(); }
    if (d.claim) { S.claimed[d.claim] = true; render(); return toast(t("claimed_toast")); }
    if (d.serial) return;
    if (d.step) { const i = +d.step; S.ret[i] = Math.max(0, S.ret[i] + +d.d); return render(); }
    if (d.reason) { S.reason = d.reason; return render(); }
    if (d.adm) { S.adm[d.adm] = true; render(); return toast(t("approved")); }
    if (d.ask) return toast(t("ask"));
    switch (d.act) {
      case "pin-del": S.pin = S.pin.slice(0, -1); return render();
      case "pin-back": S.pick = null; S.pin = ""; return render();
      case "start": S.started = now(); return render();
      case "finish": {
        const ok = await confirmSheet(t("finish") + "?", "", t("yes"), t("no"));
        if (ok) { S.finished = now(); render(); }
        return;
      }
      case "voice":
        if (S.rec) { S.rec = false; clearInterval(recTimer); render(); return toast(t("voice_saved")); }
        S.rec = true; S.recSec = 0; render();
        recTimer = setInterval(() => { S.recSec++; if (S.recSec >= 120) { S.rec = false; clearInterval(recTimer); toast(t("voice_saved")); } if (R().screen === "today") render(); }, 1000);
        return;
      case "photo": return toast(t("photo_saved"));
      case "report": return toast(t("report_mock"));
      case "scan": S.scan = "reading"; render(); setTimeout(() => { S.scan = "result"; render(); }, reduce.matches ? 200 : 900); return;
      case "scan-use": S.scan = "idle"; render(); return toast(t("added"));
      case "dn-make": S.serials = {}; render(); return toast(t("dn_made"));
      case "ret-save": return toast(t("saved"));
      case "car-receipt": S.receipt = true; return render();
      case "petty-receipt": S.pettyReceipt = true; return render();
      case "petty-save": return toast(t("saved"));
      case "car-save": {
        const v = parseInt(String(S.odo).replace(/\D/g, ""), 10);
        S.odoErr = !v ? "need_odo" : v < M.car.lastKm ? "odo_low" : "";
        render();
        if (!S.odoErr) { S.odo = ""; S.receipt = false; render(); toast(t("saved")); } else $("#odo").focus();
        return;
      }
      case "reset": e.preventDefault(); clearInterval(recTimer); S = fresh(); return go("login", { u: null, l: "en" });
    }
  });
  document.addEventListener("change", (e) => {
    const el = e.target;
    if (el.dataset.serial) { S.serials[el.dataset.serial] = el.checked; render(); }
    if (el.dataset.model === "dnProject") S.dnProject = el.value;
  });
  document.addEventListener("input", (e) => {
    if (e.target.dataset.model === "odo") { S.odo = e.target.value; }
  });
  addEventListener("hashchange", render);

  /* ---------- dotted sphere: small, slow, pauses off-screen, still under reduced motion ---------- */
  let sphereRaf = 0;
  function startSphere() {
    cancelAnimationFrame(sphereRaf); sphereRaf = 0;
    const c = $("#sphere"); if (!c) return;
    const ctx = c.getContext("2d"); if (!ctx) return;
    const css = getComputedStyle(document.documentElement);
    const hi = css.getPropertyValue("--color-sky").trim(), lo = css.getPropertyValue("--color-on-dark-2").trim();
    const dpr = Math.min(devicePixelRatio || 1, 2), W = 100;
    c.width = W * dpr; c.height = W * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const N = 420, pts = [], g = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y); pts.push([Math.cos(g * i) * r, y, Math.sin(g * i) * r]); }
    const t0 = performance.now();
    const draw = (now) => {
      const t = (now - t0) / 1000, ry = t * 0.1 + 0.6, tilt = -0.32, R0 = W * 0.46;
      ctx.clearRect(0, 0, W, W);
      const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(tilt), sx = Math.sin(tilt);
      for (const [x0, y0, z0] of pts) {
        const x1 = x0 * cy + z0 * sy, z1 = -x0 * sy + z0 * cy, y2 = y0 * cx - z1 * sx, z2 = y0 * sx + z1 * cx;
        const depth = (z2 + 1) / 2, bar = Math.sin(x1 * 9 - t * 1.2) > 0.72 ? 1 : 0;
        ctx.globalAlpha = Math.min(0.12 + depth * 0.5 + bar * depth * 0.4, 1);
        ctx.fillStyle = bar && depth > 0.5 ? hi : lo;
        const s = 0.7 + depth * 1.1;
        ctx.fillRect(W / 2 + x1 * R0 - s / 2, W / 2 + y2 * R0 - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    };
    draw(t0 + 4000);
    if (reduce.matches) return;
    let visible = true;
    const loop = (n) => { if (!document.body.contains(c)) return; draw(n); sphereRaf = visible && !document.hidden ? requestAnimationFrame(loop) : 0; };
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !sphereRaf) sphereRaf = requestAnimationFrame(loop); }).observe(c);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && visible && !sphereRaf && document.body.contains(c)) sphereRaf = requestAnimationFrame(loop); });
  }

  if (!location.hash) history.replaceState(null, "", "#/login?l=en");
  render();
})();
