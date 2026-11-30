// Storage layer. Uses Supabase (Postgres + Storage) when SUPABASE_URL and
// SUPABASE_SERVICE_KEY are set; otherwise falls back to local files in DATA_DIR.
const fs = require('fs'), path = require('path');

const BASE = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const KEY = process.env.SUPABASE_SERVICE_KEY || '';
const BUCKET = process.env.SUPABASE_BUCKET || 'uploads';
const remote = !!(BASE && KEY);

const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
const UP = process.env.UPLOAD_DIR || path.join(DATA, 'uploads');

// ---------- Supabase helpers ----------
const sb = async (p, o = {}) => {
  const r = await fetch(BASE + p, { ...o, headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, ...o.headers } });
  if (!r.ok) throw new Error(`Supabase ${o.method || 'GET'} ${p.split('?')[0]} -> ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r;
};
const rest = (p, o) => sb('/rest/v1/' + p, o);
const JSONH = { 'Content-Type': 'application/json' };
const PUB = `${BASE}/storage/v1/object/public/${BUCKET}/`;

// ---------- Local helpers ----------
const lread = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const lwrite = (f, o) => { fs.writeFileSync(f + '.tmp', JSON.stringify(o, null, 2)); fs.renameSync(f + '.tmp', f); };
const CF = path.join(DATA, 'content.json'), EF = path.join(DATA, 'enquiries.json'), SF = path.join(DATA, 'sessions.json');
if (!remote) fs.mkdirSync(UP, { recursive: true });

module.exports = {
  remote, UP, origin: remote ? new URL(BASE).origin : null,

  // ----- site content (single JSON document) -----
  async getContent(def) {
    if (!remote) return lread(CF, def);
    const rows = await (await rest('site_content?id=eq.1&select=data')).json();
    if (rows[0] && rows[0].data) return rows[0].data;
    await this.saveContent(def); return def;
  },
  async saveContent(c) {
    if (!remote) return lwrite(CF, c);
    await rest('site_content?on_conflict=id', { method: 'POST', headers: { ...JSONH, Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify([{ id: 1, data: c }]) });
  },

  // ----- enquiries -----
  async addEnquiry(e) {
    if (!remote) { const l = lread(EF, []); l.push(e); return lwrite(EF, l); }
    await rest('enquiries', { method: 'POST', headers: JSONH, body: JSON.stringify(e) });
  },
  async listEnquiries() { // oldest -> newest (admin view reverses it)
    if (!remote) return lread(EF, []);
    const rows = await (await rest('enquiries?select=name,email,company,service,message,at&order=id.desc&limit=500')).json();
    return rows.reverse();
  },
  async countEnquiries() {
    if (!remote) return lread(EF, []).length;
    const r = await rest('enquiries?select=id&limit=1', { headers: { Prefer: 'count=exact' } });
    return Number((r.headers.get('content-range') || '').split('/')[1]) || 0;
  },

  // ----- admin sessions (keys are sha256 of the cookie id) -----
  async sessionGet(h) {
    if (!remote) return lread(SF, {})[h] || null;
    const rows = await (await rest(`sessions?id=eq.${encodeURIComponent(h)}&select=expires_at`)).json();
    return rows[0] ? Number(rows[0].expires_at) : null;
  },
  async sessionSet(h, exp) {
    if (!remote) { const s = lread(SF, {}); for (const k in s) if (s[k] < Date.now()) delete s[k]; s[h] = exp; return lwrite(SF, s); }
    await rest(`sessions?expires_at=lt.${Date.now()}`, { method: 'DELETE' }).catch(() => {});
    await rest('sessions', { method: 'POST', headers: JSONH, body: JSON.stringify({ id: h, expires_at: exp }) });
  },
  async sessionDel(h) {
    if (!remote) { const s = lread(SF, {}); delete s[h]; return lwrite(SF, s); }
    await rest(`sessions?id=eq.${encodeURIComponent(h)}`, { method: 'DELETE' });
  },

  // ----- images -----
  async putImage(name, buf, mime) {
    if (!remote) { fs.writeFileSync(path.join(UP, name), buf); return '/uploads/' + name; }
    await sb(`/storage/v1/object/${BUCKET}/${encodeURIComponent(name)}`, { method: 'POST', headers: { 'Content-Type': mime, 'Cache-Control': 'max-age=604800', 'x-upsert': 'true' }, body: buf });
    return PUB + encodeURIComponent(name);
  },
  async delImage(url) {
    try {
      if (!remote) return fs.unlinkSync(path.join(UP, path.basename(url)));
      if (url.startsWith(PUB)) await sb(`/storage/v1/object/${BUCKET}/${url.slice(PUB.length)}`, { method: 'DELETE' });
    } catch (e) { console.error('delImage:', e.message); }
  }
};
