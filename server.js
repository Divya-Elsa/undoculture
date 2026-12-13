const express = require('express'), multer = require('multer'), path = require('path'), crypto = require('crypto'), fs = require('fs'), os = require('os');
const V = require('./views');
const store = require('./store');
const PROD = process.env.NODE_ENV === 'production';
const PASS = process.env.ADMIN_PASSWORD || (PROD ? '' : 'admin123');
const SECRET = process.env.SESSION_SECRET || (PROD ? '' : 'change-me');
if (PROD && (!PASS || !SECRET || SECRET === 'change-me')) { console.error('Set ADMIN_PASSWORD and a strong SESSION_SECRET in production.'); process.exit(1); }
if (PROD && !store.remote) console.warn('WARNING: no Supabase configured - uploads and content are stored on local disk and may be lost on redeploy.');
const helmet = require('helmet'), rateLimit = require('express-rate-limit');

// Project descriptions: paragraphs are separated by a blank line. The first one
// sits above the photo carousel, the rest below it. Editable in /admin.
const DESCRIPTIONS = {
  'between-buns': `Between Buns is a burger brand built around a simple truth: the best part is what happens in the middle. We created an identity that feels as bold and generous as the food itself, with a punchy logo, a warm colour palette drawn from toasted buns, melted cheese and flame-grilled patties, and a playful voice that never takes itself too seriously.

The identity carries across packaging, menus, signage and social media, so every touchpoint has the same bite. From wrappers and takeaway bags to launch posts and in-store graphics, the system is easy to spot and hard to forget: a brand that makes you hungry before you have even read the menu.`,
  'the-better-brownies': `The Better Brownies set out to turn an everyday treat into something worth celebrating. We shaped an identity around that promise, with rich chocolate tones, friendly typography and a tone of voice that is warm, confident and just a little indulgent.

The system extends across boxes, labels, stickers and social content, designed to look as good on a shelf as it does in an unboxing video. Every piece keeps the product at the centre and turns a simple box of brownies into something people want to gift, share and come back for.`,
  'kopi-sippio': `Kopi Sippio is a coffee brand made for slow sips and good conversation. We built its identity around the everyday ritual of coffee, pairing an expressive logotype with an earthy palette inspired by roasted beans and creamy milk to capture its relaxed, welcoming character.

From cups, sleeves and packaging to menu boards and social media, the visual language creates a consistent and inviting experience at every touchpoint. The result is a brand that feels familiar from the very first visit and gives regulars something to recognise and return to.`
};
const DEFAULT_CONTENT = {
  images: {}, stats: {},
  projects: [
    { slug: 'between-buns', title: 'Between Buns', description: DESCRIPTIONS['between-buns'] },
    { slug: 'the-better-brownies', title: 'The Better Brownies', description: DESCRIPTIONS['the-better-brownies'] },
    { slug: 'kopi-sippio', title: 'Kopi Sippio', description: DESCRIPTIONS['kopi-sippio'] }
  ]
};
// Bring stored content up to the current shape. Safe to run on every start.
const PLACEHOLDER = /lorem ipsum|^project description goes here\.?$/i;
const migrate = c => {
  c.images = c.images || {}; c.stats = c.stats || {}; c.projects = c.projects || [];
  for (const p of c.projects) {
    if (!Array.isArray(p.photos)) { // carousel photos used to be four fixed image slots
      p.photos = [1, 2, 3, 4].map(i => c.images[`p-${p.slug}-${i}`]).filter(Boolean);
      [1, 2, 3, 4].forEach(i => delete c.images[`p-${p.slug}-${i}`]);
    }
    if (DESCRIPTIONS[p.slug] && (!p.description || PLACEHOLDER.test(p.description.trim()))) p.description = DESCRIPTIONS[p.slug];
  }
  // The poster gallery starts out showing the Design Studio "Graphic Designs" images (linked, not copied).
  if (!Array.isArray(c.posters)) c.posters = [1, 2, 3, 4].map(i => ({ slot: `design-graphic-${i}` }));
  c.categories ??= [
    { id: 'branding', name: 'Branding Projects', type: 'projects' },
    { id: 'posters', name: 'Posters', type: 'images' },
    { id: 'logos', name: 'Logos', type: 'logos', items: [] },
    { id: 'animations', name: 'Animations', type: 'videos', items: [] }
  ];
  for (const p of c.projects) p.category ??= 'branding';
  return c;
};
let content = DEFAULT_CONTENT;
const save = () => store.saveContent(content);
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'project';
const ah = fn => (q, r, n) => Promise.resolve(fn(q, r, n)).catch(n); // async handler -> express error handler

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({
  contentSecurityPolicy: { directives: {
    defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    fontSrc: ["'self'", 'https://fonts.gstatic.com'], imgSrc: ["'self'", 'data:', 'blob:', ...(store.origin ? [store.origin] : [])], mediaSrc: ["'self'", 'blob:', ...(store.origin ? [store.origin] : [])], formAction: ["'self'"], frameAncestors: ["'none'"], objectSrc: ["'none'"], upgradeInsecureRequests: PROD ? [] : null
  } },
  referrerPolicy: { policy: 'same-origin' },
  hsts: PROD ? undefined : false
}));
if (PROD) app.use((q, r, n) => q.secure || /^(localhost|127.0.0.1)(:|$)/.test(q.headers.host) ? n() : r.redirect(301, 'https://' + q.headers.host + q.originalUrl));
// CSRF: reject cross-site state-changing requests
app.use((q, r, n) => {
  if (q.method !== 'POST') return n();
  const sf = q.headers['sec-fetch-site'];
  if (sf === 'same-origin') return n();
  if (sf) return r.status(403).send('Forbidden');
  const o = q.headers.origin || q.headers.referer;
  try { if (new URL(o).host === q.headers.host) return n(); } catch {}
  r.status(403).send('Forbidden');
});
app.use(express.urlencoded({ extended: false, limit: '50kb' }));
if (!store.remote) app.use('/uploads', express.static(store.UP, { maxAge: '7d', setHeaders: r => { r.setHeader('Content-Security-Policy', "sandbox; default-src 'none'; style-src 'unsafe-inline'"); r.setHeader('X-Content-Type-Options', 'nosniff'); } }));
app.use(express.static(path.join(__dirname, 'public')));
const html = (res, s) => res.type('html').send(s);

