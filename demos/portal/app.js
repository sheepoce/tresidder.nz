(() => {
'use strict';
/* Tidemark Testing portal: a public demo of a sample testing and export portal. All data is made up and lives in memory only. */

const DAY = 864e5, HR = 36e5;
const FLOW = [
  ['awaiting', 'Awaiting arrival'], ['received', 'Received'], ['inspection', 'Inspection booked'], ['inspected', 'Inspection passed'],
  ['exported', 'Exported'], ['at_lab', 'At partner lab'], ['testing', 'Testing in progress'], ['results', 'Results ready'], ['complete', 'Complete']
];
const FLOW_IDX = Object.fromEntries(FLOW.map(([k], i) => [k, i]));
const FLOW_LABEL = Object.fromEntries(FLOW);
const BADGE = { awaiting: 'b-gray', received: 'b-blue', inspection: 'b-amber', inspected: 'b-teal', exported: 'b-violet', at_lab: 'b-violet', testing: 'b-amber', results: 'b-green', complete: 'b-gray' };
const TESTS = [
  { id: 'micro', name: 'Microbial panel', price: 145, analytes: [['Total plate count', 'cfu/g', '< 10,000'], ['Yeast & mould', 'cfu/g', '< 1,000'], ['E. coli', 'per g', 'Not detected'], ['Salmonella', 'per 25 g', 'Not detected']] },
  { id: 'metals', name: 'Heavy metals', price: 160, analytes: [['Lead', 'mg/kg', '< 0.5'], ['Cadmium', 'mg/kg', '< 0.3'], ['Arsenic', 'mg/kg', '< 1.0'], ['Mercury', 'mg/kg', '< 0.1']] },
  { id: 'moisture', name: 'Moisture & water activity', price: 65, analytes: [['Moisture', '%', '< 20'], ['Water activity', 'aw', '< 0.60']] },
  { id: 'pest', name: 'Pesticide screen (200+)', price: 240, analytes: [['Pesticide residues', 'mg/kg', 'All < MRL']] },
  { id: 'assay', name: 'Active ingredient assay', price: 190, analytes: [['Active content', '% of label', '90 to 110']] },
  { id: 'label', name: 'Label claim check', price: 120, analytes: [['Label claims', '', 'Supported']] }
];
const T = Object.fromEntries(TESTS.map(t => [t.id, t]));
const PRODUCTS = [
  { id: 'honey', name: 'Mānuka honey UMF 10+', type: 'Honey', tests: ['micro', 'assay', 'label'] },
  { id: 'balm', name: 'Kawakawa skin balm', type: 'Topical', tests: ['micro', 'metals'] },
  { id: 'fishoil', name: 'Omega-3 fish oil capsules', type: 'Supplement', tests: ['metals', 'assay'] },
  { id: 'tea', name: 'Horopito herbal tea', type: 'Herbal tea', tests: ['micro', 'pest', 'moisture'] },
  { id: 'protein', name: 'Whey protein, vanilla', type: 'Powder', tests: ['micro', 'metals', 'label'] }
];
const PROD = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
const CUSTOMERS = ['Kauri Coast Naturals', 'Southern Bee Co.', 'Matai Wellness'];

function makeResults(testIds, failOne) {
  return testIds.map(id => ({ test: id, rows: T[id].analytes.map(([a, u, lim], i) => {
    const fail = failOne && id === failOne && i === 1;
    const v = lim.startsWith('<') ? (fail ? '1,800' : String(Math.round(parseFloat(lim.replace(/[<, ]/g, '')) * (0.05 + (i % 3) * 0.07) * 100) / 100)) : lim === 'Not detected' ? 'Not detected' : lim === 'Supported' ? 'Supported' : lim === 'All < MRL' ? 'All < MRL' : '101.4';
    return { analyte: a, unit: u, limit: lim, value: v, pass: !fail };
  }) }));
}

function seed() {
  const now = Date.now();
  let sn = 0;
  const sample = (ship, prod, batch, tests, opts = {}) => ({ id: ship + '-' + String(++sn).padStart(2, '0'), ship, product: prod, batch, tests, declared: opts.w || 0.25, verified: opts.v ?? null, results: opts.results || null });
  const ship = (id, customer, status, ageDays, samples, extra = {}) => ({ id, customer, status, created: now - ageDays * DAY, samples, events: extra.events || [], group: extra.group || null, ref: extra.ref || 'PO-' + (4400 + parseInt(id.slice(3))), courier: extra.courier || 'NZ Couriers' });
  sn = 0; const s39 = [sample('SH-1039', 'honey', 'MH-2410', ['micro', 'assay', 'label'], { v: 0.248, results: makeResults(['micro', 'assay', 'label']) }), sample('SH-1039', 'tea', 'HT-0911', ['micro', 'pest', 'moisture'], { v: 0.251, results: makeResults(['micro', 'pest', 'moisture']) })];
  sn = 0; const s42 = [sample('SH-1042', 'fishoil', 'FO-1188', ['metals', 'assay'], { v: 0.302, w: 0.3, results: makeResults(['metals', 'assay']) }), sample('SH-1042', 'balm', 'KB-0217', ['micro', 'metals'], { v: 0.199, w: 0.2, results: makeResults(['micro', 'metals'], 'micro') }), sample('SH-1042', 'protein', 'WP-5530', ['micro', 'metals', 'label'], { v: 0.5, w: 0.5, results: makeResults(['micro', 'metals', 'label']) })];
  sn = 0; const s43 = [sample('SH-1043', 'honey', 'MH-2433', ['micro', 'assay'], { v: 0.25 }), sample('SH-1043', 'tea', 'HT-0930', ['pest', 'moisture'], { v: 0.249 })];
  sn = 0; const s44 = [sample('SH-1044', 'protein', 'WP-5561', ['micro', 'metals', 'label'], { w: 0.5, v: 0.498 }), sample('SH-1044', 'fishoil', 'FO-1201', ['assay'], { w: 0.3, v: 0.301 })];
  sn = 0; const s45 = [sample('SH-1045', 'balm', 'KB-0231', ['micro'], { w: 0.2, v: 0.2 })];
  sn = 0; const s46 = [sample('SH-1046', 'honey', 'MH-2440', ['micro', 'assay', 'label']), sample('SH-1046', 'tea', 'HT-0944', ['micro', 'pest'])];
  const ev = (d, text, by) => ({ at: now - d * DAY, text, by: by || 'Tidemark' });
  const shipments = [
    ship('SH-1046', CUSTOMERS[0], 'awaiting', 0.3, s46, { events: [ev(0.3, 'Shipment booked by customer', 'Kauri Coast Naturals')] }),
    ship('SH-1045', CUSTOMERS[0], 'inspection', 3, s45, { events: [ev(1, 'Biosecurity inspection booked for Thursday'), ev(2.5, 'Received and weighed'), ev(3, 'Shipment booked by customer', 'Kauri Coast Naturals')] }),
    ship('SH-1044', CUSTOMERS[0], 'at_lab', 9, s44, { group: 'EG-221', events: [ev(1, 'Received by partner lab'), ev(3, 'Exported with group EG-221'), ev(5, 'Inspection passed'), ev(8, 'Received and weighed'), ev(9, 'Shipment booked by customer', 'Kauri Coast Naturals')] }),
    ship('SH-1043', CUSTOMERS[0], 'testing', 13, s43, { group: 'EG-219', events: [ev(2, 'Testing started'), ev(4, 'Received by partner lab'), ev(6, 'Exported with group EG-219'), ev(12, 'Received and weighed'), ev(13, 'Shipment booked by customer', 'Kauri Coast Naturals')] }),
    ship('SH-1042', CUSTOMERS[0], 'results', 19, s42, { group: 'EG-217', events: [ev(0.8, 'Results released to customer'), ev(5, 'Testing started'), ev(8, 'Received by partner lab'), ev(10, 'Exported with group EG-217'), ev(18, 'Received and weighed'), ev(19, 'Shipment booked by customer', 'Kauri Coast Naturals')] }),
    ship('SH-1039', CUSTOMERS[0], 'complete', 34, s39, { group: 'EG-212', events: [ev(20, 'Certificates issued'), ev(22, 'Results released to customer'), ev(33, 'Shipment booked by customer', 'Kauri Coast Naturals')] }),
    ship('SH-1041', CUSTOMERS[1], 'testing', 11, [Object.assign(sample('SH-1041', 'honey', 'SB-771', ['micro', 'assay']), { id: 'SH-1041-01', v: 0.25, verified: 0.25 })], { group: 'EG-219' }),
    ship('SH-1040', CUSTOMERS[2], 'received', 2, [Object.assign(sample('SH-1040', 'protein', 'MW-090', ['metals']), { id: 'SH-1040-01', verified: 0.49 })])
  ];
  const groups = [
    { id: 'EG-221', ships: ['SH-1044'], housebill: 'HB 7741 2290', flight: 'Air freight', departed: now - 3 * DAY, status: 'Delivered to lab' },
    { id: 'EG-219', ships: ['SH-1043', 'SH-1041'], housebill: 'HB 7741 2214', flight: 'Air freight', departed: now - 6 * DAY, status: 'Delivered to lab' },
    { id: 'EG-217', ships: ['SH-1042'], housebill: 'HB 7741 2160', flight: 'Air freight', departed: now - 10 * DAY, status: 'Delivered to lab' }
  ];
  const invoices = [
    { id: 'INV-0398', ship: 'SH-1039', amount: 1180, issued: now - 40 * DAY, due: now - 10 * DAY, status: 'overdue' },
    { id: 'INV-0405', ship: 'SH-1042', amount: 1635, issued: now - 0.8 * DAY, due: now + 20 * DAY, status: 'outstanding' },
    { id: 'INV-0384', ship: 'SH-1036', amount: 960, issued: now - 70 * DAY, due: now - 40 * DAY, status: 'paid' },
    { id: 'INV-0371', ship: 'SH-1031', amount: 1420, issued: now - 100 * DAY, due: now - 70 * DAY, status: 'paid' }
  ];
  const changes = [{ id: 'CR-31', ship: 'SH-1044', sample: 'SH-1044-02', text: 'Please add Heavy metals to the fish oil sample.', by: 'Kauri Coast Naturals', at: now - 1.5 * DAY, status: 'open' }];
  const emails = [
    { at: now - 0.8 * DAY, to: 'lab@kauricoast.example', subject: 'Results ready for SH-1042', status: 'Delivered' },
    { at: now - 1 * DAY, to: 'lab@kauricoast.example', subject: 'Inspection booked for SH-1045', status: 'Delivered' },
    { at: now - 3 * DAY, to: 'lab@kauricoast.example', subject: 'SH-1044 has left New Zealand', status: 'Delivered' }
  ];
  return { shipments, groups, invoices, changes, emails, seq: 1046, invSeq: 405, crSeq: 31, role: 'customer', page: 'dashboard', param: null, draft: null };
}
let S = seed();

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  if (props) for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked') e[k] = v; else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) e.append(c instanceof Node ? c : String(c));
  return e;
}
const fill = (el, ...k) => { el.replaceChildren(); k.flat(Infinity).forEach(x => x != null && x !== false && el.append(x)); };
const money = n => '$' + n.toLocaleString('en-NZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dfmt = new Intl.DateTimeFormat('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' });
const dtfmt = new Intl.DateTimeFormat('en-NZ', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
function ago(at) { const m = Math.round((Date.now() - at) / 6e4); if (m < 60) return m + ' min ago'; const hr = Math.round(m / 60); if (hr < 24) return hr + ' h ago'; return Math.round(hr / 24) + ' d ago'; }
const badge = st => h('span', { class: 'badge ' + BADGE[st] }, FLOW_LABEL[st]);
const shipById = id => S.shipments.find(s => s.id === id);
const allSamples = () => S.shipments.flatMap(s => s.samples.map(x => Object.assign({ shipment: s }, x)));
const cost = smp => smp.tests.reduce((a, t) => a + T[t].price, 0);
const isCustomer = () => S.role === 'customer';
const visibleShips = () => isCustomer() ? S.shipments.filter(s => s.customer === CUSTOMERS[0]) : S.role === 'lab' ? S.shipments.filter(s => ['at_lab', 'testing', 'results', 'complete'].includes(s.status)) : S.shipments;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600); }
function sendEmail(subject) { S.emails.unshift({ at: Date.now(), to: 'lab@kauricoast.example', subject, status: 'Delivered (simulated)' }); }
function go(page, param) { S.page = page; S.param = param || null; $('#side').classList.remove('open'); render(); window.scrollTo(0, 0); }
const sampleResultState = smp => !smp.results ? 'pending' : smp.results.every(r => r.rows.every(x => x.pass)) ? 'pass' : 'fail';

/* ---------- chrome ---------- */
function renderSide() {
  const resultsReady = visibleShips().filter(s => s.status === 'results').length;
  const nav = (page, label, n) => h('button', { class: 'nav', 'aria-current': S.page === page || (S.page === 'shipment' && page === 'shipments') || (S.page === 'sample' && page === 'samples') || (S.page === 'new' && page === 'shipments') ? 'page' : null, onclick: () => go(page) }, label, n ? h('span', { class: 'n' }, n) : null);
  const items = S.role === 'lab'
    ? [nav('dashboard', 'Lab dashboard'), nav('shipments', 'Incoming shipments'), nav('samples', 'Samples')]
    : [nav('dashboard', 'Dashboard'), nav('shipments', 'Shipments', resultsReady), nav('samples', 'Samples'), nav('catalogue', 'Tests & pricing'), nav('invoices', 'Invoices'), nav('changes', 'Change requests', S.changes.filter(c => c.status === 'open').length)];
  fill($('#side'),
    h('div', { class: 'brand' }, h('div', { class: 'brand-mark' }, 'T'), h('div', null, h('b', null, 'Tidemark Testing'), h('small', null, isCustomer() ? 'Customer portal' : S.role === 'lab' ? 'Partner lab portal' : 'Staff portal'))),
    items,
    S.role === 'staff' ? [h('div', { class: 'side-h' }, 'Operations'), nav('groups', 'Export groups'), nav('emails', 'Email log')] : null,
    h('div', { class: 'side-foot' }, h('button', { onclick: () => { const r = S.role; S = seed(); S.role = r; toast('Demo reset'); render(); } }, 'Reset demo')));
}
function renderTop() {
  const roles = [['customer', 'Customer'], ['staff', 'Tidemark staff'], ['lab', 'Partner lab']];
  fill($('#top'),
    h('button', { class: 'btn sm menu-btn', onclick: () => $('#side').classList.toggle('open') }, 'Menu'),
    h('div', { class: 'who' }, h('span', null, 'Viewing as'),
      h('div', { class: 'seg', role: 'group', 'aria-label': 'Viewing as' }, roles.map(([r, l]) => h('button', { 'aria-pressed': String(S.role === r), onclick: () => { S.role = r; S.page = 'dashboard'; S.param = null; render(); } }, l))),
      h('span', { class: 'hide-sm' }, isCustomer() ? 'Kauri Coast Naturals' : S.role === 'lab' ? 'Partner lab' : 'Operations team')));
}

/* ---------- pages ---------- */
function ph(title, sub, actions) { return h('div', { class: 'ph' }, h('div', null, h('h1', null, title), sub ? h('p', null, sub) : null), actions ? h('div', { class: 'actions' }, actions) : null); }
function shipTable(list, opts = {}) {
  return h('div', { class: 'scroll' }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'Shipment'), S.role === 'staff' ? h('th', null, 'Customer') : null, h('th', null, 'Samples'), h('th', { class: 'hide-sm' }, 'Booked'), h('th', null, 'Status'))),
    h('tbody', null, list.length ? list.map(s => h('tr', { class: 'click', onclick: () => go('shipment', s.id) }, h('td', null, h('span', { class: 'mono' }, s.id), h('div', { class: 'small muted' }, s.ref)), S.role === 'staff' ? h('td', null, s.customer) : null, h('td', null, s.samples.length), h('td', { class: 'hide-sm muted' }, dfmt.format(s.created)), h('td', null, badge(s.status)))) : h('tr', null, h('td', { colspan: 5, class: 'empty' }, opts.empty || 'No shipments.')))));
}

