(() => {
'use strict';

/* ---------- constants ---------- */
const KEY = 'northbank-crm-demo';
const H = 3600e3;
const STAGES = [['new', 'New'], ['contacted', 'Contacted'], ['qualifying', 'Qualifying'], ['ready', 'Ready for Lender Hub'], ['handed', 'In Lender Hub']];
const STAGE_LABEL = Object.fromEntries([...STAGES, ['lost', 'Not proceeding']]);
const OPEN = new Set(['new', 'contacted', 'qualifying', 'ready']);
const PURPOSES = ['Car', 'Motorbike', 'Personal', 'Debt consolidation', 'Home improvement', 'Boat', 'Other'];
const EMPLOYMENT = ['Employed full-time', 'Employed part-time', 'Self-employed', 'Beneficiary', 'Retired', 'Other'];
const TERMS = [12, 24, 36, 48, 60, 72, 84];
const NEXT_TYPES = ['Call', 'Text', 'Email', 'Confirm details', 'Hand off to Lender Hub'];
const OUTCOMES = ['Spoke with client', 'No answer', 'Left voicemail', 'Message sent', 'Client replied'];
const LOST_REASONS = ['Went with another lender', 'Not eligible', 'Could not reach', 'Changed their mind', 'Duplicate enquiry'];
const WHEN = [['1h', 'In 1 hour'], ['today', 'Today, 4:00 pm'], ['tomorrow', 'Tomorrow, 9:00 am'], ['2d', 'In 2 days, 9:00 am'], ['week', 'Next Monday, 9:00 am']];
const REQUIRED = [['name', 'Full name'], ['phone', 'Mobile'], ['email', 'Email'], ['amount', 'Loan amount'], ['purpose', 'Loan purpose'], ['term', 'Term'], ['employment', 'Employment']];
const SOURCE = 'Website';
const INCOMING = [
  { name: 'Kiri Moana', phone: '021 555 0201', email: 'kiri.moana@example.com', region: 'Whangārei', amount: 25000, purpose: 'Car', vehicle: '2020 Kia Sportage', term: 60, employment: 'Employed full-time', page: 'Car loan page' },
  { name: 'Tom Baker', phone: '022 555 0212', email: 'tom.baker@example.com', region: 'Hamilton', amount: 6000, purpose: 'Personal', vehicle: '', term: 24, employment: '', page: 'Repayment calculator' },
  { name: 'Lucy Ng', phone: '027 555 0223', email: 'lucy.ng@example.com', region: 'Auckland', amount: 20000, purpose: 'Debt consolidation', vehicle: '', term: 48, employment: 'Employed full-time', page: 'Personal loan page' },
  { name: 'Sione Vea', phone: '021 555 0234', email: 'sione.vea@example.com', region: 'Lower Hutt', amount: 31000, purpose: 'Car', vehicle: '2022 Mitsubishi Triton', term: 60, employment: 'Self-employed', page: 'Car loan page' }
];

/* ---------- mock data ---------- */
function seed() {
  const now = Date.now();
  const t = h => Math.round(now + h * H);
  const q = h => Math.round((now + h * H) / (15 * 60e3)) * 15 * 60e3;
  const a = (h, by, kind, text) => ({ at: t(h), by, kind, text });
  const lead = (o) => Object.assign({ source: SOURCE, vehicle: '', term: null, employment: '', owner: null, next: null, lastContact: null, lender: null, lost: null }, o);
  const brokers = [
    { id: 'mia', name: 'Mia Reid', email: 'mia@example.co.nz', lead: true, active: true },
    { id: 'aroha', name: 'Aroha Ngata', email: 'aroha@example.co.nz', active: true },
    { id: 'sam', name: 'Sam Patel', email: 'sam@example.co.nz', active: true },
    { id: 'jess', name: 'Jess Cooper', email: 'jess@example.co.nz', active: true }
  ];
  const leads = [
    lead({ id: 'L101', name: 'Priya Shah', phone: '021 555 0101', email: 'priya.shah@example.com', region: 'Auckland', amount: 28500, purpose: 'Car', vehicle: '2021 Toyota RAV4', term: 60, employment: 'Employed full-time', page: 'Car loan page', stage: 'new', created: t(-0.4),
      activity: [a(-0.4, 'system', 'received', 'Enquiry received from Website · Car loan page')] }),
    lead({ id: 'L102', name: 'Ben Thompson', phone: '022 555 0112', email: 'ben.t@example.com', region: 'Hamilton', amount: 8000, purpose: 'Personal', term: 36, page: 'Repayment calculator', stage: 'new', created: t(-1.8),
      activity: [a(-1.8, 'system', 'received', 'Enquiry received from Website · Repayment calculator')] }),
    lead({ id: 'L103', name: 'Mere Tipene', phone: '027 555 0123', email: 'mere.tipene@example.com', region: 'Rotorua', amount: 15000, purpose: 'Debt consolidation', term: 48, employment: 'Employed full-time', page: 'Personal loan page', stage: 'new', owner: 'aroha', created: t(-27),
      next: { type: 'Call', due: q(-22) },
      activity: [a(-26, 'mia', 'next', 'Next action: Call'), a(-26, 'mia', 'assign', 'Assigned to Aroha Ngata'), a(-27, 'system', 'received', 'Enquiry received from Website · Personal loan page')] }),
    lead({ id: 'L104', name: "Liam O'Connor", phone: '021 555 0134', email: 'liam.oconnor@example.com', region: 'Christchurch', amount: 19900, purpose: 'Car', vehicle: '2019 Mazda CX-5', term: 48, employment: 'Employed full-time', page: 'Car loan page', stage: 'contacted', owner: 'aroha', created: t(-46),
      lastContact: { at: t(-20), channel: 'Call', outcome: 'Spoke with client' }, next: { type: 'Call', due: q(2.5) },
      activity: [a(-20, 'aroha', 'contact', 'Call · Spoke with client: has a car picked out at a dealer, wants to confirm repayments first'), a(-20, 'aroha', 'stage', 'Moved to Contacted'), a(-45, 'mia', 'assign', 'Assigned to Aroha Ngata'), a(-46, 'system', 'received', 'Enquiry received from Website · Car loan page')] }),
    lead({ id: 'L105', name: 'Sophie Chen', phone: '022 555 0145', email: 'sophie.chen@example.com', region: 'Wellington', amount: 12000, purpose: 'Home improvement', term: 36, page: 'Personal loan page', stage: 'qualifying', owner: 'sam', created: t(-70),
      lastContact: { at: t(-4), channel: 'Email', outcome: 'Message sent' }, next: { type: 'Confirm details', due: q(20) },
      activity: [a(-4, 'sam', 'contact', 'Email · Message sent: asked about her employment and time in role'), a(-28, 'sam', 'stage', 'Moved to Qualifying'), a(-28, 'sam', 'contact', 'Call · Spoke with client: kitchen renovation, quote is $12k'), a(-50, 'sam', 'contact', 'Call · No answer'), a(-69, 'mia', 'assign', 'Assigned to Sam Patel'), a(-70, 'system', 'received', 'Enquiry received from Website · Personal loan page')] }),
    lead({ id: 'L106', name: 'Hemi Walker', phone: '021 555 0148', email: 'hemi.walker@example.com', region: 'Tauranga', amount: 34000, purpose: 'Car', vehicle: '2022 Ford Ranger XLT', term: 60, employment: 'Self-employed', page: 'Car loan page', stage: 'ready', owner: 'sam', created: t(-50),
      lastContact: { at: t(-3), channel: 'Call', outcome: 'Spoke with client' }, next: { type: 'Hand off to Lender Hub', due: q(1) },
      activity: [a(-3, 'sam', 'stage', 'Moved to Ready for Lender Hub'), a(-3, 'sam', 'contact', 'Call · Spoke with client: all details confirmed, returning client from 2024'), a(-30, 'sam', 'contact', 'Call · Spoke with client'), a(-49, 'mia', 'assign', 'Assigned to Sam Patel'), a(-50, 'system', 'received', 'Enquiry received from Website · Car loan page')] }),
    lead({ id: 'L107', name: 'Grace Liu', phone: '027 555 0156', email: 'grace.liu@example.com', region: 'Auckland', amount: 5000, purpose: 'Personal', term: 24, employment: 'Employed part-time', page: 'Repayment calculator', stage: 'contacted', owner: 'jess', created: t(-120),
      lastContact: { at: t(-74), channel: 'Text', outcome: 'Message sent' }, next: { type: 'Text', due: q(-26) },
      activity: [a(-74, 'jess', 'contact', 'Text · Message sent: sent a repayment estimate'), a(-74, 'jess', 'stage', 'Moved to Contacted'), a(-118, 'mia', 'assign', 'Assigned to Jess Cooper'), a(-120, 'system', 'received', 'Enquiry received from Website · Repayment calculator')] }),
    lead({ id: 'L108', name: 'Daniel Fale', phone: '021 555 0167', email: 'daniel.fale@example.com', region: 'Porirua', amount: 9500, purpose: 'Motorbike', vehicle: '2023 Yamaha MT-07', term: 36, employment: 'Employed full-time', page: 'Car loan page', stage: 'qualifying', owner: 'jess', created: t(-60),
      lastContact: { at: t(-6), channel: 'Call', outcome: 'Spoke with client' }, next: { type: 'Call', due: q(44) },
      activity: [a(-6, 'jess', 'details', 'Updated details: amount'), a(-6, 'jess', 'contact', 'Call · Spoke with client: has a $2,000 deposit, amount now $9,500'), a(-30, 'jess', 'stage', 'Moved to Qualifying'), a(-58, 'mia', 'assign', 'Assigned to Jess Cooper'), a(-60, 'system', 'received', 'Enquiry received from Website · Car loan page')] }),
    lead({ id: 'L109', name: 'Olivia Brown', phone: '022 555 0178', email: 'olivia.brown@example.com', region: 'Dunedin', amount: 22000, purpose: 'Car', vehicle: '2020 Toyota Corolla Hybrid', term: 60, employment: 'Employed full-time', page: 'Car loan page', stage: 'ready', owner: 'aroha', created: t(-40),
      lastContact: { at: t(-5), channel: 'Call', outcome: 'Spoke with client' }, next: { type: 'Hand off to Lender Hub', due: q(3) },
      activity: [a(-5, 'aroha', 'stage', 'Moved to Ready for Lender Hub'), a(-5, 'aroha', 'contact', 'Call · Spoke with client: everything confirmed, happy to start the application'), a(-39, 'mia', 'assign', 'Assigned to Aroha Ngata'), a(-40, 'system', 'received', 'Enquiry received from Website · Car loan page')] }),
    lead({ id: 'L110', name: 'Nikau Harris', phone: '027 555 0189', email: 'nikau.harris@example.com', region: 'Nelson', amount: 41000, purpose: 'Boat', vehicle: '2018 Haines Hunter 595', term: 84, employment: 'Self-employed', page: 'Personal loan page', stage: 'handed', owner: 'sam', created: t(-96),
      lastContact: { at: t(-31), channel: 'Call', outcome: 'Spoke with client' }, lender: { mode: 'created', ref: 'APP-20417', at: t(-30), by: 'sam' },
      activity: [a(-30, 'sam', 'handoff', 'Created Lender Hub application APP-20417'), a(-31, 'sam', 'contact', 'Call · Spoke with client'), a(-95, 'mia', 'assign', 'Assigned to Sam Patel'), a(-96, 'system', 'received', 'Enquiry received from Website · Personal loan page')] }),
    lead({ id: 'L111', name: 'Emma Wilson', phone: '021 555 0190', email: 'emma.wilson@example.com', region: 'Palmerston North', amount: 18500, purpose: 'Debt consolidation', term: 48, employment: 'Employed full-time', page: 'Personal loan page', stage: 'handed', owner: 'aroha', created: t(-140),
      lastContact: { at: t(-53), channel: 'Call', outcome: 'Spoke with client' }, lender: { mode: 'linked', ref: 'APP-10391', at: t(-52), by: 'aroha' },
      activity: [a(-52, 'aroha', 'handoff', 'Linked to existing Lender Hub deal APP-10391'), a(-53, 'aroha', 'contact', 'Call · Spoke with client'), a(-138, 'mia', 'assign', 'Assigned to Aroha Ngata'), a(-140, 'system', 'received', 'Enquiry received from Website · Personal loan page')] }),
    lead({ id: 'L112', name: 'Jack Morrison', phone: '022 555 0111', email: 'jack.m@example.com', region: 'Napier', amount: 3000, purpose: 'Personal', term: 12, page: 'Repayment calculator', stage: 'lost', owner: 'jess', created: t(-160),
      lastContact: { at: t(-90), channel: 'Call', outcome: 'Spoke with client' }, lost: 'Went with another lender',
      activity: [a(-90, 'jess', 'lost', 'Not proceeding: Went with another lender'), a(-90, 'jess', 'contact', 'Call · Spoke with client'), a(-158, 'mia', 'assign', 'Assigned to Jess Cooper'), a(-160, 'system', 'received', 'Enquiry received from Website · Repayment calculator')] }),
    lead({ id: 'L113', name: 'Ana Taufa', phone: '027 555 0122', email: 'ana.taufa@example.com', region: 'Auckland', amount: 16000, purpose: 'Car', vehicle: '2018 Honda Jazz', term: 48, employment: 'Employed full-time', page: 'Car loan page', stage: 'contacted', owner: 'mia', created: t(-30),
      lastContact: { at: t(-8), channel: 'Email', outcome: 'Message sent' }, next: { type: 'Call', due: q(22) },
      activity: [a(-8, 'mia', 'contact', 'Email · Message sent: sent what she needs to have ready'), a(-8, 'mia', 'stage', 'Moved to Contacted'), a(-29, 'mia', 'assign', 'Assigned to Mia'), a(-30, 'system', 'received', 'Enquiry received from Website · Car loan page')] })
  ];
  const lender = [
    { ref: 'APP-10482', name: 'Hemi Walker', email: 'hemi.walker@example.com', phone: '021 555 0148', status: 'Settled, Mar 2024' },
    { ref: 'APP-10391', name: 'Emma Wilson', email: 'emma.wilson@example.com', phone: '021 555 0190', status: 'Documents requested' },
    { ref: 'APP-10877', name: 'Rangi Singh', email: 'rangi.s@example.com', phone: '022 555 0300', status: 'Settled, Aug 2025' },
    { ref: 'APP-20417', name: 'Nikau Harris', email: 'nikau.harris@example.com', phone: '027 555 0189', status: 'Application started' }
  ];
  return { v: 2, brokers, leads, lender, seq: 113, lenderSeq: 20417, incoming: 0, role: 'mia', view: 'leads' };
}

/* ---------- state ---------- */
// Public demo: state lives in memory only and resets on every reload.
function load() { return seed(); }
function save() { /* nothing is stored */ }

let S = load();
const ui = { open: null, panel: null, owner: 'all', q: '', overdue: false, closed: false, removing: null, flash: null };

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const clean = kids => kids.flat(Infinity).filter(k => k != null && k !== false);
const fill = (el, ...kids) => el.replaceChildren(...clean(kids));
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  if (props) for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'checked' || k === 'value') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) e.append(c instanceof Node ? c : String(c));
  return e;
}
function select(name, options, value, props) {
  const s = h('select', Object.assign({ name }, props || {}));
  for (const o of options) { const [v, l] = Array.isArray(o) ? o : [o, o]; s.append(h('option', { value: String(v) }, l)); }
  s.value = value == null ? '' : String(value);
  return s;
}
const field = (label, control, cls) => h('label', { class: 'field ' + (cls || '') }, h('span', null, label), control);
const btn = (text, onclick, cls, props) => h('button', Object.assign({ type: 'button', class: cls || 'btn', onclick }, props || {}), text);

