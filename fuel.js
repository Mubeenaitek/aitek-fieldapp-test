// ======================================================
// FUEL - Petrol & Petty Cash: BHD/SAR, car dropdown, monthly price per
// litre, odometer check and the admin mileage panel.
// Backend: apps-script/Fuel.js (fa_fuel, fa_mileage, fa_admin_fuelPrice).
// ======================================================
'use strict';

let fuelData = null;              // { prices, cars, lastOdometer, sarPerBhd, names }
let fuelCarsList = [];            // [{ plateNo, makeModel, fuelType, company }]
const FUEL_OTHER = '__other';
const FUEL_SAR_PER_BHD = 9.9734;  // fallback; the server sends the real setting
const FUEL_NAMES = {
  BH: { '91': 'Jayyed 91', '95': 'Mumtaz 95', '98': 'Super 98', 'Diesel': 'Diesel' },
  SA: { '91': 'Petrol 91', '95': 'Petrol 95', '98': 'Petrol 98', 'Diesel': 'Diesel' }
};
const FUEL_FLAG_TEXT = {
  NO_ODO: 'No odometer entered',
  ODO_BACK: 'Odometer lower than before – typo or wrong car?',
  TOO_FAR: 'More km than one full tank – a fill was probably not entered',
  KMPL_HIGH: 'km/L far better than usual – litres missing (fill not entered?)',
  KMPL_LOW: 'Much more fuel than usual – check',
  OVER_TANK: 'More litres than the tank holds – wrong car, jerrycan or two cars on one receipt?',
  CAR_GUESSED: 'Entry has no car – matched by odometer; please fill in the Car column'
};
const $f = (id) => document.getElementById(id);
const fuelEsc = (v) => (typeof escHtml === 'function' ? escHtml(v) : String(v));
const fuelNorm = (v) => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const fuelRate = () => (fuelData && fuelData.sarPerBhd) || FUEL_SAR_PER_BHD;
const fuelMonthName = (m) => {
  const [y, mo] = String(m).split('-').map(Number);
  return new Date(Date.UTC(y, mo - 1, 15)).toLocaleString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
};
const fuelDmy = (k) => String(k || '').split('-').reverse().join('-');
const fuelKm = (n) => Number(n).toLocaleString('en-US');

// ------------------------------------------------------
// Loading
// ------------------------------------------------------
async function fuelInit() {
  try {
    const r = await callAPI('fa_fuel');
    if (r && r.success) {
      fuelData = r;
      try { localStorage.setItem(faStoreKey('fa_fuel'), JSON.stringify(r)); } catch (e) { /* full */ }
    }
  } catch (e) { /* offline: cached copy below */ }
  if (!fuelData) { try { fuelData = JSON.parse(localStorage.getItem(faStoreKey('fa_fuel')) || 'null'); } catch (e) { fuelData = null; } }
  if (fuelData && fuelData.cars) fuelCarsList = fuelData.cars;
  fuelRenderCarSelect();
  fuelUpdatePrice();
  fuelUpdateOdoHint();
  if (typeof faIsAdmin === 'function' && faIsAdmin()) fuelLoadMileage();
}

// getDropdownData also returns cars (with fuel type / company)
function fuelSetCarsFromDropdowns(cars) {
  if (fuelData && fuelData.cars) return; // fa_fuel has the fuller list
  fuelCarsList = cars.map(c => ({ plateNo: c.plateNo, makeModel: c.makeModel, fuelType: c.fuelType || '91', company: !!c.company, vehicleType: c.vehicleType || '' }));
  fuelRenderCarSelect();
}

// ------------------------------------------------------
// Car dropdown
// ------------------------------------------------------
function fuelRenderCarSelect() {
  const sel = $f('petrolCarSel');
  if (!sel) return;
  const cur = sel.value;
  const label = c => fuelEsc(c.plateNo + (c.makeModel ? ' · ' + c.makeModel : '') + (c.fuelType ? ' · ' + c.fuelType : ''));
  const company = fuelCarsList.filter(c => c.company);
  const others = fuelCarsList.filter(c => !c.company);
  sel.innerHTML = '<option value="">— choose car —</option>' +
    (company.length ? '<optgroup label="Company cars">' + company.map(c => '<option value="' + fuelEsc(c.plateNo) + '">' + label(c) + '</option>').join('') + '</optgroup>' : '') +
    (others.length ? '<optgroup label="Other cars">' + others.map(c => '<option value="' + fuelEsc(c.plateNo) + '">' + label(c) + '</option>').join('') + '</optgroup>' : '') +
    '<option value="' + FUEL_OTHER + '">➕ Another car (type the plate)</option>';
  if (cur && Array.from(sel.options).some(o => o.value === cur)) sel.value = cur;
}