function pageDashboard() {
  const ships = visibleShips();
  const active = ships.filter(s => s.status !== 'complete');
  const testing = allSamples().filter(x => ships.includes(x.shipment) && ['at_lab', 'testing'].includes(x.shipment.status)).length;
  const ready = ships.filter(s => s.status === 'results');
  if (S.role === 'lab') {
    const incoming = ships.filter(s => s.status === 'at_lab'), inTest = ships.filter(s => s.status === 'testing');
    return [ph('Lab dashboard', 'Shipments sent to you by Tidemark. Customer names are hidden from lab staff.'),
      h('div', { class: 'cards' }, stat('Received, not started', incoming.length), stat('In testing', inTest.length), stat('Samples in progress', testing), stat('Results released (30 days)', ships.filter(s => ['results', 'complete'].includes(s.status)).length)),
      h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'Work queue')), shipTable([...incoming, ...inTest], { empty: 'Nothing waiting.' }))];
  }
  const attention = [];
  ready.forEach(s => attention.push({ c: 'var(--green)', t: 'Results ready for ' + s.id, s: s.samples.length + ' samples · released ' + ago(s.events[0]?.at || s.created), go: () => go('shipment', s.id) }));
  S.invoices.filter(i => i.status === 'overdue').forEach(i => attention.push({ c: 'var(--red)', t: i.id + ' is overdue', s: money(i.amount) + ' was due ' + dfmt.format(i.due), go: () => go('invoices') }));
  ships.filter(s => s.status === 'inspection').forEach(s => attention.push({ c: 'var(--amber)', t: 'Inspection booked for ' + s.id, s: 'No action needed. We will confirm once it passes.', go: () => go('shipment', s.id) }));
  if (!isCustomer()) S.changes.filter(c => c.status === 'open').forEach(c => attention.push({ c: 'var(--blue)', t: 'Change request ' + c.id, s: c.text, go: () => go('changes') }));
  const outstanding = S.invoices.filter(i => i.status !== 'paid').reduce((a, i) => a + i.amount, 0);
  return [
    ph(isCustomer() ? 'Kia ora, Kauri Coast Naturals' : 'Operations overview', isCustomer() ? 'Track shipments, results and invoices in one place.' : 'All customers, all shipments.', isCustomer() ? h('button', { class: 'btn primary', onclick: () => startNew() }, '+ Book a shipment') : null),
    h('div', { class: 'cards' }, stat('Active shipments', active.length), stat('Samples at the lab', testing), stat('Results ready', ready.length), stat(isCustomer() ? 'Outstanding invoices' : 'Owed by customers', money(outstanding))),
    h('div', { class: 'two' },
      h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'Recent shipments'), h('div', { class: 'actions' }, h('button', { class: 'btn sm', onclick: () => go('shipments') }, 'View all'))), shipTable(ships.slice(0, 6))),
      h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'Items needing attention')), attention.length ? h('ul', { class: 'attn' }, attention.map(a => h('li', { onclick: a.go }, h('span', { class: 'i', style: null, 'data-c': a.c, ...{} }), h('div', null, h('b', null, a.t), h('div', { class: 'small muted' }, a.s))))) : h('p', { class: 'empty' }, 'Nothing needs you right now.')))
  ];
}
function stat(label, value) { return h('div', { class: 'card stat' }, h('span', null, label), h('b', null, value)); }

