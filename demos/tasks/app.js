(() => {
'use strict';
/* Docket: a public demo of a team task manager. All data is made up and lives in memory only. */

const DAY = 864e5;
const STATUSES = [['backlog', 'Backlog'], ['todo', 'To do'], ['progress', 'In progress'], ['review', 'Review'], ['done', 'Done']];
const ST = Object.fromEntries(STATUSES);
const PRIOS = [['urgent', 'Urgent'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low'], ['none', 'No priority']];
const PR = Object.fromEntries(PRIOS);
const LABELS = { design: ['Design', 'var(--violet)'], build: ['Build', 'var(--blue)'], content: ['Content', 'var(--rose)'], client: ['Client', 'var(--orange)'], admin: ['Admin', 'var(--gray)'], bug: ['Bug', 'var(--red)'], seo: ['SEO', 'var(--teal)'] };
const PEOPLE = [
  { id: 'me', name: 'Alex Morgan', c: '#4b5bd6' },
  { id: 'priya', name: 'Priya Nair', c: '#bc4270' },
  { id: 'tom', name: 'Tom Walker', c: '#1e8580' },
  { id: 'ana', name: 'Ana Ruiz', c: '#c0612b' }
];
const person = id => PEOPLE.find(p => p.id === id);
const PROJ_STATUS = { active: ['In progress', 'var(--blue)'], risk: ['At risk', 'var(--red)'], planning: ['Planning', 'var(--gray)'], hold: ['On hold', 'var(--amber)'] };

function startOfDay(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
const today = startOfDay(Date.now());
const d = n => today + n * DAY;

function seed() {
  const projects = [
    { id: 'p1', name: 'Harbour Bakery website', c: '#4b5bd6', status: 'active', due: d(12), desc: 'Five-page site with menu, catering enquiries and a Google Business Profile refresh.' },
    { id: 'p2', name: 'Fieldline booking portal', c: '#1e8580', status: 'risk', due: d(5), desc: 'Customer portal for job bookings, technician schedules and invoice history.' },
    { id: 'p3', name: 'Studio operations', c: '#c0612b', status: 'active', due: null, desc: 'Admin, invoicing, quotes and the weekly review.' },
    { id: 'p4', name: 'Kōwhai Dental refresh', c: '#7652c2', status: 'planning', due: d(30), desc: 'Rebuild of a dated dental clinic site. Discovery stage.' }
  ];
  let n = 100;
  const t = (p, title, status, prio, who, due, labels, extra) => Object.assign({
    id: 'T' + (++n), project: p, title, status, prio, who, due, labels: labels || [], start: due != null ? due - 3 * DAY : null,
    desc: '', subs: [], activity: [{ at: Date.now() - (Math.random() * 6 + 1) * DAY, by: 'me', text: 'created this task' }], fav: false
  }, extra || {});
  const tasks = [
    t('p1', 'Homepage layout and hero copy', 'review', 'high', 'priya', d(1), ['design', 'content'], { desc: 'Two hero options for the owner to pick from. Keep the catering call to action above the fold.', subs: [{ t: 'Option A: photo-led', done: true }, { t: 'Option B: menu-led', done: true }, { t: 'Owner feedback', done: false }] }),
    t('p1', 'Menu page with dietary filters', 'progress', 'medium', 'tom', d(3), ['build'], { subs: [{ t: 'Import menu from PDF', done: true }, { t: 'Gluten-free and vegan filters', done: false }] }),
    t('p1', 'Catering enquiry form', 'todo', 'high', 'tom', d(4), ['build'], { desc: 'Event date, headcount, dietary needs. Sends to the catering inbox and the owner\'s phone.' }),
    t('p1', 'Write service area copy (North Shore)', 'todo', 'medium', 'ana', d(6), ['content', 'seo']),
    t('p1', 'Local business structured data', 'backlog', 'low', 'me', d(9), ['seo']),
    t('p1', 'Photo shoot shot list', 'done', 'medium', 'priya', d(-4), ['design']),
    t('p1', 'Launch checklist', 'backlog', 'medium', 'me', d(11), ['admin']),
    t('p2', 'Technician calendar sync is double-booking', 'progress', 'urgent', 'tom', d(-1), ['bug', 'build'], { desc: 'Two jobs land in the same slot when a booking is edited after confirmation.', subs: [{ t: 'Reproduce with test data', done: true }, { t: 'Lock slot on edit', done: false }, { t: 'Regression test', done: false }] }),
    t('p2', 'Customer invoice history page', 'review', 'high', 'me', d(0), ['build']),
    t('p2', 'Booking confirmation email template', 'todo', 'medium', 'ana', d(2), ['content']),
    t('p2', 'Access roles for office staff', 'todo', 'high', 'me', d(4), ['build']),
    t('p2', 'Client demo and sign-off', 'backlog', 'high', 'me', d(5), ['client']),
    t('p2', 'Discovery workshop notes', 'done', 'medium', 'me', d(-12), ['client']),
    t('p3', 'Send November invoices', 'todo', 'urgent', 'me', d(0), ['admin']),
    t('p3', 'Quote: landscaping company site', 'progress', 'high', 'me', d(1), ['client'], { desc: 'One-page site plus Site Care. They want it before the summer rush.' }),
    t('p3', 'Follow up October outreach replies', 'todo', 'medium', 'me', d(2), ['client']),
    t('p3', 'Weekly review', 'todo', 'low', 'me', d(4), ['admin']),
    t('p3', 'Renew hosting for three client sites', 'backlog', 'medium', 'ana', d(8), ['admin']),
    t('p3', 'Update portfolio screenshots', 'done', 'low', 'priya', d(-2), ['design']),
    t('p4', 'Audit the current site', 'progress', 'medium', 'ana', d(6), ['seo'], { subs: [{ t: 'Speed and mobile check', done: true }, { t: 'List broken booking links', done: false }] }),
    t('p4', 'Discovery call with practice manager', 'todo', 'high', 'me', d(7), ['client']),
    t('p4', 'Moodboard and type options', 'backlog', 'low', 'priya', d(14), ['design'])
  ];
  const mail = [
    { id: 'm1', from: 'Rachel (Harbour Bakery)', subj: 'Re: homepage options', snip: 'Love option B! Could the catering button be bigger, and can we add the Saturday markets times somewhere?', at: Date.now() - 0.6 * 3600e3,
      sug: { title: 'Homepage: bigger catering button + add Saturday market times', project: 'p1', who: 'priya', due: d(1), prio: 'high' } },
    { id: 'm2', from: 'Fieldline Services', subj: 'Another double booking this morning', snip: 'Hi, two techs were sent to the same address in Glenfield at 8am. Is the fix close?', at: Date.now() - 2.2 * 3600e3,
      sug: { title: 'Reply to Fieldline with fix ETA for double-booking', project: 'p2', who: 'me', due: d(0), prio: 'urgent' } },
    { id: 'm3', from: 'Accounts, Kōwhai Dental', subj: 'Deposit paid', snip: 'We have paid the discovery deposit. When can we book the call with Sarah?', at: Date.now() - 5 * 3600e3,
      sug: { title: 'Book discovery call with Kōwhai Dental practice manager', project: 'p4', who: 'me', due: d(2), prio: 'medium' } },
    { id: 'm4', from: 'Domain registrar', subj: 'Your domain renews in 14 days', snip: 'harbourbakery.example renews on the 16th. No action needed if auto-renew is on.', at: Date.now() - 26 * 3600e3,
      sug: null, note: 'No task needed. Auto-renew is on.' }
  ];
  return { projects, tasks, mail, seq: n, view: { page: 'home', project: null, tab: 'list', month: null }, open: null };
}

let S = seed();

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  if (props) for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) e.append(c instanceof Node ? c : String(c));
  return e;
}
const fill = (el, ...kids) => { el.replaceChildren(); kids.flat(Infinity).forEach(k => k != null && k !== false && el.append(k)); };
const proj = id => S.projects.find(p => p.id === id);
const task = id => S.tasks.find(t => t.id === id);
const fmtDay = new Intl.DateTimeFormat('en-NZ', { day: 'numeric', month: 'short' });
const fmtFull = new Intl.DateTimeFormat('en-NZ', { weekday: 'short', day: 'numeric', month: 'short' });
function dueText(t) {
  if (t.due == null) return '';
  const diff = Math.round((startOfDay(t.due) - today) / DAY);
  if (diff === 0) return 'Today'; if (diff === 1) return 'Tomorrow'; if (diff === -1) return 'Yesterday';
  return fmtDay.format(t.due);
}
const overdue = t => t.due != null && t.status !== 'done' && startOfDay(t.due) < today;
function ago(at) { const m = Math.round((Date.now() - at) / 6e4); if (m < 60) return m + 'm ago'; const hr = Math.round(m / 60); if (hr < 24) return hr + 'h ago'; return Math.round(hr / 24) + 'd ago'; }
const av = id => { const p = person(id); return p ? h('span', { class: 'av', style: 'background:' + p.c, title: p.name }, p.name.split(' ').map(x => x[0]).join('')) : h('span', { class: 'av', style: 'background:var(--text-4)' }, '?'); };
const stDot = s => h('span', { class: 'st' }, h('i', { style: 'background:var(--st-' + s + ')' }), ST[s]);
const label = id => h('span', { class: 'lbl', style: 'background:color-mix(in srgb,' + LABELS[id][1] + ' 14%,transparent);color:' + LABELS[id][1] }, LABELS[id][0]);
const ICON = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  me: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9a8 8 0 0 1 16 0',
  inbox: 'M3 13h5l2 3h4l2-3h5M5 4h14l2 9v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z',
  check: 'M5 12l5 5L20 7', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm10 3-5-5', star: 'M12 3l2.7 5.6 6.3.9-4.5 4.4 1 6.1L12 17l-5.5 3 1-6.1L3 9.5l6.3-.9z'
};
const icon = (n, cls) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', cls || 'ico'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', ICON[n]); s.append(p); return s; };
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200); }
function log(t, text) { t.activity.unshift({ at: Date.now(), by: 'me', text }); }