function fuelCarByPlate(plate) {
  const n = fuelNorm(plate);
  return fuelCarsList.find(c => fuelNorm(c.plateNo) === n) || null;
}
function fuelSelectedCar() {
  const v = $f('petrolCarSel').value;
  return v === FUEL_OTHER ? $f('petrolOtherPlate').value.trim() : v;
}
function fuelIsCompanyCar(plate) { const c = fuelCarByPlate(plate); return !!(c && c.company); }

function fuelOnCarChange() {
  const v = $f('petrolCarSel').value;
  const other = $f('petrolOtherPlate');
  other.style.display = v === FUEL_OTHER ? '' : 'none';
  if (v === FUEL_OTHER) other.focus();
  const car = fuelCarByPlate(v);
  if (car && car.fuelType) $f('petrolFuelType').value = car.fuelType;
  fuelPriceChanged();
  fuelUpdateOdoHint();
}

function fuelResetPetrolCar() {
  $f('petrolCarSel').value = '';
  $f('petrolOtherPlate').value = '';
  $f('petrolOtherPlate').style.display = 'none';
  delete $f('petrolCostPerLitre').dataset.manual;
  fuelUpdatePrice();
  fuelUpdateOdoHint();
}

// ------------------------------------------------------
// Currency toggles (Petrol and Petty)
// ------------------------------------------------------
function fuelSetCurrency(targetId, cur) {
  const hidden = $f(targetId);
  if (!hidden) return;
  hidden.value = cur;
  document.querySelectorAll('.cur-toggle[data-target="' + targetId + '"] button').forEach(b => b.classList.toggle('on', b.dataset.cur === cur));
  const lbl = targetId === 'petrolCurrency' ? '.petrolCurLbl' : '.pettyCurLbl';
  document.querySelectorAll(lbl).forEach(s => { s.textContent = cur; });
  if (targetId === 'petrolCurrency') {
    // Pump names differ: Jayyed/Mumtaz in Bahrain, plain 91/95 in Saudi
    const names = FUEL_NAMES[cur === 'SAR' ? 'SA' : 'BH'];
    Array.from($f('petrolFuelType').options).forEach(o => { o.textContent = names[o.value]; });
    fuelPriceChanged();
  }
  fuelUpdateBhdHints();
}

function fuelUpdateBhdHints() {
  const hint = (curId, amountId, outId) => {
    const out = $f(outId);
    if (!out) return;
    const amt = parseFloat(($f(amountId) || {}).value) || 0;
    out.textContent = $f(curId).value === 'SAR' && amt
      ? '≈ ' + (amt / fuelRate()).toFixed(3) + ' BHD (1 BHD = ' + fuelRate() + ' SAR) – saved in BHD, SAR kept too'
      : '';
  };
  hint('petrolCurrency', 'petrolAmount', 'petrolBhdHint');
  hint('pettyCurrency', 'pettyTotalAmount', 'pettyBhdHint');
}

// ------------------------------------------------------
// Monthly price per litre
// ------------------------------------------------------
function fuelLookup(dateKey, country, fuel) {
  const month = String(dateKey || bahrainToday()).slice(0, 7);
  let best = null;
  ((fuelData && fuelData.prices) || []).forEach(p => {
    if (p.country !== country || p.fuel !== fuel || p.month > month) return;
    if (!best || p.month >= best.month) best = p;
  });
  return best ? { price: best.price, month: best.month, exact: best.month === month } : null;
}

// Car / fuel / currency / date changed: the price must follow again.
function fuelPriceChanged() {
  delete $f('petrolCostPerLitre').dataset.manual;
  fuelUpdatePrice();
}