function pageShipments() {
  const q = S.param?.q || '', st = S.param?.st || '';
  const list = visibleShips().filter(s => (!st || s.status === st) && (!q || (s.id + s.ref + (S.role === 'staff' ? s.customer : '')).toLowerCase().includes(q.toLowerCase())));
  const search = h('input', { placeholder: 'Search by shipment, PO or customer…', value: q, 'aria-label': 'Search shipments' });
  search.addEventListener('input', e => { S.param = { q: e.target.value, st }; const pos = e.target.selectionStart; render(); const n = $('.filters input'); n.focus(); n.setSelectionRange(pos, pos); });
  const sel = h('select', { 'aria-label': 'Filter by status', onchange: e => { S.param = { q, st: e.target.value }; render(); } }, h('option', { value: '' }, 'All statuses'), FLOW.map(([k, l]) => h('option', { value: k }, l)));
  sel.value = st;
  return [ph(S.role === 'lab' ? 'Incoming shipments' : 'Shipments', null, isCustomer() ? h('button', { class: 'btn primary', onclick: () => startNew() }, '+ Book a shipment') : null),
    h('div', { class: 'card' }, h('div', { class: 'filters' }, search, sel), shipTable(list, { empty: 'No shipments match.' }))];
}

function pageShipment() {
  const s = shipById(S.param); if (!s) return pageShipments();
  const idx = FLOW_IDX[s.status];
  const next = FLOW[idx + 1];
  const canAdvance = (S.role === 'staff' && idx < FLOW_IDX.at_lab) || (S.role === 'staff' && s.status === 'results') || (S.role === 'lab' && (s.status === 'at_lab' || s.status === 'testing'));
  const advance = () => {
    if (s.status === 'testing') { s.samples.forEach(x => { x.results = x.results || makeResults(x.tests); }); }
    if (s.status === 'received') s.samples.forEach(x => { if (x.verified == null) x.verified = Math.round((x.declared - 0.002 + Math.random() * 0.004) * 1000) / 1000; });
    s.status = next[0]; const text = next[1] === 'Results ready' ? 'Results released to customer' : next[1];
    s.events.unshift({ at: Date.now(), text, by: S.role === 'lab' ? 'Partner lab' : 'Tidemark' });
    if (['inspection', 'exported', 'results'].includes(next[0])) { sendEmail((next[0] === 'results' ? 'Results ready for ' : next[0] === 'exported' ? 'Shipment has left New Zealand: ' : 'Inspection booked for ') + s.id); toast('Status updated. Customer emailed automatically.'); }
    else toast('Status updated to ' + next[1]);
    if (next[0] === 'results') { S.invSeq++; S.invoices.unshift({ id: 'INV-0' + S.invSeq, ship: s.id, amount: s.samples.reduce((a, x) => a + cost(x), 0), issued: Date.now(), due: Date.now() + 20 * DAY, status: 'outstanding' }); }
    render();
  };
  const advLabel = next ? (S.role === 'lab' && s.status === 'testing' ? 'Enter results and release' : 'Mark as ' + next[1].toLowerCase()) : null;
  return [
    h('button', { class: 'back', onclick: () => go('shipments') }, '← Shipments'),
    ph(s.id, (S.role === 'lab' ? 'Customer hidden' : s.customer) + ' · ' + s.ref + ' · booked ' + dfmt.format(s.created),
      [badge(s.status), canAdvance && next ? h('button', { class: 'btn primary', onclick: advance }, advLabel) : null, isCustomer() && idx < FLOW_IDX.testing ? h('button', { class: 'btn', onclick: () => changeModal(s) }, 'Request a change') : null]),
    h('div', { class: 'card', style: null }, h('div', { class: 'stepper' }, FLOW.map(([k, l], i) => h('div', { class: 'step' + (i < idx || s.status === 'complete' ? ' done' : i === idx ? ' now' : '') }, h('i', null, i < idx || s.status === 'complete' ? '✓' : i + 1), l)))),
    h('div', { class: 'two', style: null },
      h('div', { class: 'stack' },
        h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'Samples'), h('span', { class: 'badge b-gray' }, s.samples.length)),
          h('div', { class: 'scroll' }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'Sample'), h('th', null, 'Product'), h('th', null, 'Tests'), h('th', null, 'Result'))),
            h('tbody', null, s.samples.map(x => { const r = sampleResultState(x); return h('tr', { class: 'click', onclick: () => go('sample', x.id) }, h('td', null, h('span', { class: 'mono' }, x.id), h('div', { class: 'small muted' }, 'Batch ' + x.batch)), h('td', null, PROD[x.product].name), h('td', { class: 'small' }, x.tests.map(t => T[t].name).join(', ')), h('td', null, r === 'pending' ? h('span', { class: 'badge b-gray' }, 'Pending') : r === 'pass' ? h('span', { class: 'badge b-green' }, 'All passed') : h('span', { class: 'badge b-red' }, 'Out of spec'))); }))))),
        h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'Weight check')), h('div', { class: 'scroll' }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'Sample'), h('th', null, 'Declared (kg)'), h('th', null, 'Verified (kg)'), h('th', null, ''))),
          h('tbody', null, s.samples.map(x => h('tr', null, h('td', { class: 'mono' }, x.id), h('td', null, x.declared.toFixed(3)), h('td', null, x.verified != null ? x.verified.toFixed(3) : h('span', { class: 'muted' }, 'On arrival')), h('td', null, x.verified != null ? (Math.abs(x.verified - x.declared) <= 0.005 ? h('span', { class: 'pass' }, 'Within tolerance') : h('span', { class: 'fail' }, 'Check')) : null)))))))),
      h('div', { class: 'stack' },
        h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'Details')), h('div', { class: 'card-b' }, h('dl', { class: 'kv' },
          h('dt', null, 'Courier'), h('dd', null, s.courier), h('dt', null, 'Export group'), h('dd', null, s.group || h('span', { class: 'muted' }, 'Not yet grouped')),
          h('dt', null, 'Testing cost'), h('dd', null, S.role === 'lab' ? h('span', { class: 'muted' }, 'Hidden') : money(s.samples.reduce((a, x) => a + cost(x), 0)) + ' + GST'),
          h('dt', null, 'Documents'), h('dd', null, h('button', { class: 'btn sm', onclick: () => toast('Demo: the sample request form would download here.') }, 'Request form (PDF)'))))),
        h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'Activity')), h('div', { class: 'card-b' }, h('ul', { class: 'timeline' }, s.events.map(e => h('li', null, h('span', null, e.text, h('div', { class: 'small muted' }, e.by)), h('span', { class: 'w' }, ago(e.at))))))))
    )
  ];
}

