const express = require('express'), multer = require('multer'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const V = require('./views');
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
const UP = process.env.UPLOAD_DIR || path.join(DATA, 'uploads');
const PROD = process.env.NODE_ENV === 'production';
const PASS = process.env.ADMIN_PASSWORD || (PROD ? '' : 'admin123');
const SECRET = process.env.SESSION_SECRET || (PROD ? '' : 'change-me');
if (PROD && (!PASS || !SECRET || SECRET === 'change-me')) { console.error('Set ADMIN_PASSWORD and a strong SESSION_SECRET in production.'); process.exit(1); }
const helmet = require('helmet'), rateLimit = require('express-rate-limit');
fs.mkdirSync(UP, { recursive: true });
const F = path.join(DATA, 'content.json'), EF = path.join(DATA, 'enquiries.json');
const read = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const write = (f, o) => { fs.writeFileSync(f + '.tmp', JSON.stringify(o, null, 2)); fs.renameSync(f + '.tmp', f); };
const content = read(F, {
  images: {}, stats: {},
  projects: [
    { slug: 'between-buns', title: 'Between Buns', description: 'Lorem ipsum dolor sit amet. Sit iste necessitatibus ut recusandae corrupti eos sunt officiis sit possimus vero? Sed impedit tempore et rerum corporis qui suscipit assumenda.' },
    { slug: 'the-better-brownies', title: 'The Better Brownies', description: 'Project description goes here.' },
    { slug: 'kopi-sippio', title: 'Kopi Sippio', description: 'Project description goes here.' }
  ]
});
const save = () => write(F, content);
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'project';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({
  contentSecurityPolicy: { directives: {
    defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    fontSrc: ["'self'", 'https://fonts.gstatic.com'], imgSrc: ["'self'", 'data:'], formAction: ["'self'"], frameAncestors: ["'none'"], objectSrc: ["'none'"], upgradeInsecureRequests: PROD ? [] : null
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
app.use('/uploads', express.static(UP, { maxAge: '7d', setHeaders: r => { r.setHeader('Content-Security-Policy', "sandbox; default-src 'none'; style-src 'unsafe-inline'"); r.setHeader('X-Content-Type-Options', 'nosniff'); } }));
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
const str = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
app.post('/contact', lim(15 * 60 * 1000, 5), (q, r) => {
  const b = q.body;
  if (b.website) return r.redirect('/?sent=1#contact'); // honeypot
  const name = str(b.name, 100), email = str(b.email, 200), message = str(b.message, 3000);
  if (!name || !message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return r.redirect('/?err=1#contact');
  const e = read(EF, []); if (e.length >= 5000) return r.redirect('/?err=1#contact');
  e.push({ name, email, company: str(b.company, 100), service: str(b.service, 100), message, at: new Date().toISOString().slice(0, 16).replace('T', ' ') });
  write(EF, e); r.redirect('/?sent=1#contact');
});

// admin auth (signed cookie)
const SF = path.join(DATA, 'sessions.json'); // sha256(id) -> expiry; survives restarts
const sessions = new Map(Object.entries(read(SF, {})).filter(([, x]) => x > Date.now()));
const persist = () => write(SF, Object.fromEntries(sessions));
const sid = id => crypto.createHash('sha256').update(id).digest('hex');
const TTL = 7 * 24 * 3600 * 1000;
const cookieId = q => ((q.headers.cookie || '').split(/;\s*/).find(c => c.startsWith('uc_admin=')) || '').slice(9);
const authed = q => { const h = sid(cookieId(q)), x = sessions.get(h); if (!x) return false; if (x < Date.now()) { sessions.delete(h); persist(); return false; } return true; };
const eq = (a, b) => { const h = x => crypto.createHmac('sha256', SECRET).update(String(x)).digest(); return crypto.timingSafeEqual(h(a), h(b)); };
const cookieFlags = `HttpOnly; SameSite=Strict; Path=/${PROD ? '; Secure' : ''}`;
const guard = (q, r, n) => authed(q) ? n() : r.redirect('/admin');
app.get('/admin', (q, r) => html(r, authed(q) ? V.admin(content, read(EF, [])) : V.adminLogin(q.query.e)));
app.post('/admin/login', lim(15 * 60 * 1000, 10), (q, r) => {
  if (!eq(str(q.body.password, 200), PASS)) return r.redirect('/admin?e=1');
  const id = crypto.randomBytes(32).toString('hex'); sessions.set(sid(id), Date.now() + TTL); persist();
  r.setHeader('Set-Cookie', `uc_admin=${id}; ${cookieFlags}; Max-Age=604800`); r.redirect('/admin');
});
app.post('/admin/logout', (q, r) => { sessions.delete(sid(cookieId(q))); persist(); r.setHeader('Set-Cookie', `uc_admin=; ${cookieFlags}; Max-Age=0`); r.redirect('/admin'); });

// uploads
const upload = multer({
  storage: multer.diskStorage({ destination: UP, filename: (q, f, cb) => cb(null, `${q.params.id}-${Date.now()}${path.extname(f.originalname).toLowerCase()}`) }),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (q, f, cb) => cb(null, /^image\/(png|jpe?g|webp|gif|svg\+xml|avif)$/.test(f.mimetype))
});
const validSlot = (q, r, n) => V.slotList(content).some(s => s.id === q.params.id) ? n() : r.status(404).send('Unknown slot');
const drop = id => { const u = content.images[id]; if (u) fs.unlink(path.join(UP, path.basename(u)), () => {}); delete content.images[id]; };
app.post('/admin/slot/:id', guard, validSlot, upload.single('file'), (q, r) => {
  if (q.file) { drop(q.params.id); content.images[q.params.id] = '/uploads/' + q.file.filename; save(); }
  r.redirect('/admin');
});
app.post('/admin/slot/:id/delete', guard, validSlot, (q, r) => { drop(q.params.id); save(); r.redirect('/admin'); });

// content edits
app.post('/admin/stats', guard, (q, r) => { ['clients', 'campaigns', 'roi', 'audience'].forEach(k => content.stats[k] = str(q.body[k], 20)); save(); r.redirect('/admin'); });
app.post('/admin/project', guard, (q, r) => {
  let s = slug(str(q.body.title, 100)), n = s, i = 2; while (content.projects.some(p => p.slug === n)) n = s + '-' + i++;
  content.projects.push({ slug: n, title: str(q.body.title, 100) || 'Untitled', description: str(q.body.description, 3000) }); save(); r.redirect('/admin');
});
app.post('/admin/project/:s', guard, (q, r) => { const p = content.projects.find(x => x.slug === q.params.s); if (p) { p.description = str(q.body.description, 3000); save(); } r.redirect('/admin'); });
app.post('/admin/project/:s/delete', guard, (q, r) => {
  Object.keys(content.images).filter(k => k.startsWith('p-' + q.params.s + '-')).forEach(drop);
  content.projects = content.projects.filter(p => p.slug !== q.params.s); save(); r.redirect('/admin');
});
app.use((q, r) => r.status(404).send(V.notFound()));
app.listen(process.env.PORT || 3000, () => console.log('UndoCulture running on http://localhost:' + (process.env.PORT || 3000)));
