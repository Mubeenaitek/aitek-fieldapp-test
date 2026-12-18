// =====================================================================
// CAR tab (was "Petrol"): ⛽ Fuel + 🔧 Maintenance, insights per car.
// - Fuel: the existing Petrol form (fuel.js) with all its checks.
// - Maintenance: car + odometer + type are required, receipt 📷 + 🎤.
//   Saved through fa_petty_save (category "car"), so it also counts in
//   Petty Cash (cash in hand, VAT claimable) and goes in the offline queue.
// - Insights from fa_car_info: km/L, km this month, km since service;
//   admin also sees fuel / maintenance cost per month and cost per km.
// =====================================================================

const CAR_TYPES = [
  { key: 'service', icon: '🛠️' }, { key: 'tyres', icon: '🛞' }, { key: 'battery', icon: '🔋' },
  { key: 'repair', icon: '🔩' },
  { key: 'wash', icon: '🧽' }, { key: 'registration', icon: '📄' }
];
let carMode = 'fuel';
let carInfo = null;
let carState = null;

const carEl = () => document.getElementById('carApp');
const carFmt = (n, d) => (n === null || n === undefined || isNaN(n) ? '—' : Number(n).toFixed(d === undefined ? 3 : d));
const carKm = (n) => (n === null || n === undefined ? '—' : Number(n).toLocaleString('en-US'));

function carCompanyCars() {
  const list = (typeof fuelCarsList !== 'undefined' && fuelCarsList.length ? fuelCarsList : []).filter(c => c.company);
  if (list.length) return list.map(c => ({ plateNo: String(c.plateNo), makeModel: c.makeModel || '', vehicleType: c.vehicleType || '' }));
  return ((carInfo && carInfo.cars) || []).map(c => ({ plateNo: String(c.plateNo), makeModel: c.makeModel || '', vehicleType: c.vehicleType || '' }));
}

function carNewState(keep) {
  const remembered = localStorage.getItem(faStoreKey('fa_car_plate_' + (faSession ? faSession.name : ''))) || '';
  return {
    plate: (keep && keep.plate) || remembered || '', odo: '', type: '', total: '', currency: 'BHD', vatOn: true,
    method: 'cash', photo: null, voice: null, garage: '', notes: ''
  };
}

async function carShow() {
  if (!carState) carState = carNewState();
  carRender();
  try {
    const r = await callAPI('fa_car_info');
    if (r && r.success) {
      carInfo = r;
      carBadge(r);
      try { localStorage.setItem(faStoreKey('fa_car_info'), JSON.stringify(r)); } catch (e) { /* full */ }
    }
  } catch (e) { /* offline */ }
  if (!carInfo) { try { carInfo = JSON.parse(localStorage.getItem(faStoreKey('fa_car_info')) || 'null'); } catch (e) { carInfo = null; } }
  if (!carState.plate && carCompanyCars().length) carState.plate = carCompanyCars()[0].plateNo;
  carSyncFuelCar();
  carRender();
}

// The fuel form starts on the same car as the chips (if none chosen there yet).
// Car tab badge: ! when a car is due for service.
function carBadge(info) {
  if (typeof faBadgeSet === 'function' && info && info.cars) faBadgeSet('petrol', info.cars.some(c => c.serviceDue) ? '!' : '');
}
// At start-up (no need to open the Car tab first).
async function carBadgeLoad() {
  try { const r = await callAPI('fa_car_info'); if (r && r.success) { carInfo = carInfo || r; carBadge(r); } } catch (e) { /* offline */ }
}

function carSyncFuelCar() {
  const sel = document.getElementById('petrolCarSel');
  if (!sel || sel.value || !carState.plate || ![...sel.options].some(o => o.value === carState.plate)) return;
  sel.value = carState.plate;
  if (typeof fuelOnCarChange === 'function') fuelOnCarChange();
}

function carSelected() {
  return carInfo && carInfo.cars.find(c => String(c.plateNo) === String(carState.plate));
}