function pageSamples() {
  const f = S.param?.f || '';
  const list = allSamples().filter(x => visibleShips().includes(x.shipment)).filter(x => !f || sampleResultState(x) === f);
  const sel = h('select', { 'aria-label': 'Filter by result', onchange: e => { S.param = { f: e.target.value }; render(); } }, h('option', { value: '' }, 'All results'), h('option', { value: 'pending' }, 'Pending'), h('option', { value: 'pass' }, 'All passed'), h('option', { value: 'fail' }, 'Out of spec'));
  sel.value = f;
  return [ph('Samples', 'Every sample across your shipments, with its result.'),
    h('div', { class: 'card' }, h('div', { class: 'filters' }, sel), h('div', { class: 'scroll' }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'Sample'), h('th', null, 'Product'), h('th', { class: 'hide-sm' }, 'Shipment'), h('th', null, 'Status'), h('th', null, 'Result'))),
      h('tbody', null, list.map(x => { const r = sampleResultState(x); return h('tr', { class: 'click', onclick: () => go('sample', x.id) }, h('td', null, h('span', { class: 'mono' }, x.id), h('div', { class: 'small muted' }, 'Batch ' + x.batch)), h('td', null, PROD[x.product].name), h('td', { class: 'hide-sm mono' }, x.shipment.id), h('td', null, badge(x.shipment.status)), h('td', null, r === 'pending' ? 'Pending' : r === 'pass' ? h('span', { class: 'pass' }, 'Passed') : h('span', { class: 'fail' }, 'Out of spec'))); })))))];
}