/* ---------- navigation ---------- */
function go(page, project) { S.view.page = page; S.view.project = project || null; $('#side').classList.remove('open'); render(); window.scrollTo(0, 0); }

function renderSide() {
  const mine = S.tasks.filter(t => t.who === 'me' && t.status !== 'done').length;
  const inbox = S.mail.filter(m => !m.handled).length;
  const item = (page, ic, text, count, proj) => h('button', { class: 'nav-item', 'aria-current': (S.view.page === page && (!proj || S.view.project === proj)) ? 'page' : null, onclick: () => go(page, proj) }, ic, text, count != null ? h('span', { class: 'count' + (page === 'inbox' && count ? ' hot' : '') }, count) : null);
  fill($('#side'),
    h('div', { class: 'ws' }, h('div', { class: 'ws-logo' }, 'D'), h('div', null, h('div', { class: 'ws-name' }, 'Docket'), h('div', { class: 'ws-sub' }, 'Studio workspace'))),
    h('button', { class: 'search-btn', onclick: openPalette }, h('span', null, 'Search or jump to…'), h('span', null, h('kbd', null, 'Ctrl'), ' ', h('kbd', null, 'K'))),
    item('home', icon('home'), 'Home'),
    item('mine', icon('me'), 'My tasks', mine),
    item('inbox', icon('inbox'), 'Inbox triage', inbox),
    h('div', { class: 'side-h' }, 'Projects'),
    S.projects.map(p => item('project', h('span', { class: 'dot', style: 'background:' + p.c }), p.name, S.tasks.filter(t => t.project === p.id && t.status !== 'done').length, p.id)),
    h('div', { class: 'side-foot' }, h('button', { class: 'btn sm', onclick: () => { S = seed(); toast('Demo reset'); render(); } }, 'Reset demo'))
  );
}