// public pages
app.get('/', (q, r) => html(r, V.home(content)));
app.get('/about', (q, r) => html(r, V.about(content)));
app.get('/projects', (q, r) => html(r, V.projects(content)));
app.get('/projects/:s', (q, r) => { const p = content.projects.find(x => x.slug === q.params.s); p ? html(r, V.project(content, p)) : r.status(404).send(V.notFound()); });
app.get('/departments/design', (q, r) => html(r, V.design(content)));
app.get('/departments/marketing', (q, r) => html(r, V.marketing(content)));
app.get('/departments/:k', (q, r) => { const d = V.DEPTS.find(x => x.k === q.params.k); d ? html(r, V.soon(d)) : r.status(404).send(V.notFound()); });
const lim = (windowMs, max) => rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, handler: (q, r) => q.path === '/contact' ? r.redirect('/?err=1#contact') : r.status(429).send('Too many attempts. Try again later.') });
const str = (v, n) => typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim().slice(0, n) : '';
app.post('/contact', lim(15 * 60 * 1000, 5), ah(async (q, r) => {
  const b = q.body;
  if (b.website) return r.redirect('/?sent=1#contact'); // honeypot
  const name = str(b.name, 100), email = str(b.email, 200), message = str(b.message, 3000);
  if (!name || !message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return r.redirect('/?err=1#contact');
  if (await store.countEnquiries() >= 5000) return r.redirect('/?err=1#contact');
  await store.addEnquiry({ name, email, company: str(b.company, 100), service: str(b.service, 100), message, at: new Date().toISOString().slice(0, 16).replace('T', ' ') });
  r.redirect('/?sent=1#contact');
}));

// admin auth (random session id in an HttpOnly cookie; only its hash is stored)
const cache = new Map(); // sha256(id) -> expiry (read-through cache over the store)
const sid = id => crypto.createHash('sha256').update(id).digest('hex');
const TTL = 7 * 24 * 3600 * 1000;
const cookieId = q => ((q.headers.cookie || '').split(/;\s*/).find(c => c.startsWith('uc_admin=')) || '').slice(9);
const authed = async q => {
  const id = cookieId(q); if (!id) return false;
  const h = sid(id); let x = cache.get(h);
  if (x === undefined) { x = await store.sessionGet(h); if (x) cache.set(h, x); }
  if (!x) return false;
  if (x < Date.now()) { cache.delete(h); store.sessionDel(h).catch(() => {}); return false; }
  return true;
};
const eq = (a, b) => { const h = x => crypto.createHmac('sha256', SECRET).update(String(x)).digest(); return crypto.timingSafeEqual(h(a), h(b)); };
const cookieFlags = `HttpOnly; SameSite=Strict; Path=/${PROD ? '; Secure' : ''}`;
const guard = ah(async (q, r, n) => (await authed(q)) ? n() : r.redirect('/admin'));
app.get('/admin', ah(async (q, r) => html(r, (await authed(q)) ? V.admin(content, await store.listEnquiries(), q.query) : V.adminLogin(q.query.e))));
app.post('/admin/login', lim(15 * 60 * 1000, 10), ah(async (q, r) => {
  if (!eq(str(q.body.password, 200), PASS)) return r.redirect('/admin?e=1');
  const id = crypto.randomBytes(32).toString('hex'), exp = Date.now() + TTL;
  await store.sessionSet(sid(id), exp); cache.set(sid(id), exp);
  r.setHeader('Set-Cookie', `uc_admin=${id}; ${cookieFlags}; Max-Age=604800`); r.redirect('/admin');
}));
app.post('/admin/logout', ah(async (q, r) => {
  const id = cookieId(q); if (id) { cache.delete(sid(id)); await store.sessionDel(sid(id)).catch(() => {}); }
  r.setHeader('Set-Cookie', `uc_admin=; ${cookieFlags}; Max-Age=0`); r.redirect('/admin');
}));

// The whole admin page is one form saved by one Update button. Files are spooled
// to a temp folder, then sent one at a time to Supabase Storage / local disk.
const MAX_FILES = 40, MAX_MB = 15;
const upload = multer({
  dest: path.join(os.tmpdir(), 'undoculture-uploads'),
  limits: { fileSize: MAX_MB * 1024 * 1024, files: MAX_FILES, fields: 2000, fieldSize: 64 * 1024 },
  fileFilter: (q, f, cb) => {
    const video = content.categories.some(g => g.type === 'videos' && f.fieldname === 'gallery:' + g.id);
    const ok = video ? /^video\/(mp4|webm)$/.test(f.mimetype) : /^image\/(png|jpe?g|webp|gif|svg\+xml|avif)$/.test(f.mimetype);
    if (!ok) q.skipped = (q.skipped || 0) + 1;
    cb(null, ok);
  }
}).any();
const receive = (q, r, n) => upload(q, r, e => e ? r.redirect('/admin?err=' + ({ LIMIT_FILE_SIZE: 'size', LIMIT_FILE_COUNT: 'count' }[e.code] || 'upload')) : n());
const urlsOf = c => new Set([...Object.values(c.images), ...c.projects.flatMap(p => p.photos), ...c.categories.flatMap(g => g.items || []), ...c.posters.map(x => x.url).filter(Boolean)]);
const posterKey = x => x.slot ? 'slot:' + x.slot : x.url;

app.post('/admin/save', guard, receive, ah(async (q, r) => {
  const b = q.body || {}, files = q.files || [], made = [], flags = [];
  const list = k => [].concat(b[k] ?? []).filter(v => typeof v === 'string');
  const filesFor = k => files.filter(f => f.fieldname === k);
  const put = async (prefix, f) => {
    const ext = f.mimetype.startsWith("video/") ? "." + f.mimetype.slice(6) : (path.extname(f.originalname).toLowerCase().match(/^\.[a-z0-9]{1,5}$/) || [''])[0];
    const url = await store.putImage(`${prefix}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`, await fs.promises.readFile(f.path), f.mimetype);
    made.push(url); return url;
  };
  const next = structuredClone(content);
  try {
    ['clients', 'campaigns', 'roi', 'audience'].forEach(k => { if (typeof b[k] === 'string') next.stats[k] = str(b[k], 20); });

    const name = str(b.category_name, 60);
    if (name && ['projects', 'images', 'logos', 'videos'].includes(b.category_type)) {
      if (next.categories.some(g => g.name.toLowerCase() === name.toLowerCase() || g.id === name.toLowerCase())) {
        flags.push('duplicate=1');
      } else {
        next.categories.push({ id: crypto.randomUUID(), name, type: b.category_type, items: [] });
      }
    }
    for (const g of next.categories) {
      if (g.type === 'projects' || g.id === 'posters') continue;
      const remove = new Set(list('remove:' + g.id));
      g.items = g.items.filter(u => !remove.has(u));
      for (const f of filesFor('gallery:' + g.id)) g.items.push(await put('gallery', f));
    }
    // projects: delete, then edit what is left
    const gone = new Set(list('delproject'));
    next.projects = next.projects.filter(p => !gone.has(p.slug));
    gone.forEach(s => delete next.images[`p-${s}-cover`]);
    for (const p of next.projects) {
      if (typeof b['title:' + p.slug] === 'string') p.title = str(b['title:' + p.slug], 100) || p.title;
      if (typeof b['desc:' + p.slug] === 'string') p.description = str(b['desc:' + p.slug], 3000);
      const rm = new Set(list('rmphoto:' + p.slug)); p.photos = p.photos.filter(u => !rm.has(u));
      for (const f of filesFor('photos:' + p.slug)) p.photos.push(await put(`p-${p.slug}`, f));
    }
    for (const group of next.categories.filter(g => g.type === 'projects')) {
      const suffix = ':' + group.id;
      const title = str(b['new_title' + suffix], 100);
      if (title) {
        let s = slug(title), n = s, i = 2; while (next.projects.some(p => p.slug === n)) n = s + '-' + i++;
        const p = { category: group.id, slug: n, title, description: str(b['new_desc' + suffix], 3000), photos: [] };
        for (const f of filesFor('new_photos' + suffix)) p.photos.push(await put(`p-${n}`, f));
        for (const f of filesFor('new_cover' + suffix).slice(0, 1)) next.images[`p-${n}-cover`] = await put(`p-${n}-cover`, f);
        next.projects.push(p);
      } else if (filesFor('new_photos' + suffix).length || filesFor('new_cover' + suffix).length || str(b['new_desc' + suffix], 1)) flags.push('nt=1');
    }

    // poster gallery
    const rmp = new Set(list('rmposter'));
    next.posters = next.posters.filter(x => !rmp.has(posterKey(x)));
    for (const f of filesFor('posters')) next.posters.push({ url: await put('poster', f) });

    // fixed image slots (home, about, design studio, project covers)
    const valid = new Set(V.slotList(next).map(s => s.id));
    for (const id of list('rmslot')) if (valid.has(id)) delete next.images[id];
    for (const f of files) {
      const id = f.fieldname.startsWith('slot:') && f.fieldname.slice(5);
      if (id && valid.has(id)) next.images[id] = await put(id, f);
    }
    await store.saveContent(next);
  } catch (e) {
    made.forEach(u => store.delImage(u)); throw e;
  } finally {
    files.forEach(f => fs.unlink(f.path, () => {}));
  }
  // Swap in the new content, then delete stored files nothing points to any more.
  const prev = content; content = next;
  const keep = urlsOf(next); for (const u of urlsOf(prev)) if (!keep.has(u)) store.delImage(u);
  if (q.skipped) flags.push('skip=' + q.skipped);
  r.redirect('/admin?' + ['ok=1', ...flags].join('&'));
}));
app.use((q, r) => r.status(404).send(V.notFound()));
app.use((e, q, r, n) => { console.error(e); if (r.headersSent) return n(e); r.status(500).send('Something went wrong. Please try again.'); });

store.getContent(DEFAULT_CONTENT).then(async c => {
  const before = JSON.stringify(c); content = migrate(c);
  if (JSON.stringify(content) !== before) await save().catch(e => console.error('Could not save updated content:', e.message));
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`UndoCulture running on http://localhost:${port} (storage: ${store.remote ? 'Supabase' : 'local files'})`));
}).catch(e => { console.error('Could not load content:', e.message); process.exit(1); });