const money = n => n == null || n === '' ? '' : new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD', maximumFractionDigits: 0 }).format(n);
const timeFmt = new Intl.DateTimeFormat('en-NZ', { hour: 'numeric', minute: '2-digit' });
const dayFmt = new Intl.DateTimeFormat('en-NZ', { weekday: 'short', day: 'numeric', month: 'short' });
const fullFmt = new Intl.DateTimeFormat('en-NZ', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const dayKey = d => { const x = new Date(d); return x.getFullYear() + '-' + x.getMonth() + '-' + x.getDate(); };
function span(ms) {
  const m = Math.round(Math.abs(ms) / 60000);
  if (m < 60) return Math.max(m, 1) + 'm';
  const hr = Math.round(m / 60);
  if (hr < 48) return hr + 'h';
  return Math.round(hr / 24) + 'd';
}
function ago(t) { const d = Date.now() - t; return d < 60000 ? 'just now' : span(d) + ' ago'; }
function dueText(t) {
  const now = Date.now();
  if (t < now) return 'Overdue ' + span(now - t);
  if (dayKey(t) === dayKey(now)) return 'Today ' + timeFmt.format(t);
  if (dayKey(t) === dayKey(now + 24 * H)) return 'Tomorrow ' + timeFmt.format(t);
  return dayFmt.format(t);
}
function dueClass(t) { const now = Date.now(); return t < now ? 'due-over' : dayKey(t) === dayKey(now) ? 'due-today' : 'due-later'; }
function whenToTime(key) {
  const d = new Date(); const now = d.getTime();
  const at = (days, hr) => { const x = new Date(); x.setDate(x.getDate() + days); x.setHours(hr, 0, 0, 0); return x.getTime(); };
  let t;
  if (key === '1h') t = now + H;
  else if (key === 'today') t = at(0, 16);
  else if (key === 'tomorrow') t = at(1, 9);
  else if (key === '2d') t = at(2, 9);
  else { const add = ((8 - d.getDay()) % 7) || 7; t = at(add, 9); }
  return t <= now ? now + H : t;
}
const initials = n => n.split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase();
const broker = id => S.brokers.find(b => b.id === id);
const who = id => id === 'system' ? 'Website' : (broker(id)?.name || 'Former broker');
const short = id => id === 'system' ? 'Website' : id === S.role ? 'You' : (broker(id)?.name.split(' ')[0] || 'Former broker');
const isLead = () => broker(S.role)?.lead === true;
const activeBrokers = () => S.brokers.filter(b => b.active);
const avatarClass = id => 'av av' + (Math.max(0, S.brokers.findIndex(b => b.id === id)) % 6);
const visible = l => isLead() || l.owner === S.role;
const isOverdue = l => OPEN.has(l.stage) && l.next && l.next.due < Date.now();
const noFirstContact = l => OPEN.has(l.stage) && l.owner && !l.lastContact && Date.now() - l.created > 4 * H;
const missing = l => REQUIRED.filter(([k]) => l[k] == null || l[k] === '').map(([, label]) => label);
const findLead = id => S.leads.find(l => l.id === id);
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9@.]/g, '');
function lenderMatch(l) {
  return S.lender.find(d => (l.email && norm(d.email) === norm(l.email)) || (l.phone && norm(d.phone) === norm(l.phone)) || norm(d.name) === norm(l.name));
}

