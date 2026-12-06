const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => '$' + (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function api(url, body) {
  const r = await fetch(url, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || 'Something went wrong.'); e.status = r.status; throw e; }
  return j;
}
function toast(msg, bad) { $$('.toast').forEach(t => t.remove()); const t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : ''); t.textContent = msg; t.setAttribute('role', 'status'); document.body.appendChild(t); setTimeout(() => t.remove(), 3200); }
const fmtDate = d => { if (!d) return ''; const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };
const WRENCH = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>';
// inline SVG job icons (no photos, no people)
const ICONS = {
  diag: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
  oil: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  battery: '<rect x="2" y="7" width="18" height="11" rx="2"/><path d="M22 11v3M7 12.5h4M9 10.5v4"/>',
  'brakes-front': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
  'brakes-rotors': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><circle cx="12" cy="6.5" r=".8"/><circle cx="17.5" cy="12" r=".8"/><circle cx="12" cy="17.5" r=".8"/><circle cx="6.5" cy="12" r=".8"/>',
  alternator: '<circle cx="12" cy="12" r="9"/><path d="M13 6l-4 7h4l-1 5 4-7h-4z"/>',
  starter: '<path d="M12 3v8"/><path d="M6.5 6.5a8 8 0 1 0 11 0"/>',
  belt: '<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="7" cy="12" r="1.5"/><circle cx="17" cy="12" r="1.5"/>',
  plugs: '<path d="M9 2v5M15 2v5M7 7h10v4a5 5 0 0 1-10 0z"/><path d="M12 16v5"/>',
  thermostat: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/>',
  waterpump: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  radiator: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 5v14M12 5v14M16 5v14"/>',
  ac: '<path d="M12 2v20M4 7l16 10M20 7L4 17"/>',
  inspection: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 12l2 2 4-4"/>'
};
const icon = id => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[id] || ICONS.diag}</svg>`;
async function brand() {
  const c = await api('/api/config');
  $$('[data-brand]').forEach(e => e.textContent = c.brand);
  $$('.logo .mark').forEach(e => e.innerHTML = WRENCH);
  document.title = document.title.replace('BRAND', c.brand);
  return c;
}
// gentle scroll reveal (CSS turns it off for reduced motion)
function reveal() {
  const els = $$('.rv:not(.in)');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return els.forEach(e => e.classList.add('in'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -30px 0px' });
  els.forEach(e => io.observe(e));
}

function vinCheck(v) {
  const s = String(v || '').replace(/[\s-]/g, '').toUpperCase();
  if (!s) return '';
  if (s.length !== 17 || /[IOQ]/.test(s) || /[^A-HJ-NPR-Z0-9]/.test(s)) return 'VIN is 17 characters, with no I, O or Q.';
  return '';
}
function mileCheck(v) {
  if (!String(v || '').trim()) return '';
  if (!/^\d{1,7}$/.test(String(v).replace(/,/g, ''))) return 'Mileage should be a number.';
  return '';
}
function vehicleLabel(v) { return [v.year, v.make, v.model].filter(Boolean).join(' '); }
function vehicleBits(v) {
  const bits = [];
  if (v.engine) bits.push(v.engine);
  if (v.trim) bits.push(v.trim);
  if (v.mileage) bits.push(Number(String(v.mileage).replace(/,/g, '')).toLocaleString('en-US') + ' mi');
  if (v.vin) bits.push('VIN ' + v.vin);
  return bits;
}