// ------------------------------------------------------
// Render
// ------------------------------------------------------
function carRender() {
  const el = carEl();
  if (!el) return;
  const st = carState || (carState = carNewState());
  const admin = faIsAdmin();
  const cars = carCompanyCars();
  let h = '';

  // Fuel / Maintenance
  h += '<div class="car-modes">' + [['fuel', '⛽', 'car_fuel'], ['maint', '🔧', 'car_maint']].map(m =>
    '<button type="button" data-mode="' + m[0] + '" class="' + (carMode === m[0] ? 'on' : '') + '"><span class="pt-ico">' + m[1] + '</span>' +
    faE(faT(m[2])) + '</button>').join('') + '</div>';

  // Car chips (insights + maintenance form)
  h += '<div class="car-chips">' + cars.map(c => '<button type="button" data-plate="' + faE(c.plateNo) + '" class="' +
    (String(st.plate) === c.plateNo ? 'on' : '') + '">' + (typeof faIco === 'function' ? faIco(faCarIcon(c.vehicleType)) : '🚗 ') + '<b>' + faE(c.plateNo) + '</b><small>' + faE(c.makeModel) + '</small></button>').join('') + '</div>';

  h += carStrip(admin);

  if (carMode === 'maint') h += carMaintForm(st, admin);
  if (admin && carInfo) h += carAdminTable();

  el.innerHTML = h;
  const pf = document.getElementById('petrolForm');
  if (pf) pf.style.display = carMode === 'fuel' ? '' : 'none';
  const mp = document.getElementById('fuelMileagePanel');
  if (mp && mp.innerHTML) mp.style.display = carMode === 'fuel' && admin ? '' : 'none';
  carBind();
}

function carStrip(admin) {
  const card = (v, l, x, cls) => '<div class="pt-ins' + (cls ? ' ' + cls : '') + '"><div class="pt-ins-v">' + v + '</div>' +
    '<div class="pt-ins-l">' + faE(l) + '</div>' + (x ? '<div class="pt-ins-x">' + x + '</div>' : '') + '</div>';
  const c = carSelected();
  if (!c) return '<div class="pt-strip car-strip">' + card('…', faT('ins_kmpl')) + card('…', faT('ins_km_month')) + card('…', faT('ins_service')) + '</div>';
  const m = c.months[0], p = c.months[1] || {};
  const svc = c.lastService;
  const service = svc ? card(carKm(svc.kmSince) + ' km', faT('ins_service'), c.serviceDue ? '⚠️ ' + faE(faT('service_due')) : faE(String(svc.date).split('-').reverse().join('/')),
    c.serviceDue ? 'pt-ins-warn' : '') : card('—', faT('ins_service'));
  const kmpl = card(carFmt(m.kmpl, 1), faT('ins_kmpl'), c.typicalKmpl ? '~' + c.typicalKmpl : '');
  if (!admin) return '<div class="pt-strip car-strip">' + kmpl + card(carKm(m.km), faT('ins_km_month'), p.km ? '◀ ' + carKm(p.km) : '') + service + '</div>';
  return '<div class="pt-strip">' +
    card(carFmt(m.fuel), '⛽ Fuel BHD (month)', p.fuel !== undefined ? '◀ ' + carFmt(p.fuel) : '') +
    card(carFmt(m.maint), '🔧 Maint. BHD (month)', p.maint !== undefined ? '◀ ' + carFmt(p.maint) : '') +
    kmpl +
    card(carFmt(m.costPerKm), 'BHD per km', c.avg.costPerKm ? 'avg ' + carFmt(c.avg.costPerKm) : '') + '</div>' +
    '<div class="car-note">' + (c.lastOdo ? '📍 ' + carKm(c.lastOdo) + ' km · ' : '') + (svc ? '🛠️ ' + carKm(svc.kmSince) + ' / ' + carKm(c.serviceKm) + ' km since service' : 'No service on record') +
    (c.serviceDue ? ' · <b class="car-due">service due</b>' : '') + '</div>';
}