/* ---------- pages ---------- */
function header(title, sub, extra) {
  return [h('div', { class: 'page-h' }, h('button', { class: 'btn sm menu-btn', onclick: () => $('#side').classList.toggle('open') }, 'Menu'), h('h1', null, title), extra), sub ? h('p', { class: 'page-sub' }, sub) : null];
}

function pageHome() {
  const open = S.tasks.filter(t => t.status !== 'done');
  const mine = open.filter(t => t.who === 'me');
  const dueToday = mine.filter(t => t.due != null && startOfDay(t.due) === today);
  const late = open.filter(overdue);
  const doneWeek = S.tasks.filter(t => t.status === 'done' && t.due != null && t.due > d(-7));
  const hour = new Date().getHours();
  const hi = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const mini = t => h('div', { class: 'mini-task', onclick: () => openTask(t.id) }, chk(t), h('span', { class: 't' }, t.title), h('span', { class: 'due' + (overdue(t) ? ' over' : '') }, dueText(t)), av(t.who));
  return [
    header(hi + ', Alex', fmtFull.format(Date.now()) + '. Here\'s what needs you today.'),
    h('div', { class: 'stat-row' },
      h('div', { class: 'stat' }, h('b', null, mine.length), h('span', null, 'Open tasks assigned to you')),
      h('div', { class: 'stat' }, h('b', null, dueToday.length), h('span', null, 'Due today')),
      h('div', { class: 'stat' }, h('b', { style: late.length ? 'color:var(--red)' : '' }, late.length), h('span', null, 'Overdue across the team')),
      h('div', { class: 'stat' }, h('b', null, S.mail.filter(m => !m.handled).length), h('span', null, 'Emails to triage'))),
    h('div', { class: 'grid' },
      h('section', { class: 'card' }, h('h2', null, 'My week'), mine.sort((a, b) => (a.due ?? 9e15) - (b.due ?? 9e15)).slice(0, 7).map(mini), mine.length ? null : h('p', { class: 'empty' }, 'All clear.')),
      h('section', { class: 'card' }, h('h2', null, 'Overdue'), late.length ? late.map(mini) : h('p', { class: 'empty' }, 'Nothing overdue. Nice.')),
      h('section', { class: 'card' }, h('h2', null, 'Projects'), S.projects.map(p => {
        const all = S.tasks.filter(t => t.project === p.id); const done = all.filter(t => t.status === 'done').length;
        const pct = all.length ? Math.round(done / all.length * 100) : 0;
        return h('div', { class: 'proj-prog', onclick: () => go('project', p.id) }, h('span', { class: 'dot', style: 'background:' + p.c }), h('span', { style: 'width:170px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis' }, p.name), h('span', { class: 'bar' }, h('i', { style: 'width:' + pct + '%;background:' + p.c })), h('span', { class: 'pill' }, pct + '%'));
      }), h('p', { class: 'page-sub', style: 'margin:10px 0 0' }, doneWeek.length + ' tasks finished in the last 7 days.'))
    )
  ];
}