function log(l, kind, text, by) { l.activity.unshift({ at: Date.now(), by: by || S.role, kind, text }); }
function commit(msg) { save(); render(); if (msg) toast(msg); }
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 4200);
}

/* ---------- actions ---------- */
function assign(l, owner, note) {
  const prev = l.owner;
  if (prev === owner) return;
  l.owner = owner || null;
  log(l, 'assign', owner ? (prev ? 'Reassigned from ' + who(prev) + ' to ' + who(owner) : 'Assigned to ' + who(owner)) + (note ? ' (' + note + ')' : '') : 'Unassigned');
  if (owner && OPEN.has(l.stage) && !l.next) { l.next = { type: 'Call', due: Date.now() + H }; }
}
function setStage(l, stage) {
  if (l.stage === stage) return false;
  if (l.stage === 'handed') { toast('This lead is already in Lender Hub. Changes happen there now.'); return false; }
  if (stage === 'handed') { ui.open = l.id; ui.panel = null; ui.flash = 'handoff'; render(); toast('Use the Lender Hub handoff below to send this lead across.'); return false; }
  l.stage = stage;
  log(l, 'stage', 'Moved to ' + STAGE_LABEL[stage]);
  if (stage === 'ready') {
    const m = missing(l);
    if (m.length) toast('Moved to Ready for Lender Hub. Still missing: ' + m.join(', ') + '.');
  }
  return true;
}
function handoff(l, mode, ref) {
  if (l.lender) return;
  if (mode === 'created') {
    S.lenderSeq += 1; ref = 'APP-' + S.lenderSeq;
    S.lender.push({ ref, name: l.name, email: l.email, phone: l.phone, status: 'Application started' });
  }
  l.lender = { mode, ref, at: Date.now(), by: S.role };
  l.stage = 'handed'; l.next = null; ui.panel = null;
  log(l, 'handoff', mode === 'created' ? 'Created Lender Hub application ' + ref : 'Linked to existing Lender Hub deal ' + ref);
  commit('Simulated: ' + (mode === 'created' ? 'Lender Hub application ' + ref + ' created.' : 'linked to ' + ref + '.') + ' Nothing was sent to Lender Hub.');
}
function simulateEnquiry() {
  const src = INCOMING[S.incoming % INCOMING.length]; S.incoming += 1;
  S.seq += 1;
  const l = Object.assign({ id: 'L' + S.seq, source: SOURCE, owner: null, stage: 'new', created: Date.now(), next: null, lastContact: null, lender: null, lost: null, activity: [] }, structuredClone(src));
  l.activity.push({ at: Date.now(), by: 'system', kind: 'received', text: 'Enquiry received from Website · ' + src.page });
  S.leads.push(l);
  ui.open = l.id; ui.panel = null;
  commit('New website enquiry from ' + l.name + '. It needs an owner.');
}