function carMaintForm(st, admin) {
  const c = carSelected();
  const total = parseFloat(st.total) || 0;
  const rate = st.vatOn ? PETTY_VAT[st.currency] : 0;
  const vat = total - total / (1 + rate);
  let h = '<form class="pt-form car-form" onsubmit="return false">';
  // 1. Odometer
  h += '<div class="pt-step"><div class="pt-q"><b>1</b> ' + faE(faT('odometer_km')) + '</div>' +
    '<input type="number" id="carOdo" class="pt-amount car-odo" inputmode="numeric" min="0" placeholder="' + (c && c.lastOdo ? c.lastOdo : '0') + '" value="' + faE(st.odo) + '">' +
    (c && c.lastOdo ? '<div class="pt-vat-line">' + faE(faT('odo_last', { km: carKm(c.lastOdo) })) + '</div>' : '') + '</div>';
  // 2. Type
  h += '<div class="pt-step"><div class="pt-q"><b>2</b> ' + faE(faT('maint_type')) + '</div><div class="pt-cats">' +
    CAR_TYPES.map(t => '<button type="button" class="pt-cat' + (st.type === t.key ? ' on' : '') + '" data-type="' + t.key + '">' +
      '<span class="pt-ico">' + t.icon + '</span><span>' + faE(faT('mt_' + t.key)) + '</span></button>').join('') + '</div></div>';
  // 3. Amount + VAT
  h += '<div class="pt-step"><div class="pt-q"><b>3</b> ' + faE(faT('petty_amount')) + '</div>' +
    '<div class="pt-amount-row"><input type="number" id="carTotal" class="pt-amount" inputmode="decimal" min="0" step="0.001" placeholder="0.000" value="' + faE(st.total) + '">' +
    '<div class="pt-cur">' + ['BHD', 'SAR'].map(x => '<button type="button" data-ccur="' + x + '" class="' + (st.currency === x ? 'on' : '') + '">' + x + '</button>').join('') + '</div></div>' +
    '<div class="pt-vat"><button type="button" data-cvat="1" class="' + (st.vatOn ? 'on' : '') + '">🧾 ' +
      faE(faT('vat_on', { p: Math.round(PETTY_VAT[st.currency] * 100) })) + '</button>' +
    '<button type="button" data-cvat="0" class="' + (!st.vatOn ? 'on' : '') + '">🚫 ' + faE(faT('no_vat')) + '</button></div>' +
    (total > 0 ? '<div class="pt-vat-line">' + faE(faT('excl_vat')) + ' ' + carFmt(total - vat) + ' · VAT ' + carFmt(vat) + ' ' + faE(st.currency) + '</div>' : '') + '</div>';
  // 4. Paid with
  h += '<div class="pt-step"><div class="pt-q"><b>4</b> ' + faE(faT('paid_with')) + '</div><div class="pt-methods">' +
    PETTY_METHODS.map(m => '<button type="button" class="pt-method' + (st.method === m.key ? ' on' : '') + '" data-cmethod="' + m.key + '">' +
      '<span class="pt-ico">' + m.icon + '</span><span>' + faE(faT('pay_' + m.key)) + '</span></button>').join('') + '</div></div>';
  // 5. Receipt (required) + voice + garage / who did the work
  h += '<div class="pt-step"><div class="pt-q"><b>5</b> ' + faE(faT('receipt')) + ' <span class="car-req">*</span> · ' + faE(faT('voice')) + '</div><div class="pt-media">' +
    '<button type="button" class="pt-media-btn' + (st.photo ? ' on' : '') + '" id="carPhotoBtn">' +
    (st.photo ? '<img src="data:image/jpeg;base64,' + st.photo.base64 + '" alt="">' : '<span class="pt-ico">📷</span>') +
    '<span>' + faE(faT('receipt')) + (st.photo ? ' ✅' : '') + '</span></button>' +
    '<button type="button" class="pt-media-btn' + (st.voice ? ' on' : '') + '" id="carVoiceBtn"><span class="pt-ico">🎤</span>' +
    '<span>' + faE(faT('voice')) + (st.voice ? ' ✅' : '') + '</span></button></div>' +
    '<input type="text" id="carGarage" class="pt-note" maxlength="120" placeholder="🏪 ' + faE(faT('garage_ph')) + '" value="' + faE(st.garage) + '"></div>';
  h += faNoteBoxHtml('carNotes', st.notes) + '<div id="carMsg" class="pt-msg" style="display:none"></div>' +
    '<button type="button" class="fa-big fa-wide fa-start pt-save" id="carSave">✅<span>' + faE(faT('petty_save')) + '</span></button></form>';
  // Recent work on this car
  if (c && c.recent && c.recent.length) {
    h += '<div class="car-recent"><h4>🕘 ' + faE(faT('car_recent')) + '</h4>' + c.recent.map(r => {
      const t = CAR_TYPES.find(x => faT('mt_' + x.key) && r.type && r.type.toLowerCase().indexOf(x.key.slice(0, 4)) === 0);
      return '<div class="car-rec"><span>' + (t ? t.icon : '🔧') + ' ' + faE(t ? faT('mt_' + t.key) : r.type) + '</span><span>' +
        faE(String(r.date).split('-').reverse().join('/')) + (r.odo ? ' · ' + carKm(r.odo) + ' km' : '') + '</span>' +
        (r.total !== undefined ? '<b>' + carFmt(r.total) + '</b>' : '') + '</div>' +
        (r.garage ? '<div class="car-garage">🏪 ' + faE(r.garage) + '</div>' : '');
    }).join('') + '</div>';
  }
  return h;
}