function chk(t) {
  return h('button', { class: 'chk' + (t.status === 'done' ? ' on' : ''), 'aria-label': t.status === 'done' ? 'Mark not done' : 'Mark done', onclick: e => { e.stopPropagation(); setStatus(t, t.status === 'done' ? 'todo' : 'done'); } }, t.status === 'done' ? icon('check') : null);
}
function setStatus(t, s) { if (t.status === s) return; log(t, 'moved this to ' + ST[s]); t.status = s; if (s === 'done') toast('Completed: ' + t.title); render(); }

function listRows(tasks, showProject) {
  return h('div', { class: 'rows' }, tasks.map(t => h('div', { class: 'row', onclick: () => openTask(t.id) },
    chk(t),
    h('span', { class: 'title' + (t.status === 'done' ? ' done' : '') }, t.title, ' ', t.labels.slice(0, 2).map(label), t.subs.length ? h('span', { class: 'sub-prog' }, ' ' + t.subs.filter(s => s.done).length + '/' + t.subs.length) : null),
    showProject ? h('span', { class: 'meta hide-sm' }, proj(t.project).name) : h('span', { class: 'hide-sm' }, stDot(t.status)),
    h('span', { class: 'prio hide-sm ' + t.prio }, PR[t.prio]),
    h('span', { class: 'meta due' + (overdue(t) ? ' over' : '') }, dueText(t)),
    av(t.who))));
}

function pageMine() {
  const mine = S.tasks.filter(t => t.who === 'me');
  const groups = [
    ['Overdue', mine.filter(overdue)],
    ['Today', mine.filter(t => !overdue(t) && t.status !== 'done' && t.due != null && startOfDay(t.due) === today)],
    ['Next 7 days', mine.filter(t => t.status !== 'done' && t.due != null && t.due > today && t.due <= d(7))],
    ['Later', mine.filter(t => t.status !== 'done' && (t.due == null || t.due > d(7)))],
    ['Done', mine.filter(t => t.status === 'done')]
  ];
  return [header('My tasks', 'Everything assigned to you, across every project.'), quickAdd(null), groups.filter(([, ts]) => ts.length).map(([name, ts]) => h('div', { class: 'group' }, h('div', { class: 'group-h' }, name, h('span', { class: 'n' }, ts.length)), listRows(ts, true)))];
}

