const express = require('express');
const crypto = require('crypto');
const path = require('path');
const C = require('./config');

const app = express();
app.use(express.json({ limit: '50kb' }));

// ---------- in-memory store (resets on every redeploy/restart; demo only) ----------
const db = { bookings: [], quotes: [], settings: { cut: C.DEFAULT_CUT }, seq: 1040, qseq: 300 };
const sessions = new Map(); // token -> { role, id }

const jobById = id => C.JOBS.find(j => j.id === id);
const payout = price => Math.round(price * (100 - db.settings.cut)) / 100;
const nextId = () => 'WD-' + (++db.seq);
const clean = (v, n = 120) => String(v == null ? '' : v).trim().slice(0, n);

function dayOffset(n) {
  const d = new Date(Date.now() - 6 * 3600e3); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function seed() {
  const s = [
    ['battery', 'Uptown', 0, '10 AM to 12 PM', '2016 Honda Civic', 'open', null],
    ['brakes-front', 'Oak Cliff', 0, '2 to 4 PM', '2019 Toyota Camry', 'open', null],
    ['alternator', 'Lake Highlands', 1, '8 to 10 AM', '2014 Ford F-150', 'open', null],
    ['diag', 'Deep Ellum', 1, '12 to 2 PM', '2018 Nissan Altima', 'open', null],
    ['oil', 'Bishop Arts', 1, '4 to 6 PM', '2020 Chevy Malibu', 'claimed', 'm2'],
    ['starter', 'Garland', 0, '8 to 10 AM', '2012 Jeep Grand Cherokee', 'completed', 'm3']
  ];
  for (const [job, area, d, win, veh, status, mech] of s) {
    const j = jobById(job); const [year, make, ...model] = veh.split(' ');
    db.bookings.push({ id: nextId(), demo: true, jobId: j.id, jobName: j.name, price: j.price, year, make, model: model.join(' '),
      area, address: '(demo address)', date: dayOffset(d), window: win, name: 'Demo Customer', phone: '(214) 555-01' + String(db.seq).slice(-2),
      notes: '', status, mechanicId: mech, createdAt: new Date().toISOString(), history: [{ status: 'open', at: new Date().toISOString() }] });
  }
  db.quotes.push({ id: 'Q-' + (++db.qseq), demo: true, year: '2015', make: 'Toyota', model: 'Tacoma', area: 'North Dallas',
    issue: 'Squealing from the front right wheel when turning. (demo request)', name: 'Demo Customer', phone: '(214) 555-0199', createdAt: new Date().toISOString() });
}
seed();

// ---------- auth ----------
function login(role, id) { const t = crypto.randomBytes(24).toString('hex'); sessions.set(t, { role, id }); return t; }
function getSession(req) {
  const m = /(?:^|;\s*)sid=([a-f0-9]+)/.exec(req.headers.cookie || '');
  return m ? sessions.get(m[1]) : null;
}
const need = role => (req, res, next) => {
  const s = getSession(req);
  if (!s || s.role !== role) return res.status(401).json({ error: 'Please log in.' });
  req.s = s; next();
};
const setCookie = (res, t) => res.setHeader('Set-Cookie', `sid=${t}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`);

app.post('/api/login', (req, res) => {
  const email = clean(req.body.email).toLowerCase(), pw = clean(req.body.password), role = req.body.role;
  if (role === 'admin') {
    if (email === C.ADMIN.email && pw === C.ADMIN.password) { setCookie(res, login('admin', 'admin')); return res.json({ ok: true, name: C.ADMIN.name }); }
  } else {
    const m = C.MECHANICS.find(x => x.email === email && x.password === pw);
    if (m) { setCookie(res, login('mechanic', m.id)); return res.json({ ok: true, name: m.name }); }
  }
  res.status(401).json({ error: 'Wrong email or password.' });
});
app.post('/api/logout', (req, res) => { res.setHeader('Set-Cookie', 'sid=; Path=/; Max-Age=0'); res.json({ ok: true }); });

// ---------- public ----------
app.get('/api/config', (req, res) => res.json({ brand: C.BRAND, tagline: C.TAGLINE, city: C.CITY, deposit: C.DEPOSIT, jobs: C.JOBS, areas: C.AREAS, windows: C.WINDOWS, makes: C.MAKES, models: C.MODELS, popularWindow: C.POPULAR_WINDOW }));

app.post('/api/bookings', (req, res) => {
  const b = req.body || {}; const j = jobById(b.jobId);
  const f = { year: clean(b.year, 4), make: clean(b.make, 30), model: clean(b.model, 40), area: clean(b.area, 60), address: clean(b.address, 120),
    date: clean(b.date, 10), window: clean(b.window, 30), name: clean(b.name, 60), phone: clean(b.phone, 20), notes: clean(b.notes, 300) };
  const missing = ['year', 'make', 'model', 'area', 'date', 'window', 'name', 'phone'].filter(k => !f[k]);
  if (!j) missing.unshift('job');
  if (missing.length) return res.status(400).json({ error: 'Missing: ' + missing.join(', ') });
  if (!/^\d{4}$/.test(f.year)) return res.status(400).json({ error: 'Year should look like 2016.' });
  if (f.phone.replace(/\D/g, '').length < 10) return res.status(400).json({ error: 'Phone needs 10 digits.' });
  if (!C.WINDOWS.includes(f.window)) return res.status(400).json({ error: 'Pick a time window.' });
  const bk = { id: nextId(), demo: false, jobId: j.id, jobName: j.name, price: j.price, ...f, status: 'open', mechanicId: null,
    createdAt: new Date().toISOString(), history: [{ status: 'open', at: new Date().toISOString() }] };
  db.bookings.push(bk);
  res.json({ ok: true, id: bk.id, jobName: bk.jobName, price: bk.price, deposit: C.DEPOSIT, date: bk.date, window: bk.window, area: bk.area });
});

app.post('/api/quotes', (req, res) => {
  const b = req.body || {};
  const q = { id: 'Q-' + (++db.qseq), demo: false, year: clean(b.year, 4), make: clean(b.make, 30), model: clean(b.model, 40), area: clean(b.area, 60),
    issue: clean(b.issue, 600), name: clean(b.name, 60), phone: clean(b.phone, 20), createdAt: new Date().toISOString() };
  const missing = ['make', 'model', 'issue', 'name', 'phone'].filter(k => !q[k]);
  if (missing.length) { db.qseq--; return res.status(400).json({ error: 'Missing: ' + missing.join(', ') }); }
  db.quotes.push(q); res.json({ ok: true, id: q.id });
});

// ---------- mechanic ----------
const mechName = id => (C.MECHANICS.find(m => m.id === id) || {}).name || null;
function forMechanic(b, mine) {
  const o = { id: b.id, demo: b.demo, jobName: b.jobName, price: b.price, payout: payout(b.price), vehicle: `${b.year} ${b.make} ${b.model}`,
    area: b.area, date: b.date, window: b.window, status: b.status, notes: b.notes };
  if (mine) Object.assign(o, { name: b.name, phone: b.phone, address: b.address }); // contact only after claim
  return o;
}
app.get('/api/mechanic/jobs', need('mechanic'), (req, res) => {
  const me = req.s.id;
  res.json({ me: mechName(me), cut: db.settings.cut,
    open: db.bookings.filter(b => b.status === 'open').map(b => forMechanic(b, false)),
    mine: db.bookings.filter(b => b.mechanicId === me).map(b => forMechanic(b, true)).reverse() });
});
app.post('/api/mechanic/jobs/:id/claim', need('mechanic'), (req, res) => {
  const b = db.bookings.find(x => x.id === req.params.id);
  if (!b) return res.status(404).json({ error: 'Job not found.' });
  // Node handles one request at a time, so this check-and-set is atomic: the second claim always gets 409.
  if (b.status !== 'open' || b.mechanicId) return res.status(409).json({ error: 'Too slow, another mechanic already grabbed this one.' });
  b.status = 'claimed'; b.mechanicId = req.s.id; b.history.push({ status: 'claimed', by: req.s.id, at: new Date().toISOString() });
  res.json({ ok: true });
});
const NEXT = { claimed: 'enroute', enroute: 'completed' };
app.post('/api/mechanic/jobs/:id/status', need('mechanic'), (req, res) => {
  const b = db.bookings.find(x => x.id === req.params.id);
  if (!b || b.mechanicId !== req.s.id) return res.status(404).json({ error: 'Not your job.' });
  const to = req.body.status;
  if (NEXT[b.status] !== to) return res.status(409).json({ error: `Can't go from ${b.status} to ${to}.` });
  b.status = to; b.history.push({ status: to, by: req.s.id, at: new Date().toISOString() });
  res.json({ ok: true, status: to });
});

// ---------- admin ----------
app.get('/api/admin/overview', need('admin'), (req, res) => {
  const bk = db.bookings.slice().reverse().map(b => ({ ...b, payout: payout(b.price), platform: Math.round((b.price - payout(b.price)) * 100) / 100, mechanic: mechName(b.mechanicId) }));
  const sum = s => bk.filter(s).reduce((a, b) => a + b.price, 0);
  res.json({ cut: db.settings.cut, bookings: bk, quotes: db.quotes.slice().reverse(), mechanics: C.MECHANICS.map(m => ({ id: m.id, name: m.name, email: m.email })),
    stats: { total: bk.length, open: bk.filter(b => b.status === 'open').length, active: bk.filter(b => ['claimed', 'enroute'].includes(b.status)).length,
      completed: bk.filter(b => b.status === 'completed').length, gmvCompleted: sum(b => b.status === 'completed'),
      platformCompleted: Math.round(bk.filter(b => b.status === 'completed').reduce((a, b) => a + b.platform, 0) * 100) / 100 } });
});
app.post('/api/admin/settings', need('admin'), (req, res) => {
  const cut = Number(req.body.cut);
  if (!Number.isFinite(cut) || cut < 0 || cut > 60) return res.status(400).json({ error: 'Cut must be between 0 and 60.' });
  db.settings.cut = Math.round(cut * 10) / 10; res.json({ ok: true, cut: db.settings.cut });
});

// ---------- pages ----------
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
app.get('/healthz', (req, res) => res.send('ok'));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`${C.BRAND} demo on :${PORT}`));