/* ---------- header ---------- */
function renderHeader() {
  const role = $('#role');
  role.replaceChildren(...activeBrokers().map(b => h('option', { value: b.id }, b.lead ? b.name + ' · Team lead' : b.name + ' · Broker')));
  role.value = S.role;
  const nav = $('#nav');
  const tab = (id, label) => h('button', { type: 'button', class: 'tab', 'aria-current': S.view === id ? 'page' : null, onclick: () => { S.view = id; ui.removing = null; commit(); } }, label);
  fill(nav, tab('leads', isLead() ? 'Leads' : 'My leads'), isLead() ? tab('team', 'Team') : null);
}

/* ---------- board ---------- */
function filtered() {
  const q = ui.q.trim().toLowerCase();
  return S.leads.filter(l => visible(l)
    && (!isLead() || ui.owner === 'all' || (ui.owner === 'none' ? !l.owner : l.owner === ui.owner))
    && (!ui.overdue || isOverdue(l) || noFirstContact(l))
    && (!q || [l.name, l.email, l.phone, l.purpose, l.vehicle, l.id, l.lender?.ref].some(v => v && String(v).toLowerCase().includes(q))));
}
function renderBoard() {
  const main = $('#main');
  const mine = S.leads.filter(visible);
  const open = mine.filter(l => OPEN.has(l.stage));
  const over = open.filter(l => isOverdue(l) || noFirstContact(l)).length;
  const unassigned = S.leads.filter(l => OPEN.has(l.stage) && !l.owner).length;
  const closedCount = mine.filter(l => l.stage === 'lost').length;

  const search = h('input', { type: 'search', placeholder: 'Search name, phone, email, Lender Hub ref', value: ui.q, 'aria-label': 'Search leads',
    oninput: e => { ui.q = e.target.value; renderColumns(); } });
  const controls = h('div', { class: 'toolbar-controls' },
    h('div', { class: 'search' }, search),
    isLead() ? select('owner', [['all', 'All owners'], ['none', 'Unassigned (' + unassigned + ')'], ...activeBrokers().map(b => [b.id, b.name])], ui.owner,
      { 'aria-label': 'Filter by owner', onchange: e => { ui.owner = e.target.value; renderColumns(); } }) : null,
    h('button', { type: 'button', class: 'chip-toggle', 'aria-pressed': String(ui.overdue), onclick: () => { ui.overdue = !ui.overdue; render(); } }, 'Needs follow-up', h('b', null, String(over))),
    h('button', { type: 'button', class: 'chip-toggle', 'aria-pressed': String(ui.closed), onclick: () => { ui.closed = !ui.closed; render(); } }, 'Not proceeding', h('b', null, String(closedCount))),
    isLead() ? btn('Simulate website enquiry', simulateEnquiry, 'btn btn-ghost') : null
  );
  fill(main,
    h('div', { class: 'page-head' },
      h('div', null,
        h('h1', null, isLead() ? 'Leads' : 'My leads'),
        h('p', { class: 'sub' }, (isLead() ? 'Everyone on the team · ' : 'Only leads assigned to you · ') + open.length + ' open',
          h('span', { class: 'source-note' }, 'Lead source: Website (Velocity not connected)'))),
      controls),
    h('div', { id: 'board', class: 'board' })
  );
  renderColumns();
}
function sortLeads(a, b) {
  const rank = l => isOverdue(l) || noFirstContact(l) ? 0 : !l.owner ? 1 : 2;
  return rank(a) - rank(b) || (a.next?.due ?? Infinity) - (b.next?.due ?? Infinity) || b.created - a.created;
}
function renderColumns() {
  const board = $('#board'); if (!board) return;
  const rows = filtered();
  const cols = ui.closed ? [...STAGES, ['lost', 'Not proceeding']] : STAGES;
  board.classList.toggle('with-closed', ui.closed);
  board.replaceChildren(...cols.map(([id, label]) => {
    const items = rows.filter(l => l.stage === id).sort(id === 'handed' ? (a, b) => b.lender.at - a.lender.at : sortLeads);
    const total = items.reduce((s, l) => s + (Number(l.amount) || 0), 0);
    const list = h('div', { class: 'col-body' }, items.length ? items.map(card) : h('p', { class: 'empty' }, id === 'new' ? 'No new enquiries' : 'Nothing here'));
    const col = h('section', { class: 'col col-' + id, 'aria-label': label, dataset: null },
      h('header', { class: 'col-head' }, h('h2', null, label), h('span', { class: 'count' }, String(items.length)), total ? h('span', { class: 'total' }, money(total)) : null),
      list);
    if (id !== 'lost') {
      col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('drop'); });
      col.addEventListener('dragleave', () => col.classList.remove('drop'));
      col.addEventListener('drop', e => {
        e.preventDefault(); col.classList.remove('drop');
        const l = findLead(e.dataTransfer.getData('text/plain'));
        if (l && visible(l) && setStage(l, id)) commit('Moved ' + l.name + ' to ' + label + '.');
      });
    }
    return col;
  }));
}
function card(l) {
  const flagged = isOverdue(l) || noFirstContact(l);
  const c = h('button', { type: 'button', class: 'card' + (ui.open === l.id ? ' selected' : '') + (flagged ? ' flagged' : ''), draggable: 'true', 'data-id': l.id,
    onclick: () => { ui.open = l.id; ui.panel = null; render(); },
    ondragstart: e => { e.dataTransfer.setData('text/plain', l.id); e.dataTransfer.effectAllowed = 'move'; c.classList.add('dragging'); },
    ondragend: () => c.classList.remove('dragging') },
    h('span', { class: 'card-top' }, h('span', { class: 'card-name' }, l.name), h('span', { class: 'card-amt' }, money(l.amount))),
    h('span', { class: 'card-purpose' }, [l.purpose, l.vehicle].filter(Boolean).join(' · ')),
    h('span', { class: 'card-source' }, h('span', { class: 'src' }, l.source), l.page),
    h('span', { class: 'card-line' }, h('span', { class: 'lbl' }, 'Last'),
      l.lastContact ? h('span', null, l.lastContact.channel + ' · ' + ago(l.lastContact.at) + (l.lastContact.outcome === 'No answer' || l.lastContact.outcome === 'Left voicemail' ? ' · no answer' : ''))
        : h('span', { class: noFirstContact(l) ? 'warn' : 'muted' }, 'No contact in ' + span(Date.now() - l.created))),
    nextLine(l),
    isLead() ? h('span', { class: 'card-owner' }, l.owner ? [h('span', { class: avatarClass(l.owner), 'aria-hidden': 'true' }, initials(who(l.owner))), who(l.owner)] : h('span', { class: 'unassigned' }, 'Unassigned')) : null
  );
  return c;
}
function nextLine(l) {
  if (l.stage === 'handed') return h('span', { class: 'card-line' }, h('span', { class: 'lbl' }, 'Lender Hub'), h('span', { class: 'lender-ref' }, l.lender.ref + ' · lender submission with Mia'));
  if (l.stage === 'lost') return h('span', { class: 'card-line' }, h('span', { class: 'lbl' }, 'Reason'), h('span', { class: 'muted' }, l.lost));
  if (!l.next) return h('span', { class: 'card-line' }, h('span', { class: 'lbl' }, 'Next'), h('span', { class: 'warn' }, l.owner ? 'Nothing scheduled' : 'Assign an owner'));
  return h('span', { class: 'card-line' }, h('span', { class: 'lbl' }, 'Next'), h('span', { class: 'due ' + dueClass(l.next.due) }, l.next.type + ' · ' + dueText(l.next.due)));
}