function quickAdd(projectId) {
  const inp = h('input', { placeholder: projectId ? 'Add a task to ' + proj(projectId).name + '…' : 'Add a task for yourself…', 'aria-label': 'New task title' });
  const add = () => {
    const title = inp.value.trim(); if (!title) return;
    S.seq++; const t = { id: 'T' + S.seq, project: projectId || 'p3', title, status: 'todo', prio: 'none', who: 'me', due: d(2), start: d(0), labels: [], desc: '', subs: [], activity: [{ at: Date.now(), by: 'me', text: 'created this task' }] };
    S.tasks.unshift(t); toast('Task added'); render();
  };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  return h('div', { class: 'quick' }, inp, h('button', { class: 'btn primary', onclick: add }, 'Add task'));
}

function pageProject() {
  const p = proj(S.view.project); const ts = S.tasks.filter(t => t.project === p.id);
  const tab = S.view.tab;
  const tabs = [['list', 'List'], ['board', 'Board'], ['calendar', 'Calendar'], ['timeline', 'Timeline']];
  const st = PROJ_STATUS[p.status];
  return [
    header(p.name, null, [h('span', { class: 'pill', style: 'color:' + st[1] + ';background:color-mix(in srgb,' + st[1] + ' 12%,transparent)' }, st[0]), p.due ? h('span', { class: 'pill' }, 'Due ' + fmtDay.format(p.due)) : null]),
    h('p', { class: 'page-sub' }, p.desc),
    h('div', { class: 'tabs', role: 'tablist' }, tabs.map(([id, name]) => h('button', { class: 'tab', role: 'tab', 'aria-selected': String(tab === id), onclick: () => { S.view.tab = id; render(); } }, name))),
    tab === 'list' ? [quickAdd(p.id), STATUSES.map(([s, name]) => { const g = ts.filter(t => t.status === s); return g.length ? h('div', { class: 'group' }, h('div', { class: 'group-h' }, stDot(s), h('span', { class: 'n' }, g.length)), listRows(g, false)) : null; })] :
    tab === 'board' ? board(ts) : tab === 'calendar' ? calendar(ts) : timeline(ts)
  ];
}

function board(ts) {
  let dragId = null;
  return h('div', { class: 'board' }, STATUSES.map(([s, name]) => {
    const items = ts.filter(t => t.status === s);
    const col = h('div', { class: 'col', ondragover: e => { e.preventDefault(); col.classList.add('over'); }, ondragleave: () => col.classList.remove('over'),
      ondrop: e => { e.preventDefault(); col.classList.remove('over'); const t = task(dragId || e.dataTransfer.getData('text/plain')); if (t) setStatus(t, s); } },
      h('div', { class: 'col-h' }, h('i', { class: 'dot', style: 'background:var(--st-' + s + ');border-radius:50%' }), name, h('span', { class: 'n' }, items.length)),
      items.map(t => h('div', { class: 'kcard', draggable: 'true', ondragstart: e => { dragId = t.id; e.dataTransfer.setData('text/plain', t.id); e.currentTarget.classList.add('dragging'); }, ondragend: e => e.currentTarget.classList.remove('dragging'), onclick: () => openTask(t.id) },
        h('div', null, t.labels.map(label)), h('div', null, t.title),
        h('div', { class: 'k-foot' }, h('span', { class: 'prio ' + t.prio }, PR[t.prio]), t.due != null ? h('span', { class: 'due' + (overdue(t) ? ' over' : '') }, dueText(t)) : null, t.subs.length ? h('span', { class: 'sub-prog' }, t.subs.filter(x => x.done).length + '/' + t.subs.length) : null, av(t.who)))));
    return col;
  }));
}