function pageSample() {
  const x = allSamples().find(y => y.id === S.param); if (!x) return pageSamples();
  const r = sampleResultState(x);
  return [h('button', { class: 'back', onclick: () => go('shipment', x.shipment.id) }, '← ' + x.shipment.id),
    ph(x.id, PROD[x.product].name + ' · batch ' + x.batch, [r === 'pending' ? h('span', { class: 'badge b-gray' }, 'Results pending') : r === 'pass' ? h('span', { class: 'badge b-green' }, 'All passed') : h('span', { class: 'badge b-red' }, 'Out of spec'), x.results ? h('button', { class: 'btn primary', onclick: () => toast('Demo: the certificate of analysis PDF would download here.') }, 'Download certificate') : null]),
    h('div', { class: 'two' },
      h('div', { class: 'stack' }, x.results ? x.results.map(res => h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, T[res.test].name)), h('div', { class: 'scroll' }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'Analyte'), h('th', null, 'Result'), h('th', null, 'Limit'), h('th', null, ''))),
        h('tbody', null, res.rows.map(row => h('tr', null, h('td', null, row.analyte), h('td', null, row.value + (row.unit ? ' ' + row.unit : '')), h('td', { class: 'muted' }, row.limit), h('td', null, row.pass ? h('span', { class: 'pass' }, 'Pass') : h('span', { class: 'fail' }, 'Fail'))))))))) :
        h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'Tests booked')), h('div', { class: 'card-b' }, h('ul', null, x.tests.map(t => h('li', null, T[t].name))), h('p', { class: 'muted small' }, 'Results appear here once the lab releases them.')))),
      h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'Sample information')), h('div', { class: 'card-b' }, h('dl', { class: 'kv' },
        h('dt', null, 'Product type'), h('dd', null, PROD[x.product].type), h('dt', null, 'Batch / lot'), h('dd', null, x.batch), h('dt', null, 'Declared weight'), h('dd', null, x.declared.toFixed(3) + ' kg'), h('dt', null, 'Verified weight'), h('dd', null, x.verified != null ? x.verified.toFixed(3) + ' kg' : 'On arrival'), h('dt', null, 'Shipment status'), h('dd', null, badge(x.shipment.status))))))];
}