function fuelUpdatePrice() {
  const cost = $f('petrolCostPerLitre');
  const hint = $f('petrolPriceHint');
  if (!cost || !hint) return;
  const cur = $f('petrolCurrency').value;
  const country = cur === 'SAR' ? 'SA' : 'BH';
  const fuel = $f('petrolFuelType').value;
  const date = $f('petrolDate').value || bahrainToday();
  const month = date.slice(0, 7);
  const name = FUEL_NAMES[country][fuel] + (country === 'SA' ? ' (Saudi)' : ' (Bahrain)');
  const p = fuelLookup(date, country, fuel);

  if (!cost.dataset.manual) {
    let v = p ? p.price : 0;
    if (!v && cur === 'BHD' && window._lastFuelCostPerLitre) v = Number(window._lastFuelCostPerLitre);
    cost.value = v ? v.toFixed(3) : '';
    if (v) {
      if (parseFloat($f('petrolLiters').value)) calcPetrolTotal();
      else if (parseFloat($f('petrolAmount').value)) calcPetrolLitersFromAmount();
    }
  }

  let html;
  if (cost.dataset.manual) html = '✏️ Price typed in / from receipt' + (p ? ' (table: ' + p.price.toFixed(3) + ' ' + cur + ')' : '');
  else if (p && p.exact) html = '✅ ' + fuelEsc(fuelMonthName(month)) + ' price · ' + fuelEsc(name);
  else if (p) html = '⚠️ No ' + fuelEsc(fuelMonthName(month)) + ' price yet for ' + fuelEsc(name) + ' – using ' +
    fuelEsc(fuelMonthName(p.month)) + '. Check the pump price.';
  else html = '⚠️ No price on file for ' + fuelEsc(name) + ' – type the pump price.';

  // Admin: save the typed price as this month's price in one tap.
  const typed = parseFloat(cost.value);
  if (typeof faIsAdmin === 'function' && faIsAdmin() && typed > 0 && !(p && p.exact && Math.abs(p.price - typed) < 0.0005)) {
    html += ' <button type="button" class="fuel-mini-btn" id="fuelSavePriceBtn">💾 Save ' + typed.toFixed(3) + ' ' + cur +
      ' as ' + fuelEsc(fuelMonthName(month)) + ' ' + fuelEsc(FUEL_NAMES[country][fuel]) + ' price</button>';
  }
  hint.innerHTML = html;
  hint.className = 'fuel-hint' + (html.indexOf('⚠️') === 0 ? ' warn' : '');
  const btn = $f('fuelSavePriceBtn');
  if (btn) btn.onclick = () => fuelSavePrices(month, country, { [fuel]: typed }, 'Petrol form');
  fuelUpdateBhdHints();
}

async function fuelSavePrices(month, country, prices, source) {
  try {
    const r = await callAPI('fa_admin_fuelPrice', { body: { month, country, prices, source } });
    if (typeof faToast === 'function') faToast(r.success ? '✅ ' + r.message : '❌ ' + r.error, r.success ? 'ok' : 'warn');
    if (r.success) {
      delete $f('petrolCostPerLitre').dataset.manual;
      await fuelInit();
      fuelRenderAdminPrices();
    }
    return r;
  } catch (e) {
    if (typeof faToast === 'function') faToast('❌ ' + e.message, 'warn');
    return { success: false };
  }
}

// ------------------------------------------------------
// Odometer check while typing
// ------------------------------------------------------
function fuelUpdateOdoHint() {
  const out = $f('petrolOdoHint');
  if (!out) return;
  const plate = fuelSelectedCar();
  const car = fuelCarByPlate(plate);
  const last = car && fuelData && fuelData.lastOdometer ? fuelData.lastOdometer[car.plateNo] : null;
  const odo = parseFloat($f('petrolOdometer').value);
  out.className = 'fuel-hint';
  if (!car || !last) { out.textContent = car && car.company ? 'First fill on record for this car.' : ''; return; }
  if (!odo) { out.textContent = '🚗 Last fill: ' + fuelKm(last.odo) + ' km on ' + fuelDmy(last.date); return; }
  const diff = odo - last.odo;
  if (diff < 0) {
    out.className = 'fuel-hint warn';
    out.textContent = '⚠️ Lower than the last fill (' + fuelKm(last.odo) + ' km on ' + fuelDmy(last.date) + '). Check the number.';
    return;
  }
  const range = (car.tank || 50) * 12 * 1.15;
  if (car.company && diff > range) {
    out.className = 'fuel-hint warn';
    out.textContent = '⚠️ +' + fuelKm(diff) + ' km since the last fill on ' + fuelDmy(last.date) + ' – more than one tank. Was a fill missed?';
    return;
  }
  out.textContent = '🚗 +' + fuelKm(diff) + ' km since the last fill (' + fuelDmy(last.date) + ')';
}