function calendar(ts) {
  const m = S.view.month ?? (() => { const x = new Date(today); return new Date(x.getFullYear(), x.getMonth(), 1).getTime(); })();
  const first = new Date(m); const startDow = (first.getDay() + 6) % 7;
  const gridStart = m - startDow * DAY;
  const days = []; for (let i = 0; i < 42; i++) days.push(startOfDay(gridStart + i * DAY + 3600e3 * 3));
  const shift = n => { const x = new Date(m); S.view.month = new Date(x.getFullYear(), x.getMonth() + n, 1).getTime(); render(); };
  return [
    h('div', { class: 'cal-h' }, h('button', { class: 'btn sm', onclick: () => shift(-1), 'aria-label': 'Previous month' }, '‹'), h('b', null, new Intl.DateTimeFormat('en-NZ', { month: 'long', year: 'numeric' }).format(m)), h('button', { class: 'btn sm', onclick: () => shift(1), 'aria-label': 'Next month' }, '›'), h('button', { class: 'btn sm', onclick: () => { S.view.month = null; render(); } }, 'Today')),
    h('div', { class: 'cal' }, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(x => h('div', { class: 'dh' }, x)),
      days.map(day => h('div', { class: 'day' + (new Date(day).getMonth() !== first.getMonth() ? ' out' : '') + (day === today ? ' today' : '') },
        h('span', { class: 'dn' }, new Date(day).getDate()),
        ts.filter(t => t.due != null && startOfDay(t.due) === day).map(t => h('button', { class: 'ev', style: 'background:' + (t.status === 'done' ? 'var(--st-done)' : proj(t.project).c), onclick: () => openTask(t.id), title: t.title }, t.title)))))
  ];
}

function timeline(ts) {
  const from = d(-7), span = 28;
  const pct = t => ((startOfDay(t) - from) / DAY) / span * 100;
  const dated = ts.filter(t => t.due != null).sort((a, b) => a.start - b.start);
  return h('div', { class: 'tl' },
    h('div', { class: 'tl-head' }, h('div', { style: 'padding:6px 10px' }, 'Task'), h('div', { class: 'tl-days', style: 'grid-template-columns:repeat(' + span + ',1fr)' }, Array.from({ length: span }, (_, i) => { const x = new Date(from + i * DAY); return h('span', { style: x.getDay() === 1 ? 'color:var(--text)' : '' }, x.getDay() === 1 || i === 0 ? fmtDay.format(x) : x.getDate()); }))),
    dated.map(t => {
      const l = Math.max(0, pct(t.start)), r = Math.min(100, pct(t.due) + 100 / span);
      return h('div', { class: 'tl-row' }, h('div', { class: 'tl-name', onclick: () => openTask(t.id) }, t.title),
        h('div', { class: 'tl-track' }, h('div', { class: 'tl-today', style: 'left:' + pct(today) + '%' }), r > 0 && l < 100 ? h('div', { class: 'tl-bar', style: 'left:' + l + '%;width:' + Math.max(2, r - l) + '%;background:' + (t.status === 'done' ? 'var(--st-done)' : overdue(t) ? 'var(--red)' : proj(t.project).c), onclick: () => openTask(t.id) }, ST[t.status]) : null));
    }));
}