function pageCatalogue() {
  const tests = h('table', null,
    h('thead', null, h('tr', null, h('th', null, 'Test'), h('th', null, 'What it covers'), h('th', null, 'Price'))),
    h('tbody', null, TESTS.map(t => h('tr', null, h('td', null, h('b', null, t.name)), h('td', { class: 'small muted' }, t.analytes.map(a => a[0]).join(', ')), h('td', null, money(t.price))))));
  const prods = h('table', null,
    h('thead', null, h('tr', null, h('th', null, 'Product'), h('th', null, 'Type'), h('th', null, 'Default tests'))),
    h('tbody', null, PRODUCTS.map(p => h('tr', null, h('td', null, p.name), h('td', null, p.type), h('td', { class: 'small' }, p.tests.map(t => T[t].name).join(', '))))));
  return [ph('Tests & pricing', 'Prices per sample, excluding GST. Freight, inspection and export paperwork are included.'),
    h('div', { class: 'stack' },
      h('div', { class: 'card' }, h('div', { class: 'scroll' }, tests)),
      h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'Your products')), h('div', { class: 'scroll' }, prods)))];
}

function pageInvoices() {
  const out = S.invoices.filter(i => i.status === 'outstanding').reduce((a, i) => a + i.amount, 0);
  const over = S.invoices.filter(i => i.status === 'overdue').reduce((a, i) => a + i.amount, 0);
  const paid = S.invoices.filter(i => i.status === 'paid').reduce((a, i) => a + i.amount, 0);
  const st = { paid: 'b-green', outstanding: 'b-blue', overdue: 'b-red' };
  return [ph('Invoices', 'Invoices are raised automatically when results are released.'),
    h('div', { class: 'cards' }, stat('Outstanding', money(out)), stat('Overdue', money(over)), stat('Paid this year', money(paid)), stat('Invoices', S.invoices.length)),
    h('div', { class: 'card' }, h('div', { class: 'scroll' }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'Invoice'), h('th', null, 'Shipment'), h('th', { class: 'hide-sm' }, 'Issued'), h('th', null, 'Due'), h('th', null, 'Amount + GST'), h('th', null, 'Status'), h('th', null, ''))),
      h('tbody', null, S.invoices.map(i => h('tr', null, h('td', { class: 'mono' }, i.id), h('td', { class: 'mono' }, i.ship), h('td', { class: 'hide-sm muted' }, dfmt.format(i.issued)), h('td', null, dfmt.format(i.due)), h('td', null, money(i.amount)), h('td', null, h('span', { class: 'badge ' + st[i.status] }, i.status[0].toUpperCase() + i.status.slice(1))),
        h('td', null, i.status !== 'paid' && isCustomer() ? h('button', { class: 'btn sm', onclick: () => { i.status = 'paid'; toast(i.id + ' marked as paid (demo).'); render(); } }, 'Pay now') : h('button', { class: 'btn sm', onclick: () => toast('Demo: the invoice PDF would download here.') }, 'PDF'))))))))];
}