// ------------------------------------------------------
// After saving a fill
// ------------------------------------------------------
function fuelAfterSaveText(result) {
  let t = '';
  if (result && result.currency === 'SAR' && result.bhd) t += ' · ' + Number(result.bhd).toFixed(3) + ' BHD';
  const m = result && result.mileage;
  if (m) {
    if (m.km !== null && m.km !== undefined && m.km >= 0) t += ' · ' + fuelKm(m.km) + ' km since last fill';
    if (m.kmpl) t += ' · ' + m.kmpl + ' km/L' + (m.typicalKmpl ? ' (usual ' + m.typicalKmpl + ')' : '');
    (m.flags || []).forEach(f => { if (FUEL_FLAG_TEXT[f]) t += ' · ⚠️ ' + FUEL_FLAG_TEXT[f]; });
  }
  return t;
}

function fuelAfterSave(data) {
  if (fuelData && data.odometer) {
    const car = fuelCarByPlate(data.car);
    const odo = parseFloat(data.odometer);
    const prev = car && fuelData.lastOdometer[car.plateNo];
    if (car && (!prev || odo >= prev.odo)) fuelData.lastOdometer[car.plateNo] = { odo: odo, date: data.date };
  }
  fuelInit(); // a new car may have been added; refresh the mileage panel
}

// ------------------------------------------------------
// Admin: mileage panel on the Petrol tab
// ------------------------------------------------------
let fuelMileageDays = 30;

async function fuelLoadMileage() {
  const el = $f('fuelMileagePanel');
  if (!el) return;
  el.style.display = '';
  if (!el.innerHTML) el.innerHTML = '<div class="fuel-m-head"><h3>🚗 Mileage</h3></div><p class="hint">Loading…</p>';
  let r;
  try { r = await callAPI('fa_mileage', { body: { days: fuelMileageDays } }); } catch (e) { r = { success: false, error: e.message }; }
  if (!r || !r.success) { el.innerHTML = '<p class="hint">Mileage: ' + fuelEsc((r && r.error) || 'not available') + '</p>'; return; }
  fuelRenderMileage(r);
}