function pageInbox() {
  const pending = S.mail.filter(m => !m.handled);
  return [
    header('Inbox triage', 'New client emails are read and turned into suggested tasks. Accept, tweak or dismiss each one. (In the real app this runs on a connected mailbox; here the emails are made up.)'),
    h('div', { class: 'mail' },
      h('div', null, S.mail.map(m => h('article', { class: 'mail-item' + (m.handled ? ' gone' : '') },
        h('div', { class: 'mail-top' }, h('span', { class: 'mail-from' }, m.from), h('span', { class: 'mail-time' }, ago(m.at))),
        h('div', { class: 'mail-subj' }, m.subj), h('p', { class: 'mail-snip' }, m.snip),
        m.handled ? h('p', { class: 'mail-done' }, m.handled) :
        m.sug ? h('div', { class: 'suggest' }, h('span', { class: 'ai' }, 'Suggested task'), h('span', { class: 's-t' }, m.sug.title),
          h('button', { class: 'btn primary sm', onclick: () => accept(m) }, 'Create task'), h('button', { class: 'btn sm', onclick: () => { m.handled = 'Dismissed'; render(); } }, 'Dismiss'),
          h('span', { class: 's-m' }, proj(m.sug.project).name + ' · ' + person(m.sug.who).name + ' · due ' + dueText({ due: m.sug.due }) + ' · ' + PR[m.sug.prio]))
        : h('div', { class: 'suggest' }, h('span', { class: 'ai' }, 'Triage'), h('span', { class: 's-t' }, m.note), h('button', { class: 'btn sm', onclick: () => { m.handled = 'Archived'; render(); } }, 'Archive'))))),
      h('aside', { class: 'card' }, h('h2', null, 'How triage works'),
        h('p', { class: 'page-sub', style: 'margin-bottom:8px' }, 'Each email is matched to a project by sender and content, then summarised into one clear action with an owner, due date and priority.'),
        h('p', { class: 'page-sub', style: 'margin-bottom:0' }, pending.length ? pending.length + ' email' + (pending.length > 1 ? 's' : '') + ' left to triage.' : 'Inbox zero.')))
  ];
}
function accept(m) {
  S.seq++; const s = m.sug;
  const t = { id: 'T' + S.seq, project: s.project, title: s.title, status: 'todo', prio: s.prio, who: s.who, due: s.due, start: s.due - 2 * DAY, labels: ['client'], desc: 'From email: "' + m.subj + '" (' + m.from + ').\n\n' + m.snip, subs: [], activity: [{ at: Date.now(), by: 'me', text: 'created this task from an email' }] };
  S.tasks.unshift(t); m.handled = 'Task created: ' + s.title; toast('Task created in ' + proj(s.project).name); render();
}

/* ---------- task drawer ---------- */
function openTask(id) { S.open = id; renderDrawer(); }
function closeTask() { S.open = null; renderDrawer(); }
function renderDrawer() {
  const dr = $('#drawer'); const t = S.open && task(S.open);
  document.querySelector('.scrim')?.remove();
  if (!t) { dr.hidden = true; return; }
  dr.hidden = false;
  const scrim = h('div', { class: 'scrim', onclick: closeTask }); document.body.append(scrim);
  const sel = (opts, val, on) => { const s = h('select', { onchange: e => on(e.target.value) }); opts.forEach(([v, l]) => s.append(h('option', { value: v }, l))); s.value = val; return s; };
  const subIn = h('input', { placeholder: 'Add a subtask…', 'aria-label': 'New subtask' });
  const addSub = () => { const v = subIn.value.trim(); if (!v) return; t.subs.push({ t: v, done: false }); log(t, 'added subtask "' + v + '"'); renderDrawer(); render(false); };
  subIn.addEventListener('keydown', e => { if (e.key === 'Enter') addSub(); });
  const cIn = h('input', { placeholder: 'Write a comment…', 'aria-label': 'Comment' });
  const addC = () => { const v = cIn.value.trim(); if (!v) return; log(t, 'commented: ' + v); renderDrawer(); };
  cIn.addEventListener('keydown', e => { if (e.key === 'Enter') addC(); });
  const title = h('input', { class: 'dr-title', value: t.title, 'aria-label': 'Task title', onchange: e => { t.title = e.target.value; log(t, 'renamed this task'); render(false); } });
  fill(dr,
    h('div', { class: 'dr-h' }, h('span', { class: 'dot', style: 'background:' + proj(t.project).c }), proj(t.project).name, ' · ', t.id, h('button', { class: 'btn sm x', onclick: closeTask }, 'Close')),
    h('div', { class: 'dr-b' },
      title,
      h('dl', { class: 'props' },
        h('dt', null, 'Status'), h('dd', null, sel(STATUSES, t.status, v => { setStatus(t, v); renderDrawer(); })),
        h('dt', null, 'Assignee'), h('dd', null, sel(PEOPLE.map(p => [p.id, p.name]), t.who, v => { t.who = v; log(t, 'assigned this to ' + person(v).name); render(false); renderDrawer(); })),
        h('dt', null, 'Priority'), h('dd', null, sel(PRIOS, t.prio, v => { t.prio = v; log(t, 'set priority to ' + PR[v]); render(false); renderDrawer(); })),
        h('dt', null, 'Due date'), h('dd', null, h('input', { type: 'date', value: t.due != null ? new Date(t.due - new Date(t.due).getTimezoneOffset() * 6e4).toISOString().slice(0, 10) : '', onchange: e => { const [y, mo, da] = e.target.value.split('-').map(Number); t.due = e.target.value ? new Date(y, mo - 1, da).getTime() : null; if (t.due != null && (t.start == null || t.start > t.due)) t.start = t.due - 2 * DAY; log(t, 'changed the due date'); render(false); renderDrawer(); } })),
        h('dt', null, 'Labels'), h('dd', null, t.labels.length ? t.labels.map(label) : h('span', { class: 'meta' }, 'None'))),
      h('div', { class: 'dr-sec' }, h('h3', null, 'Description'), h('textarea', { class: 'desc', placeholder: 'Add more detail…', onchange: e => { t.desc = e.target.value; } }, t.desc)),
      h('div', { class: 'dr-sec' }, h('h3', null, 'Subtasks ' + (t.subs.length ? t.subs.filter(s => s.done).length + '/' + t.subs.length : '')),
        t.subs.map(s => h('div', { class: 'sub' + (s.done ? ' done' : '') }, h('button', { class: 'chk' + (s.done ? ' on' : ''), 'aria-label': 'Toggle subtask', onclick: () => { s.done = !s.done; renderDrawer(); render(false); } }, s.done ? icon('check') : null), h('span', null, s.t))),
        h('div', { class: 'add-sub' }, subIn, h('button', { class: 'btn sm', onclick: addSub }, 'Add'))),
      h('div', { class: 'dr-sec' }, h('h3', null, 'Activity'),
        h('div', { class: 'comment' }, cIn, h('button', { class: 'btn sm primary', onclick: addC }, 'Comment')),
        t.activity.map(a => h('div', { class: 'act' }, av(a.by), h('div', null, h('b', null, person(a.by).name.split(' ')[0]), ' ', a.text, h('div', { class: 'w' }, ago(a.at))))))));
  title.focus();
}