function pageChanges() {
  return [ph('Change requests', isCustomer() ? 'Ask for a change to a sample or shipment. Our team reviews it and updates the booking.' : 'Customer requests waiting for review.'),
    h('div', { class: 'card' }, S.changes.length ? h('div', { class: 'scroll' }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'Request'), h('th', null, 'Shipment'), h('th', null, 'Change'), h('th', null, 'Status'), h('th', null, ''))),
      h('tbody', null, S.changes.map(c => h('tr', null, h('td', null, h('span', { class: 'mono' }, c.id), h('div', { class: 'small muted' }, ago(c.at))), h('td', { class: 'mono' }, c.sample || c.ship), h('td', null, c.text), h('td', null, h('span', { class: 'badge ' + (c.status === 'open' ? 'b-amber' : c.status === 'approved' ? 'b-green' : 'b-gray') }, c.status[0].toUpperCase() + c.status.slice(1))),
        h('td', null, S.role === 'staff' && c.status === 'open' ? [h('button', { class: 'btn sm primary', onclick: () => { c.status = 'approved'; const s = shipById(c.ship); if (s && /heavy metals/i.test(c.text)) { const x = s.samples.find(y => y.id === c.sample); if (x && !x.tests.includes('metals')) x.tests.push('metals'); } s?.events.unshift({ at: Date.now(), text: 'Change approved: ' + c.text, by: 'Tidemark' }); sendEmail('Your change request ' + c.id + ' was approved'); toast('Approved. The booking was updated and the customer emailed.'); render(); } }, 'Approve'), ' ', h('button', { class: 'btn sm', onclick: () => { c.status = 'declined'; render(); } }, 'Decline')] : null)))))) : h('p', { class: 'empty' }, 'No change requests.'))];
}

function pageGroups() {
  return [ph('Export groups', 'Shipments travelling together to the partner lab, with their freight details.'),
    h('div', { class: 'card' }, h('div', { class: 'scroll' }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'Group'), h('th', null, 'Shipments'), h('th', null, 'Housebill'), h('th', null, 'Freight'), h('th', null, 'Departed'), h('th', null, 'Status'))),
      h('tbody', null, S.groups.map(g => h('tr', null, h('td', { class: 'mono' }, g.id), h('td', null, g.ships.map(id => h('button', { class: 'btn sm', onclick: () => go('shipment', id) }, id))), h('td', { class: 'mono' }, g.housebill), h('td', null, g.flight), h('td', null, dfmt.format(g.departed)), h('td', null, h('span', { class: 'badge b-green' }, g.status))))))))];
}
function pageEmails() {
  return [ph('Email log', 'Every customer notification the portal has sent. Actions in this demo add simulated entries here.'),
    h('div', { class: 'card' }, h('div', { class: 'scroll' }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'Sent'), h('th', null, 'To'), h('th', null, 'Subject'), h('th', null, 'Status'))),
      h('tbody', null, S.emails.map(e => h('tr', null, h('td', { class: 'muted' }, dtfmt.format(e.at)), h('td', null, e.to), h('td', null, e.subject), h('td', null, h('span', { class: 'badge b-green' }, e.status))))))))];
}