/* ---------- drawer ---------- */
function renderDrawer() {
  const d = $('#drawer');
  const l = ui.open && findLead(ui.open);
  if (!l || !visible(l)) { ui.open = null; d.hidden = true; document.body.classList.remove('drawer-open'); return; }
  d.hidden = false; document.body.classList.add('drawer-open');
  const isOpen = OPEN.has(l.stage);
  fill(d,
    h('div', { class: 'dr-head' },
      h('div', null,
        h('p', { class: 'dr-id' }, l.id + ' · received ' + fullFmt.format(l.created)),
        h('h2', { id: 'drawer-title' }, l.name),
        h('div', { class: 'pills' }, h('span', { class: 'pill stage-' + l.stage }, STAGE_LABEL[l.stage]), h('span', { class: 'pill' }, l.source + ' · ' + l.page))),
      btn('×', () => { ui.open = null; ui.panel = null; render(); }, 'icon-btn', { 'aria-label': 'Close lead' })),
    ownerBlock(l),
    isOpen ? workBlock(l) : null,
    l.stage === 'lost' ? h('section', { class: 'dr-sec' }, h('h3', null, 'Not proceeding'), h('p', { class: 'muted' }, l.lost), btn('Reopen lead', () => { l.stage = 'contacted'; l.lost = null; log(l, 'stage', 'Reopened, moved to Contacted'); commit('Lead reopened.'); }, 'btn btn-ghost')) : null,
    lenderBlock(l),
    detailsBlock(l),
    activityBlock(l)
  );
  if (ui.flash === 'handoff') { ui.flash = null; const p = d.querySelector('.lender'); if (p) { p.scrollIntoView({ block: 'nearest' }); p.classList.add('pulse'); } }
}
function ownerBlock(l) {
  const canEdit = isLead() && l.stage !== 'handed';
  return h('section', { class: 'dr-sec owner-row' },
    h('div', null, h('h3', null, 'Owner'),
      canEdit ? select('owner', [['', 'Unassigned'], ...activeBrokers().map(b => [b.id, b.lead ? b.name + ' (you)' : b.name])], l.owner,
        { 'aria-label': 'Lead owner', onchange: e => { assign(l, e.target.value || null); commit(e.target.value ? 'Assigned to ' + who(e.target.value) + '.' : 'Lead unassigned.'); } })
        : h('p', { class: 'owner-name' }, l.owner ? [h('span', { class: avatarClass(l.owner), 'aria-hidden': 'true' }, initials(who(l.owner))), l.owner === S.role ? 'You' : who(l.owner)] : 'Unassigned')),
    canEdit && l.owner !== 'mia' && OPEN.has(l.stage) ? btn('Take over', () => { assign(l, 'mia', 'taken over'); commit('You now own ' + l.name + '.'); }, 'btn btn-ghost') : null
  );
}
function workBlock(l) {
  const sec = h('section', { class: 'dr-sec work' });
  const next = l.next
    ? h('div', { class: 'next-card ' + dueClass(l.next.due) }, h('span', { class: 'lbl' }, 'Next action'), h('strong', null, l.next.type), h('span', null, l.next.due < Date.now() ? dueText(l.next.due) + ' · was due ' + fullFmt.format(l.next.due) : dayKey(l.next.due) === dayKey(Date.now()) || dayKey(l.next.due) === dayKey(Date.now() + 24 * H) ? dueText(l.next.due) : fullFmt.format(l.next.due)))
    : h('div', { class: 'next-card due-none' }, h('span', { class: 'lbl' }, 'Next action'), h('strong', null, 'Nothing scheduled'), h('span', null, 'Set one so it stays on the radar'));
  const last = h('p', { class: 'last' }, 'Last contact: ', l.lastContact ? l.lastContact.channel + ', ' + l.lastContact.outcome.toLowerCase() + ', ' + ago(l.lastContact.at) : 'none yet');
  const stageSel = select('stage', STAGES.filter(([id]) => id !== 'handed'), l.stage, { 'aria-label': 'Stage', onchange: e => { if (setStage(l, e.target.value)) commit('Moved to ' + STAGE_LABEL[e.target.value] + '.'); } });
  const actions = h('div', { class: 'actions' },
    btn('Log contact', () => { ui.panel = ui.panel === 'contact' ? null : 'contact'; render(); }, 'btn' + (ui.panel === 'contact' ? ' on' : '')),
    btn('Set next action', () => { ui.panel = ui.panel === 'next' ? null : 'next'; render(); }, 'btn btn-ghost' + (ui.panel === 'next' ? ' on' : '')),
    btn('Add note', () => { ui.panel = ui.panel === 'note' ? null : 'note'; render(); }, 'btn btn-ghost' + (ui.panel === 'note' ? ' on' : '')));
  sec.append(next, last, actions);
  if (ui.panel === 'contact') sec.append(contactForm(l));
  if (ui.panel === 'next') sec.append(nextForm(l));
  if (ui.panel === 'note') sec.append(noteForm(l));
  sec.append(h('div', { class: 'stage-row' }, field('Stage', stageSel), ui.panel === 'lost' ? lostForm(l) : btn('Not proceeding', () => { ui.panel = 'lost'; render(); }, 'btn btn-quiet')));
  return sec;
}
function nextFields(defType) {
  return [field('Next action', select('ntype', [['', 'None'], ...NEXT_TYPES], defType)), field('When', select('nwhen', WHEN, 'tomorrow'))];
}
function readNext(f) {
  const type = f.elements.ntype.value;
  return type ? { type, due: whenToTime(f.elements.nwhen.value) } : null;
}
function contactForm(l) {
  const f = h('form', { class: 'panel', onsubmit: e => {
    e.preventDefault();
    const channel = f.elements.channel.value, outcome = f.elements.outcome.value, note = f.elements.note.value.trim();
    l.lastContact = { at: Date.now(), channel, outcome };
    log(l, 'contact', channel + ' · ' + outcome + (note ? ': ' + note : ''));
    if (l.stage === 'new') { l.stage = 'contacted'; log(l, 'stage', 'Moved to Contacted'); }
    l.next = readNext(f);
    if (l.next) log(l, 'next', 'Next action: ' + l.next.type + ', ' + dueText(l.next.due).toLowerCase());
    ui.panel = null; commit('Contact logged.');
  } },
    h('fieldset', { class: 'seg' }, h('legend', null, 'How'), ['Call', 'Text', 'Email'].map((c, i) => h('label', null, h('input', { type: 'radio', name: 'channel', value: c, checked: i === 0 }), h('span', null, c)))),
    field('Outcome', select('outcome', OUTCOMES, 'Spoke with client')),
    field('Note', h('textarea', { name: 'note', rows: '3', placeholder: 'What happened, what was agreed' })),
    h('div', { class: 'grid2' }, nextFields('Call')),
    h('div', { class: 'form-actions' }, h('button', { type: 'submit', class: 'btn' }, 'Save'), btn('Cancel', () => { ui.panel = null; render(); }, 'btn btn-quiet')));
  return f;
}
function nextForm(l) {
  const f = h('form', { class: 'panel', onsubmit: e => {
    e.preventDefault(); l.next = readNext(f);
    log(l, 'next', l.next ? 'Next action: ' + l.next.type + ', ' + dueText(l.next.due).toLowerCase() : 'Cleared next action');
    ui.panel = null; commit('Next action updated.');
  } }, h('div', { class: 'grid2' }, nextFields(l.next?.type || 'Call')),
    h('div', { class: 'form-actions' }, h('button', { type: 'submit', class: 'btn' }, 'Save'), btn('Cancel', () => { ui.panel = null; render(); }, 'btn btn-quiet')));
  return f;
}
function noteForm(l) {
  const f = h('form', { class: 'panel', onsubmit: e => {
    e.preventDefault(); const v = f.elements.note.value.trim(); if (!v) return;
    log(l, 'note', v); ui.panel = null; commit('Note added.');
  } }, field('Note', h('textarea', { name: 'note', rows: '3', required: true })),
    h('div', { class: 'form-actions' }, h('button', { type: 'submit', class: 'btn' }, 'Add note'), btn('Cancel', () => { ui.panel = null; render(); }, 'btn btn-quiet')));
  return f;
}
function lostForm(l) {
  const f = h('form', { class: 'inline-form', onsubmit: e => {
    e.preventDefault(); l.stage = 'lost'; l.lost = f.elements.reason.value; l.next = null;
    log(l, 'lost', 'Not proceeding: ' + l.lost); ui.panel = null; commit('Marked not proceeding.');
  } }, field('Reason', select('reason', LOST_REASONS, LOST_REASONS[0])), h('button', { type: 'submit', class: 'btn btn-danger' }, 'Confirm'), btn('Cancel', () => { ui.panel = null; render(); }, 'btn btn-quiet'));
  return f;
}
function detailsBlock(l) {
  const sec = h('section', { class: 'dr-sec' });
  const editable = l.stage !== 'handed';
  sec.append(h('div', { class: 'sec-head' }, h('h3', null, 'Enquiry details'), editable && ui.panel !== 'edit' ? btn('Edit', () => { ui.panel = 'edit'; render(); }, 'btn btn-quiet') : null));
  if (ui.panel === 'edit') { sec.append(editForm(l)); return sec; }
  const row = (label, value) => [h('dt', null, label), h('dd', { class: value ? '' : 'missing' }, value || 'Missing')];
  sec.append(h('dl', { class: 'dl' },
    row('Amount', money(l.amount)), row('Purpose', l.purpose), row('Vehicle / asset', l.vehicle || (['Car', 'Motorbike', 'Boat'].includes(l.purpose) ? '' : 'n/a')),
    row('Term', l.term ? l.term + ' months' : ''), row('Employment', l.employment), row('Mobile', l.phone), row('Email', l.email), row('Region', l.region)));
  if (l.stage === 'handed') sec.append(h('p', { class: 'muted small' }, 'Locked after handoff. Lender Hub holds the application from here.'));
  return sec;
}
function editForm(l) {
  const inp = (name, type, extra) => h('input', Object.assign({ name, type: type || 'text', value: l[name] == null ? '' : String(l[name]) }, extra || {}));
  const f = h('form', { class: 'panel', onsubmit: e => {
    e.preventDefault();
    const el = f.elements, changed = [];
    const set = (k, v) => { if ((l[k] ?? '') !== (v ?? '')) { l[k] = v; changed.push(k); } };
    set('name', el.name.value.trim()); set('phone', el.phone.value.trim()); set('email', el.email.value.trim()); set('region', el.region.value.trim());
    set('amount', el.amount.value ? Math.round(Number(el.amount.value)) : null); set('purpose', el.purpose.value); set('vehicle', el.vehicle.value.trim());
    set('term', el.term.value ? Number(el.term.value) : null); set('employment', el.employment.value);
    if (changed.length) log(l, 'details', 'Updated details: ' + changed.join(', '));
    ui.panel = null; commit(changed.length ? 'Details saved.' : null);
  } },
    h('div', { class: 'grid2' },
      field('Full name', inp('name', 'text', { required: true })), field('Mobile', inp('phone', 'tel')),
      field('Email', inp('email', 'email')), field('Region', inp('region')),
      field('Loan amount (NZ$)', inp('amount', 'number', { min: '1000', step: '100' })), field('Purpose', select('purpose', [['', 'Choose'], ...PURPOSES], l.purpose)),
      field('Vehicle / asset', inp('vehicle', 'text', { placeholder: 'Year, make, model' })), field('Term', select('term', [['', 'Choose'], ...TERMS.map(t => [t, t + ' months'])], l.term)),
      field('Employment', select('employment', [['', 'Choose'], ...EMPLOYMENT], l.employment), 'span2')),
    h('div', { class: 'form-actions' }, h('button', { type: 'submit', class: 'btn' }, 'Save details'), btn('Cancel', () => { ui.panel = null; render(); }, 'btn btn-quiet')));
  return f;
}
function lenderBlock(l) {
  if (l.stage === 'lost') return null;
  const sec = h('section', { class: 'dr-sec lender' }, h('div', { class: 'sec-head' }, h('h3', null, 'Lender Hub handoff'), h('span', { class: 'tag' }, 'Simulated')));
  if (l.lender) {
    sec.classList.add('done');
    sec.append(
      h('p', { class: 'done-line' }, (l.lender.mode === 'created' ? 'Application created in Lender Hub' : 'Linked to existing Lender Hub deal'), h('strong', null, ' ' + l.lender.ref)),
      h('p', { class: 'muted small' }, 'By ' + who(l.lender.by) + ' · ' + fullFmt.format(l.lender.at) + '. Details were sent once.'),
      h('ul', { class: 'facts' },
        h('li', null, 'Documents and ID are collected in Lender Hub, not here.'),
        h('li', null, 'Lender submission: ', h('strong', null, 'Mia'), ', in Lender Hub.')));
    return sec;
  }
  const miss = missing(l);
  sec.append(h('p', { class: 'muted small' }, 'Send this lead to Lender Hub once, from here, with no retyping. Lender Hub keeps the documents and the lender workflow.'));
  sec.append(h('ul', { class: 'checklist' }, REQUIRED.map(([k, label]) => { const ok = !(l[k] == null || l[k] === ''); return h('li', { class: ok ? 'ok' : 'no' }, h('span', { 'aria-hidden': 'true' }, ok ? '✓' : '!'), label, ok ? null : h('span', { class: 'sr' }, ' missing')); })));
  if (l.stage !== 'ready') {
    sec.append(h('div', { class: 'form-actions' }, btn('Move to Ready for Lender Hub', () => { if (setStage(l, 'ready')) commit(miss.length ? null : 'Ready for Lender Hub.'); }, 'btn btn-ghost')));
    return sec;
  }
  if (miss.length) {
    sec.append(h('p', { class: 'warn small' }, 'Fill in ' + miss.join(', ').toLowerCase() + ' before handing off.'), h('div', { class: 'form-actions' }, btn('Edit details', () => { ui.panel = 'edit'; render(); }, 'btn btn-ghost')));
    return sec;
  }
  const match = lenderMatch(l);
  if (ui.panel === 'confirm') {
    sec.append(h('div', { class: 'confirm' },
      h('p', null, h('strong', null, 'Lender Hub will receive:')),
      h('dl', { class: 'dl tight' }, REQUIRED.flatMap(([k, label]) => [h('dt', null, label), h('dd', null, k === 'amount' ? money(l.amount) : k === 'term' ? l.term + ' months' : String(l[k]))]),
        l.vehicle ? [h('dt', null, 'Vehicle / asset'), h('dd', null, l.vehicle)] : null),
      h('p', { class: 'muted small' }, 'Sent once. The lead then locks to the Lender Hub application, and Mia handles the lender submission.'),
      h('div', { class: 'form-actions' }, btn('Create application', () => handoff(l, 'created'), 'btn'), btn('Back', () => { ui.panel = null; render(); }, 'btn btn-quiet'))));
    return sec;
  }
  if (ui.panel === 'link') {
    const f = h('form', { class: 'panel', onsubmit: e => {
      e.preventDefault(); const ref = f.elements.ref.value.trim().toUpperCase();
      const deal = S.lender.find(d => d.ref === ref);
      if (!deal) { toast('No Lender Hub deal with reference ' + (ref || '(blank)') + ' in the demo data.'); return; }
      if (S.leads.some(x => x.lender?.ref === ref)) { toast(ref + ' is already linked to another lead.'); return; }
      handoff(l, 'linked', ref);
    } }, field('Lender Hub deal reference', h('input', { name: 'ref', placeholder: 'APP-10482', value: match ? match.ref : '', required: true })),
      h('p', { class: 'muted small' }, 'Demo references: ' + S.lender.filter(d => !S.leads.some(x => x.lender?.ref === d.ref)).map(d => d.ref + ' (' + d.name + ')').join(', ')),
      h('div', { class: 'form-actions' }, h('button', { type: 'submit', class: 'btn' }, 'Link deal'), btn('Back', () => { ui.panel = null; render(); }, 'btn btn-quiet')));
    sec.append(f);
    return sec;
  }
  if (match && !S.leads.some(x => x.lender?.ref === match.ref)) {
    sec.append(h('div', { class: 'match' },
      h('p', null, h('strong', null, 'Already in Lender Hub? '), 'Found ', h('strong', null, match.ref), ' for ' + match.name + ' (' + match.status + '). Matched on ' + (norm(match.email) === norm(l.email) ? 'email' : norm(match.phone) === norm(l.phone) ? 'mobile' : 'name') + '.'),
      h('div', { class: 'form-actions' }, btn('Link to ' + match.ref, () => handoff(l, 'linked', match.ref), 'btn'), btn('Create new application', () => { ui.panel = 'confirm'; render(); }, 'btn btn-ghost'))));
  } else {
    sec.append(h('div', { class: 'form-actions' }, btn('Create Lender Hub application', () => { ui.panel = 'confirm'; render(); }, 'btn'), btn('Link existing deal', () => { ui.panel = 'link'; render(); }, 'btn btn-ghost')));
  }
  return sec;
}
const KIND_ICON = { received: '↓', assign: '→', contact: '☎', note: '✎', stage: '▸', next: '◷', details: '✎', handoff: '⇢', lost: '×' };
function activityBlock(l) {
  return h('section', { class: 'dr-sec' }, h('h3', null, 'Activity'),
    h('ol', { class: 'timeline' }, l.activity.map(a => h('li', { class: 'k-' + a.kind },
      h('span', { class: 'ti', 'aria-hidden': 'true' }, KIND_ICON[a.kind] || '•'),
      h('div', null, h('p', null, a.text), h('p', { class: 'meta' }, who(a.by) + ' · ' + ago(a.at) + ' · ' + fullFmt.format(a.at)))))));
}