/* ---------- command palette ---------- */
function openPalette() {
  const wrap = $('#palette'); wrap.hidden = false;
  const inp = h('input', { placeholder: 'Search tasks, projects and pages…', 'aria-label': 'Search' });
  const list = h('div', { class: 'pal-list', role: 'listbox' });
  let idx = 0, items = [];
  const close = () => { wrap.hidden = true; fill(wrap); };
  const draw = () => {
    const q = inp.value.trim().toLowerCase();
    const pages = [['Home', () => go('home')], ['My tasks', () => go('mine')], ['Inbox triage', () => go('inbox')]].map(([n, f]) => ({ label: n, kind: 'Page', run: f }));
    const ps = S.projects.map(p => ({ label: p.name, kind: 'Project', run: () => go('project', p.id) }));
    const ts = S.tasks.map(t => ({ label: t.title, kind: proj(t.project).name, run: () => openTask(t.id) }));
    items = [...pages, ...ps, ...ts].filter(i => !q || i.label.toLowerCase().includes(q)).slice(0, 12);
    idx = Math.min(idx, Math.max(0, items.length - 1));
    fill(list, items.length ? items.map((it, i) => h('button', { class: 'pal-item', role: 'option', 'aria-selected': String(i === idx), onclick: () => { close(); it.run(); } }, it.label, h('span', { class: 'k' }, it.kind))) : h('p', { class: 'empty', style: 'padding:10px' }, 'No matches'));
  };
  inp.addEventListener('input', () => { idx = 0; draw(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { idx = Math.min(items.length - 1, idx + 1); draw(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { idx = Math.max(0, idx - 1); draw(); e.preventDefault(); }
    else if (e.key === 'Enter' && items[idx]) { const it = items[idx]; close(); it.run(); }
    else if (e.key === 'Escape') close();
  });
  fill(wrap, h('div', { class: 'palette', role: 'dialog', 'aria-label': 'Command palette' }, inp, list));
  wrap.onclick = e => { if (e.target === wrap) close(); };
  draw(); inp.focus();
}

/* ---------- render ---------- */
function render(withDrawer = true) {
  renderSide();
  const page = S.view.page;
  fill($('#main'), page === 'home' ? pageHome() : page === 'mine' ? pageMine() : page === 'inbox' ? pageInbox() : pageProject());
  if (withDrawer && S.open) renderDrawer();
}
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#palette').hidden ? openPalette() : ($('#palette').hidden = true); }
  else if (e.key === 'Escape' && S.open) closeTask();
});
render();
})();