/* ---------- new shipment ---------- */
function startNew() { S.draft = { ref: '', courier: 'NZ Couriers', samples: [{ product: 'honey', batch: '', weight: '0.250', tests: [...PROD.honey.tests] }] }; go('new'); }
function pageNew() {
  const D = S.draft || (startNew(), S.draft);
  const total = D.samples.reduce((a, x) => a + x.tests.reduce((b, t) => b + T[t].price, 0), 0);
  const sampleCard = (x, i) => {
    const prodSel = h('select', { onchange: e => { x.product = e.target.value; x.tests = [...PROD[x.product].tests]; render(); } }, PRODUCTS.map(p => h('option', { value: p.id }, p.name))); prodSel.value = x.product;
    return h('div', { class: 'sample-card' },
      h('div', { class: 'sample-card-h' }, h('b', null, 'Sample ' + (i + 1)), D.samples.length > 1 ? h('button', { class: 'btn sm', style: null, onclick: () => { D.samples.splice(i, 1); render(); } }, 'Remove') : null),
      h('div', { class: 'form-grid' },
        h('label', { class: 'field' }, h('span', null, 'Product'), prodSel),
        h('label', { class: 'field' }, h('span', null, 'Batch / lot number'), h('input', { value: x.batch, placeholder: 'e.g. MH-2451', oninput: e => { x.batch = e.target.value; } })),
        h('label', { class: 'field' }, h('span', null, 'Net weight (kg)'), h('input', { value: x.weight, inputmode: 'decimal', oninput: e => { x.weight = e.target.value; } }))),
      h('div', { class: 'tests' }, TESTS.map(t => h('label', { class: 'test-opt' }, h('input', { type: 'checkbox', checked: x.tests.includes(t.id), onchange: e => { if (e.target.checked) x.tests.push(t.id); else x.tests = x.tests.filter(y => y !== t.id); render(); } }), t.name, h('span', { class: 'p' }, money(t.price))))));
  };
  const submit = () => {
    if (D.samples.some(x => !x.tests.length)) { toast('Each sample needs at least one test.'); return; }
    S.seq++; const id = 'SH-' + S.seq;
    const samples = D.samples.map((x, i) => ({ id: id + '-' + String(i + 1).padStart(2, '0'), ship: id, product: x.product, batch: x.batch.trim() || 'Not given', tests: [...x.tests], declared: parseFloat(x.weight) || 0.25, verified: null, results: null }));
    S.shipments.unshift({ id, customer: CUSTOMERS[0], status: 'awaiting', created: Date.now(), samples, events: [{ at: Date.now(), text: 'Shipment booked by customer', by: 'Kauri Coast Naturals' }], group: null, ref: D.ref.trim() || 'PO-' + (4400 + S.seq % 1000), courier: D.courier });
    sendEmail('Booking confirmed: ' + id); S.draft = null; toast(id + ' booked. Confirmation emailed.'); go('shipment', id);
  };
  return [h('button', { class: 'back', onclick: () => go('shipments') }, '← Shipments'),
    ph('Book a shipment', 'Tell us what you are sending and which tests you need. You will get a request form to print and put in the box.'),
    h('div', { class: 'two' },
      h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'Samples')), h('div', { class: 'card-b' }, D.samples.map(sampleCard), h('button', { class: 'btn', onclick: () => { D.samples.push({ product: 'tea', batch: '', weight: '0.250', tests: [...PROD.tea.tests] }); render(); } }, '+ Add another sample'))),
      h('div', { class: 'stack' },
        h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'Shipment details')), h('div', { class: 'card-b' },
          h('label', { class: 'field' }, h('span', null, 'Your reference (PO)'), h('input', { value: D.ref, placeholder: 'Optional', oninput: e => { D.ref = e.target.value; } })),
          h('label', { class: 'field', style: null }, h('span', null, 'Courier'), (() => { const s = h('select', { onchange: e => { D.courier = e.target.value; } }, ['NZ Couriers', 'NZ Post', 'Drop off in person'].map(c => h('option', null, c))); s.value = D.courier; return s; })()))),
        h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h2', null, 'Estimate')), h('div', { class: 'card-b' },
          D.samples.map((x, i) => h('div', { class: 'summary-row' }, h('span', null, 'Sample ' + (i + 1) + ' · ' + x.tests.length + ' test' + (x.tests.length === 1 ? '' : 's')), h('span', null, money(x.tests.reduce((b, t) => b + T[t].price, 0))))),
          h('div', { class: 'summary-row total' }, h('span', null, 'Total + GST'), h('span', null, money(total))),
          h('button', { class: 'btn primary', onclick: submit }, 'Book shipment'))))
    )];
}

function changeModal(s) {
  const wrap = $('#modal'); wrap.hidden = false;
  const sel = h('select', null, s.samples.map(x => h('option', { value: x.id }, x.id + ' · ' + PROD[x.product].name)));
  const txt = h('textarea', { rows: 3, placeholder: 'e.g. Please add a pesticide screen to this sample.' });
  const close = () => { wrap.hidden = true; fill(wrap); };
  fill(wrap, h('div', { class: 'modal', role: 'dialog', 'aria-label': 'Request a change' },
    h('div', { class: 'card-h' }, h('h2', null, 'Request a change to ' + s.id)),
    h('div', { class: 'card-b' }, h('label', { class: 'field' }, h('span', null, 'Sample'), sel), h('label', { class: 'field' }, h('span', null, 'What should change?'), txt)),
    h('div', { class: 'modal-f' }, h('button', { class: 'btn', onclick: close }, 'Cancel'), h('button', { class: 'btn primary', onclick: () => {
      const v = txt.value.trim(); if (!v) { toast('Describe the change first.'); return; }
      S.crSeq++; S.changes.unshift({ id: 'CR-' + S.crSeq, ship: s.id, sample: sel.value, text: v, by: 'Kauri Coast Naturals', at: Date.now(), status: 'open' });
      s.events.unshift({ at: Date.now(), text: 'Change requested: ' + v, by: 'Kauri Coast Naturals' }); close(); toast('Request sent. Switch to "Tidemark staff" to approve it.'); render();
    } }, 'Send request'))));
  wrap.onclick = e => { if (e.target === wrap) close(); };
  txt.focus();
}

/* ---------- render ---------- */
function render() {
  renderSide(); renderTop();
  const p = S.page;
  const page = p === 'shipments' ? pageShipments() : p === 'shipment' ? pageShipment() : p === 'new' ? pageNew() : p === 'samples' ? pageSamples() : p === 'sample' ? pageSample()
    : p === 'catalogue' ? pageCatalogue() : p === 'invoices' ? pageInvoices() : p === 'changes' ? pageChanges() : p === 'groups' ? pageGroups() : p === 'emails' ? pageEmails() : pageDashboard();
  fill($('#main'), page);
  document.querySelectorAll('[data-c]').forEach(el => { el.style.background = el.dataset.c; });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) { $('#modal').hidden = true; } });
render();
})();