/* ---------- team view (Mia) ---------- */
function renderTeam() {
  const main = $('#main');
  const now = Date.now();
  const open = S.leads.filter(l => OPEN.has(l.stage));
  const handed = S.leads.filter(l => l.stage === 'handed');
  const week = handed.filter(l => now - l.lender.at < 7 * 24 * H);
  const tile = (n, label, cls, onclick) => h(onclick ? 'button' : 'div', { class: 'tile ' + (cls || ''), type: onclick ? 'button' : null, onclick }, h('strong', null, String(n)), h('span', null, label));
  const goBoard = (owner, overdue) => () => { S.view = 'leads'; ui.owner = owner; ui.overdue = !!overdue; commit(); };

  const attention = [];
  for (const l of open) {
    if (!l.owner) attention.push({ l, reason: 'No owner', cls: 'r-none', sort: 0 });
    else if (isOverdue(l)) attention.push({ l, reason: (l.next.type + ' overdue ' + span(now - l.next.due)), cls: 'r-over', sort: 1 });
    else if (noFirstContact(l)) attention.push({ l, reason: 'No first contact after ' + span(now - l.created), cls: 'r-over', sort: 1 });
  }
  attention.sort((a, b) => a.sort - b.sort || a.l.created - b.l.created);

  const attnList = h('ul', { class: 'attn' }, attention.length ? attention.map(({ l, reason, cls }) => h('li', null,
    h('div', { class: 'attn-main' }, h('button', { type: 'button', class: 'link', onclick: () => { ui.open = l.id; ui.panel = null; render(); } }, l.name),
      h('span', { class: 'muted' }, ' · ' + money(l.amount) + ' ' + l.purpose.toLowerCase()), h('br'),
      h('span', { class: 'reason ' + cls }, reason), l.owner ? h('span', { class: 'muted' }, ' · ' + who(l.owner) + (l.lastContact ? ', last contact ' + ago(l.lastContact.at) : '')) : null),
    !l.owner
      ? select('assign', [['', 'Assign to…'], ...activeBrokers().map(b => [b.id, b.lead ? 'Me' : b.name])], '', { 'aria-label': 'Assign ' + l.name, onchange: e => { if (e.target.value) { assign(l, e.target.value); commit('Assigned ' + l.name + ' to ' + who(e.target.value) + '.'); } } })
      : h('div', { class: 'attn-act' }, l.owner !== 'mia' ? btn('Take over', () => { assign(l, 'mia', 'taken over'); commit('You now own ' + l.name + '.'); }, 'btn btn-quiet') : null, btn('Open', () => { ui.open = l.id; ui.panel = null; render(); }, 'btn btn-ghost'))
  )) : h('li', { class: 'empty' }, 'Nothing waiting. Everyone is on top of their follow-ups.'));

  const lender = h('ul', { class: 'attn' }, handed.length ? handed.sort((a, b) => b.lender.at - a.lender.at).map(l => h('li', null,
    h('div', { class: 'attn-main' }, h('button', { type: 'button', class: 'link', onclick: () => { ui.open = l.id; ui.panel = null; render(); } }, l.name),
      h('span', { class: 'muted' }, ' · ' + money(l.amount) + ' ' + l.purpose.toLowerCase()), h('br'),
      h('span', { class: 'lender-ref' }, l.lender.ref), h('span', { class: 'muted' }, ' · ' + (l.lender.mode === 'created' ? 'created' : 'linked') + ' by ' + who(l.lender.by) + ' ' + ago(l.lender.at))),
    h('span', { class: 'muted small' }, 'Submit in Lender Hub'))) : h('li', { class: 'empty' }, 'Nothing handed off yet.'));

  const rows = activeBrokers().map(b => {
    const mine = S.leads.filter(l => l.owner === b.id);
    const o = mine.filter(l => OPEN.has(l.stage));
    const lastAct = S.leads.flatMap(l => l.activity).filter(a => a.by === b.id).reduce((m, a) => Math.max(m, a.at), 0);
    const over = o.filter(l => isOverdue(l) || noFirstContact(l)).length;
    const hand = mine.filter(l => l.lender && l.lender.by === b.id && now - l.lender.at < 7 * 24 * H).length;
    const tr = h('tr', null,
      h('th', { scope: 'row' }, h('span', { class: 'who' }, h('span', { class: avatarClass(b.id), 'aria-hidden': 'true' }, initials(b.name)), h('span', null, b.name, b.lead ? h('span', { class: 'tag' }, 'Team lead') : null, h('small', null, b.email)))),
      h('td', { class: 'num' }, String(o.length)),
      h('td', { class: 'num' }, over ? h('span', { class: 'reason r-over' }, String(over)) : '0'),
      h('td', null, lastAct ? ago(lastAct) : 'No activity yet'),
      h('td', { class: 'num' }, String(hand)),
      h('td', { class: 'row-act' }, btn('View leads', goBoard(b.id), 'btn btn-quiet'), b.lead ? null : btn('Remove', () => { ui.removing = b.id; render(); }, 'btn btn-quiet danger-text')));
    if (ui.removing !== b.id) return tr;
    const others = activeBrokers().filter(x => x.id !== b.id);
    const f = h('form', { class: 'remove-form', onsubmit: e => {
      e.preventDefault();
      const to = f.elements.to.value || null;
      for (const l of o) assign(l, to, b.name + ' removed');
      b.active = false; ui.removing = null;
      if (ui.owner === b.id) ui.owner = 'all';
      commit(b.name + ' removed. ' + (o.length ? o.length + ' open lead' + (o.length > 1 ? 's' : '') + ' moved to ' + (to ? who(to) : 'Unassigned') + '.' : ''));
    } },
      h('p', null, h('strong', null, 'Remove ' + b.name + '? '), o.length ? 'Their ' + o.length + ' open lead' + (o.length > 1 ? 's go' : ' goes') + ' to:' : 'They have no open leads.'),
      o.length ? select('to', [...others.map(x => [x.id, x.lead ? 'Me (Mia)' : x.name]), ['', 'Unassigned']], 'mia', { 'aria-label': 'Reassign leads to' }) : h('input', { type: 'hidden', name: 'to', value: '' }),
      h('button', { type: 'submit', class: 'btn btn-danger' }, 'Remove broker'), btn('Cancel', () => { ui.removing = null; render(); }, 'btn btn-quiet'),
      h('p', { class: 'muted small' }, 'Their history stays on each lead. Leads already in Lender Hub keep their original broker.'));
    return [tr, h('tr', { class: 'remove-row' }, h('td', { colspan: '6' }, f))];
  });

  const addForm = h('form', { class: 'add-broker', onsubmit: e => {
    e.preventDefault();
    const name = addForm.elements.bname.value.trim(), email = addForm.elements.bemail.value.trim();
    if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast('Add a name and a valid email.'); return; }
    if (S.brokers.some(b => b.active && b.email.toLowerCase() === email.toLowerCase())) { toast('That email is already on the team.'); return; }
    let id = norm(name).replace(/[^a-z]/g, '').slice(0, 10) || 'broker'; while (S.brokers.some(b => b.id === id)) id += '2';
    S.brokers.push({ id, name, email, active: true });
    commit(name + ' added. In the live version they get an email sign-in invite, no Lender Hub login needed.');
  } },
    field('Name', h('input', { name: 'bname', placeholder: 'Full name', required: true })),
    field('Work email', h('input', { name: 'bemail', type: 'email', placeholder: 'name@northbank.example', required: true })),
    h('button', { type: 'submit', class: 'btn' }, 'Add broker'));

  const feed = S.leads.flatMap(l => l.activity.filter(a => a.by !== 'system').map(a => ({ a, l }))).sort((x, y) => y.a.at - x.a.at).slice(0, 14);

  fill(main,
    h('div', { class: 'page-head' }, h('div', null, h('h1', null, 'Team'), h('p', { class: 'sub' }, 'Who owns what, what has been followed up, and what needs you.'))),
    h('div', { class: 'tiles' },
      tile(open.length, 'Open leads', '', goBoard('all')),
      tile(open.filter(l => !l.owner).length, 'Unassigned', open.some(l => !l.owner) ? 't-warn' : '', goBoard('none')),
      tile(open.filter(l => isOverdue(l) || noFirstContact(l)).length, 'Need follow-up', open.some(l => isOverdue(l) || noFirstContact(l)) ? 't-alert' : '', goBoard('all', true)),
      tile(week.length, 'Handed to Lender Hub, 7 days'),
      tile(handed.length, 'Lender submissions with you', handed.length ? 't-accent' : '')),
    h('div', { class: 'team-grid' },
      h('section', { class: 'card-panel' }, h('h2', null, 'Needs attention'), attnList,
        h('h2', { class: 'mt' }, 'In Lender Hub, waiting on lender submission'), lender),
      h('section', { class: 'card-panel' }, h('h2', null, 'Brokers'),
        h('div', { class: 'table-wrap' }, h('table', { class: 'brokers' },
          h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Broker'), h('th', { scope: 'col', class: 'num' }, 'Open'), h('th', { scope: 'col', class: 'num' }, 'Follow-up due'), h('th', { scope: 'col' }, 'Last activity'), h('th', { scope: 'col', class: 'num' }, 'To Lender Hub, 7d'), h('th', { scope: 'col' }, h('span', { class: 'sr' }, 'Actions')))),
          h('tbody', null, rows))),
        h('h3', { class: 'mt' }, 'Add a broker'), addForm,
        h('p', { class: 'muted small' }, 'Brokers see only their own leads and never need a Lender Hub login.'),
        h('h2', { class: 'mt' }, 'Recent activity'),
        h('ol', { class: 'feed' }, feed.map(({ a, l }) => h('li', null,
          h('span', { class: avatarClass(a.by), 'aria-hidden': 'true' }, initials(who(a.by))),
          h('p', null, h('strong', null, short(a.by)), ' on ', h('button', { type: 'button', class: 'link', onclick: () => { ui.open = l.id; ui.panel = null; render(); } }, l.name), ': ' + a.text, h('span', { class: 'meta' }, ' · ' + ago(a.at))))))))
  );
}

/* ---------- render ---------- */
function render() {
  if (!broker(S.role)?.active) S.role = 'mia';
  if (!isLead()) S.view = 'leads';
  renderHeader();
  if (S.view === 'team') renderTeam(); else renderBoard();
  renderDrawer();
}

$('#role').addEventListener('change', e => { S.role = e.target.value; ui.open = null; ui.panel = null; ui.owner = 'all'; ui.removing = null; commit('Now viewing as ' + who(S.role) + '.'); });
$('#reset').addEventListener('click', () => { S = seed(); Object.assign(ui, { open: null, panel: null, owner: 'all', q: '', overdue: false, closed: false, removing: null }); commit('Demo data reset.'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.open) { if (ui.panel) ui.panel = null; else ui.open = null; render(); } });
setInterval(() => { if (!document.querySelector('#drawer form, #main form:focus-within, #main input:focus')) render(); }, 60000);
render();
})();