function fuelRenderMileage(r) {
  const el = $f('fuelMileagePanel');
  const n = (v, d) => v === null || v === undefined ? '—' : (d ? Number(v).toFixed(d) : fuelKm(v));
  const delta = (a, b, goodUp) => {
    if (a === null || b === null || a === undefined || b === undefined || !b) return '';
    const pct = Math.round((a - b) / b * 100);
    if (!pct) return '';
    const good = goodUp ? pct > 0 : pct < 0;
    return ' <span class="fuel-delta ' + (Math.abs(pct) >= 10 ? (good ? 'up' : 'down') : '') + '">' + (pct > 0 ? '▲' : '▼') + Math.abs(pct) + '%</span>';
  };
  const cards = r.cars.map(c => {
    const a = c.now, b = c.prev;
    const warn = c.entries.filter(e => e.flags.length && e.date >= r.from);
    const stale = c.lastFill && c.lastFill.daysAgo > 14
      ? '<div class="fuel-warn">⚠️ No fill entered for ' + c.lastFill.daysAgo + ' days – missing receipts?</div>' : '';
    return '<div class="fuel-car">' +
      '<div class="fuel-car-head"><b>' + fuelEsc(c.plateNo) + '</b> ' + fuelEsc(c.makeModel) + ' <span class="hint">· ' + fuelEsc(c.fuelType) +
      (c.typicalKmpl ? ' · usually ' + c.typicalKmpl + ' km/L' : '') + '</span></div>' +
      (c.lastFill ? '<div class="hint">Last fill ' + fuelDmy(c.lastFill.date) + ' (' + c.lastFill.daysAgo + ' days ago)' +
        (c.lastFill.odo ? ' at ' + fuelKm(c.lastFill.odo) + ' km' : '') + '</div>' : '<div class="hint">No fills on record</div>') +
      stale +
      '<table class="fuel-table"><tr><th></th><th>Last ' + r.days + ' days</th><th>' + r.days + ' days before</th></tr>' +
      '<tr><td>Km driven</td><td>' + n(a.km) + delta(a.km, b.km, true).replace(/up|down/, '') + '</td><td>' + n(b.km) + '</td></tr>' +
      '<tr><td>Fuel</td><td>' + n(a.litres, 1) + ' L · ' + n(a.bhd, 3) + ' BHD</td><td>' + n(b.litres, 1) + ' L · ' + n(b.bhd, 3) + ' BHD</td></tr>' +
      '<tr><td>km per litre</td><td><b>' + n(a.kmpl, 1) + '</b>' + delta(a.kmpl, b.kmpl, true) +
        (a.excluded ? '<br><small class="hint">' + a.excluded + ' gap left out</small>' : '') + '</td><td>' + n(b.kmpl, 1) + '</td></tr>' +
      '<tr><td>BHD per km</td><td>' + n(a.bhdPerKm, 3) + delta(a.bhdPerKm, b.bhdPerKm, false) + '</td><td>' + n(b.bhdPerKm, 3) + '</td></tr>' +
      '<tr><td>Fills</td><td>' + a.fills + '</td><td>' + b.fills + '</td></tr></table>' +
      (warn.length ? '<div class="fuel-warn-list">' + warn.map(e => '<div>⚠️ ' + fuelDmy(e.date) + (e.odo ? ' · ' + fuelKm(e.odo) + ' km' : '') +
        (e.km !== null ? ' · +' + fuelKm(e.km) + ' km' : '') + (e.kmpl ? ' · ' + e.kmpl + ' km/L' : '') + '<br><small>' +
        e.flags.map(f => fuelEsc(FUEL_FLAG_TEXT[f] || f)).join(' · ') + '</small></div>').join('') + '</div>' : '<div class="fuel-ok">✅ No gaps or odd readings</div>') +
      '<details><summary>All entries</summary><table class="fuel-table fuel-entries"><tr><th>Date</th><th>Odometer</th><th>L</th><th>+km</th><th>km/L</th></tr>' +
      c.entries.map(e => '<tr class="' + (e.flags.length ? 'flag' : '') + '"><td>' + fuelDmy(e.date).slice(0, 5) + (e.kind === 'reading' ? ' 🔧' : '') + '</td><td>' +
        (e.odo ? fuelKm(e.odo) : '—') + '</td><td>' + (e.litres ? n(e.litres, 1) : '') + '</td><td>' + (e.km !== null ? fuelKm(e.km) : '') + '</td><td>' +
        (e.kmpl || '') + '</td></tr>').join('') + '</table></details>' +
      '</div>';
  }).join('');
  el.innerHTML = '<div class="fuel-m-head"><h3>🚗 Mileage – company cars</h3>' +
    '<select id="fuelDaysSel">' + [30, 60, 90].map(d => '<option value="' + d + '"' + (d === r.days ? ' selected' : '') + '>Last ' + d + ' days</option>').join('') + '</select></div>' +
    '<p class="hint">' + fuelDmy(r.from) + ' to ' + fuelDmy(r.to) + ', compared with ' + fuelDmy(r.prevFrom) + ' to ' + fuelDmy(r.prevTo) +
    '. km/L comes from the odometer and the litres bought, judged over at least one full tank so part fills do not cause false alarms. 🔧 = reading from a car-maintenance petty cash entry.</p>' +
    (cards || '<p class="hint">No company cars marked in the Cars tab.</p>');
  $f('fuelDaysSel').onchange = (e) => { fuelMileageDays = Number(e.target.value); fuelLoadMileage(); };
}

