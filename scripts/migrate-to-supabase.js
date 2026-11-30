// One-time: copy local data/ (content.json, uploads, enquiries) into Supabase.
// Usage: node --env-file=.env scripts/migrate-to-supabase.js [--force]
const fs = require('fs'), path = require('path');
const store = require('../store');
if (!store.remote) { console.error('Set SUPABASE_URL and SUPABASE_SERVICE_KEY in .env first.'); process.exit(1); }
const DATA = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const read = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.avif': 'image/avif' };

(async () => {
  const local = read(path.join(DATA, 'content.json'), null);
  if (!local) { console.log('No local content.json - nothing to migrate.'); return; }
  const existing = await store.getContent(null).catch(() => null);
  if (existing && existing.images && Object.keys(existing.images).length && !process.argv.includes('--force')) {
    console.log('Supabase already has content with images. Re-run with --force to overwrite.'); return;
  }
  for (const [slot, url] of Object.entries(local.images || {})) {
    if (!url.startsWith('/uploads/')) continue;
    const file = path.join(DATA, 'uploads', path.basename(url));
    if (!fs.existsSync(file)) { console.warn('missing file, dropping slot', slot, file); delete local.images[slot]; continue; }
    local.images[slot] = await store.putImage(path.basename(url), fs.readFileSync(file), mime[path.extname(file).toLowerCase()] || 'application/octet-stream');
    console.log('uploaded', slot);
  }
  await store.saveContent(local); console.log('content saved');
  const enq = read(path.join(DATA, 'enquiries.json'), []);
  for (const e of enq) await store.addEnquiry(e);
  console.log('enquiries imported:', enq.length);
})().catch(e => { console.error(e.message); process.exit(1); });