function carAdminTable() {
  const ms = carInfo.months.slice().reverse();
  const rows = carInfo.cars.map(c => {
    const byM = ms.map(mk => c.months.find(x => x.month === mk) || {});
    const line = (label, f) => '<tr><td>' + label + '</td>' + byM.map(m => '<td>' + f(m) + '</td>').join('') + '</tr>';
    return '<tr class="car-t-head"><th colspan="' + (ms.length + 1) + '">🚗 ' + faE(c.plateNo) + ' ' + faE(c.makeModel) + '</th></tr>' +
      line('⛽ Fuel BHD', m => carFmt(m.fuel)) + line('🔧 Maintenance BHD', m => carFmt(m.maint)) +
      line('Km driven', m => carKm(m.km)) + line('km/L', m => carFmt(m.kmpl, 1)) + line('BHD per km', m => carFmt(m.costPerKm));
  }).join('');
  return '<details class="car-admin" open><summary>📊 Per car, per month (admin)</summary><table class="fuel-table car-table"><tr><th></th>' +
    ms.map(m => '<th>' + m.slice(5) + '/' + m.slice(2, 4) + '</th>').join('') + '</tr>' + rows + '</table>' +
    (carInfo.noCar && carInfo.noCar.count ? '<p class="hint">⚠️ ' + carInfo.noCar.count + ' car maintenance entr' + (carInfo.noCar.count === 1 ? 'y' : 'ies') +
      ' (' + carFmt(carInfo.noCar.bhd) + ' BHD) have no car set – fill the Car column in PettyCash_Entries.</p>' : '') +
    '<p class="hint">Maintenance = Petty Cash entries for the car. km/L leaves out stretches with a missing fill. Cost per km = (fuel + maintenance) ÷ km.</p></details>';
}

// ------------------------------------------------------
// Events
// ------------------------------------------------------
function carBind() {
  const el = carEl(), st = carState;
  const on = (sel, fn) => el.querySelectorAll(sel).forEach(b => b.onclick = () => fn(b));
  on('[data-mode]', b => { carMode = b.dataset.mode; carRender(); });
  on('[data-plate]', b => {
    st.plate = b.dataset.plate;
    localStorage.setItem(faStoreKey('fa_car_plate_' + (faSession ? faSession.name : '')), st.plate);
    const sel = document.getElementById('petrolCarSel'); // keep the fuel form on the same car
    if (sel && [...sel.options].some(o => o.value === st.plate)) { sel.value = st.plate; if (typeof fuelOnCarChange === 'function') fuelOnCarChange(); }
    carRender();
  });
  on('[data-type]', b => { st.type = b.dataset.type; carRender(); });
  on('[data-ccur]', b => { st.currency = b.dataset.ccur; carRender(); });
  on('[data-cvat]', b => { st.vatOn = b.dataset.cvat === '1'; carRender(); });
  on('[data-cmethod]', b => { st.method = b.dataset.cmethod; carRender(); });
  const odo = document.getElementById('carOdo');
  if (odo) odo.oninput = () => { st.odo = odo.value; };
  const ga = document.getElementById('carGarage');
  if (ga) ga.oninput = () => { st.garage = ga.value; };
  const cn = document.getElementById('carNotes');
  if (cn) cn.oninput = () => { st.notes = cn.value; };
  const tot = document.getElementById('carTotal');
  if (tot) { tot.oninput = () => { st.total = tot.value; }; tot.onchange = () => carRender(); }
  const ph = document.getElementById('carPhotoBtn');
  if (ph) ph.onclick = async () => { const p = await faPickPhoto(); if (p) { st.photo = p; carRender(); } };
  const vo = document.getElementById('carVoiceBtn');
  if (vo) vo.onclick = async () => { const v = await faRecordVoice('voice_what', false); if (v) { st.voice = v; carRender(); } };
  const sv = document.getElementById('carSave');
  if (sv) sv.onclick = carSave;
}

function carMsg(text) {
  const m = document.getElementById('carMsg');
  if (m) { m.textContent = text ? '⚠️ ' + text : ''; m.style.display = text ? '' : 'none'; }
}

async function carSave() {
  const st = carState;
  if (!st.plate) return carMsg(faT('need_car'));
  if (!(parseFloat(st.odo) > 0)) return carMsg(faT('need_odo'));
  if (!st.type) return carMsg(faT('need_type'));
  if (!(parseFloat(st.total) > 0)) return carMsg(faT('need_amount'));
  if (!st.photo) return carMsg(faT('need_receipt'));
  const payload = {
    type: 'CAR', category: 'car', car: st.plate, odometer: parseFloat(st.odo), maintType: st.type,
    total: parseFloat(st.total), currency: st.currency, vatRate: st.vatOn ? PETTY_VAT[st.currency] : 0,
    method: st.method, garage: st.garage, notes: (st.notes || '').trim(), files: [st.photo, st.voice].filter(Boolean)
  };
  carState = carNewState(st);
  await faEnqueue(payload, 'fa_petty_save');
  carRender();
  const m = document.getElementById('carMsg');
  if (m) { m.textContent = '⏳ ' + faT('saved_pending'); m.style.display = ''; }
  setTimeout(carShow, 4000); // refresh insights once the queue has sent it
}