// ------------------------------------------------------
// Admin: monthly prices (Admin tab)
// ------------------------------------------------------
function fuelRenderAdminPrices() {
  const el = $f('faFuelPrices');
  if (!el) return;
  const month = bahrainToday().slice(0, 7);
  const prices = (fuelData && fuelData.prices) || [];
  const months = Array.from(new Set(prices.map(p => p.month))).sort().reverse().slice(0, 6);
  const cell = (m, c, g) => { const p = fuelLookup(m + '-28', c, g); return p && p.month === m ? p.price.toFixed(3) : '—'; };
  el.innerHTML = '<h3>⛽ Fuel prices (per litre)</h3>' +
    '<p class="hint">Bahrain changes prices on the 1st of each month (announced in the news). Enter them here once a month; ' +
    'the Petrol form fills Cost/Litre from this table. If a month is missing the form uses the previous month and warns.</p>' +
    '<div class="form-row"><div class="form-group"><label>Month</label><input type="month" id="fuelPmMonth" value="' + month + '"></div>' +
    '<div class="form-group"><label>Country</label><select id="fuelPmCountry"><option value="BH">Bahrain (BHD)</option><option value="SA">Saudi (SAR)</option></select></div></div>' +
    '<div class="form-row fuel-price-inputs">' + ['91', '95', '98', 'Diesel'].map(g =>
      '<div class="form-group"><label class="fuel-pm-lbl" data-g="' + g + '">' + FUEL_NAMES.BH[g] + '</label><input type="number" step="0.001" min="0" id="fuelPm_' + g + '"></div>').join('') + '</div>' +
    '<div class="form-group"><label>Source (optional)</label><input id="fuelPmSource" placeholder="e.g. Gulf Daily News 30-11-2026"></div>' +
    '<button type="button" class="btn" id="fuelPmSave">Save prices</button>' +
    (months.length ? '<table class="fuel-table"><tr><th>Month</th><th>BH 91</th><th>BH 95</th><th>BH 98</th><th>BH Diesel</th><th>SA 91</th><th>SA 95</th><th>SA Diesel</th></tr>' +
      months.map(m => '<tr><td>' + fuelEsc(fuelMonthName(m)) + '</td>' + [['BH', '91'], ['BH', '95'], ['BH', '98'], ['BH', 'Diesel'], ['SA', '91'], ['SA', '95'], ['SA', 'Diesel']]
        .map(x => '<td>' + cell(m, x[0], x[1]) + '</td>').join('') + '</tr>').join('') + '</table>' : '<p class="hint">No prices entered yet.</p>');
  $f('fuelPmCountry').onchange = (e) => document.querySelectorAll('.fuel-pm-lbl').forEach(l => { l.textContent = FUEL_NAMES[e.target.value][l.dataset.g]; });
  $f('fuelPmSave').onclick = async (e) => {
    const prices = {};
    ['91', '95', '98', 'Diesel'].forEach(g => { const v = parseFloat($f('fuelPm_' + g).value); if (v > 0) prices[g] = v; });
    if (!Object.keys(prices).length) { faToast('Enter at least one price', 'warn'); return; }
    e.target.disabled = true;
    await fuelSavePrices($f('fuelPmMonth').value, $f('fuelPmCountry').value, prices, $f('fuelPmSource').value.trim() || 'Manual');
    e.target.disabled = false;
  };
}

// ------------------------------------------------------
// Wiring (once)
// ------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.cur-toggle').forEach(t => {
    t.querySelectorAll('button').forEach(b => b.addEventListener('click', () => fuelSetCurrency(t.dataset.target, b.dataset.cur)));
  });
  const on = (id, ev, fn) => { const el = $f(id); if (el) el.addEventListener(ev, fn); };
  on('petrolCarSel', 'change', fuelOnCarChange);
  on('petrolOtherPlate', 'input', () => { fuelUpdateOdoHint(); });
  on('petrolFuelType', 'change', fuelPriceChanged);
  on('petrolDate', 'change', fuelPriceChanged);
  on('petrolOdometer', 'input', fuelUpdateOdoHint);
  on('petrolCostPerLitre', 'input', () => { $f('petrolCostPerLitre').dataset.manual = '1'; fuelUpdatePrice(); });
  on('petrolAmount', 'input', fuelUpdateBhdHints);
  on('pettyTotalAmount', 'input', fuelUpdateBhdHints);
  on('pettyAmountExVAT', 'input', () => setTimeout(fuelUpdateBhdHints, 0));
  on('pettyVAT', 'input', () => setTimeout(fuelUpdateBhdHints, 0));
});
