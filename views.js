const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const A = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const R = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const CH = '<svg width="8" height="8" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m2 3.5 3 3 3-3"/></svg>';
const SOCIAL = { Instagram: '#', LinkedIn: '#', Facebook: '#', Behance: '#' }; // put real URLs here
const CONTACT = { email: 'hello@undoculture.com', phone: '+91 8089886007' };
const LOREM = 'Good work starts with understanding the brief. We bring strategy, craft and collaboration to every stage.';
const DEPTS = [
  { k: 'design', n: 'Design Studio', full: 'Design Studio', url: '/departments/design', d: 'We turn ideas into distinctive visual identities and digital experiences that make brands impossible to overlook. From brand strategy and logo design to UI/UX, graphic design and creative campaigns, our designers bring clarity, character and purpose to every detail—building cohesive visual languages that connect with audiences and leave a lasting impression.' },
  { k: 'marketing', n: 'Digital Marketing', full: 'Digital Marketing', url: '/departments/marketing', d: 'We pair scroll-stopping creative with data-driven performance marketing to turn attention into measurable growth. From high-converting Meta Ads and Google Search campaigns to social media management and SEO, our strategists and filmmakers build, test, and scale every asset under one roof—cutting wasted spend and driving real ROI.' },
  { k: 'architecture', n: 'Architecture', full: 'Architecture & Building', url: '/departments/architecture', d: 'We bring spaces to life through thoughtful design, creative exploration and functional innovation. From architectural concepts and interior design to 3D visualisation and spatial planning, we combine aesthetics with practicality to create environments that inspire, respond to their surroundings and stand the test of time—making every space a reflection of its purpose.', s: 'Spaces designed with the same care as our brands.' },
  { k: 'community', n: 'Community', full: 'Community', url: '/departments/community', d: 'We believe meaningful connections are the foundation of lasting impact. Through creative collaborations, events, initiatives and shared experiences, we bring people, ideas and communities together. From building creative networks to empowering emerging talent, we create spaces for collaboration, exchange and growth—turning shared interests into collective action and lasting relationships.', s: 'Bringing people, creators and businesses together.' }
];

const WORKFOLIO = [['logos', 'Logos & Branding'], ['graphic', 'Graphic Designs'], ['web', 'Web Designs']];

const img = (c, slot, cls = '', extra = '') => {
  const u = c.images[slot];
  return `<div class="ph ${cls}" ${extra}>${u ? `<img src="${esc(u)}" alt="" loading="lazy">` : ''}</div>`;
};

// Same header on every page (sizes from the home page); `solid` only adds a dark
// background on pages that don't open with a dark hero.
const nav = (a, o) => `<header class="nav${o.solid ? ' solid' : ''}">
<a href="/" class="logo"><img src="/img/logo.png" alt="UndoCulture"></a>
<nav class="pill"><span class="hi"></span><a href="/" class="${a === 'home' ? 'on' : ''}">Home</a><a href="/about" class="${a === 'about' ? 'on' : ''}">About</a>
<div class="dd"><button type="button" class="${a === 'dept' ? 'on' : ''}">Departments ${CH}</button><div class="menu">${DEPTS.map(d => `<a href="${d.url}">${d.full}</a>`).join('')}</div></div>
<a href="/projects" class="${a === 'projects' ? 'on' : ''}">Projects</a></nav>
<a class="cta-pill" href="/#contact">Get in touch <i>${R}</i></a></header>`;

const minfooter = () => '<div class="glow soft"></div><footer class="minfoot"><span>Undo Culture</span><span>all rights reserved.</span></footer>';
const footer = (big, noglow) => `${noglow ? '' : '<div class="glow"></div>'}<footer class="foot"><div class="foot-in">
<div class="fbrand">${big ? '<img class="biglogo" src="/img/logo.png" alt="UndoCulture">' : '<div class="fname"><img src="/img/logo.png" alt=""><b>UndoCulture</b></div><small>Undo the ordinary. Make something that matter.</small>'}</div>
<div class="fcols"><div><h5>EXPLORE</h5><a href="/">Home</a><a href="/about">About</a><a href="/projects">Projects</a></div>
<div><h5>DEPARTMENTS</h5>${DEPTS.map(d => `<a href="${d.url}">${d.full}</a>`).join('')}</div>
<div><h5>CONNECT</h5>${Object.entries(SOCIAL).map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n} ${A}</a>`).join('')}</div>
<div class="fc"><a href="mailto:${CONTACT.email}">${CONTACT.email}</a><a href="tel:${CONTACT.phone.replace(/\s/g, '')}">${CONTACT.phone}</a></div></div></div>
<div class="foot-bot"><span>Undo Culture</span><span>all rights reserved.</span></div></footer>`;

const layout = (o, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)} — UndoCulture</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@300;400;500;600;700&family=Instrument+Serif:ital@1&display=swap" rel="stylesheet">
<link rel="icon" type="image/png" href="/img/favicon.png"><link rel="apple-touch-icon" href="/img/apple-touch-icon.png"><script src="/js/splash.js"></script><link rel="stylesheet" href="/css/style.css"></head><body class="t-${o.theme || 'home'} ${o.cls || ''}"><div class="splash-el" aria-hidden="true"><img src="/img/logo.png" alt=""></div>${o.nofoot ? '<div class="wrap admin-home"><a class="btn-o" href="/">Back to home page</a></div>' : nav(o.active, o)}${body}${o.nofoot ? '' : o.minfoot ? minfooter() : footer(o.big, o.noglow)}<script src="/js/main.js"></script></body></html>`;

const ctaCard = `<section class="wrap"><div class="cta-card"><h2>Lets make<br>something matter.</h2><a class="ulink" href="/#contact">TELL US ABOUT IT ${A}</a></div></section>`;
const hero = (h, o = {}) => `<section class="hero ${o.tall ? 'tall' : ''}"><div class="orb"></div>${o.ghost ? `<span class="ghost a">${o.ghost}</span><span class="ghost b">${o.ghost}</span>` : ''}<div class="hero-in">${h}</div></section>`;
const projCard = (c, p) => `<a class="pcard" href="/projects/${p.slug}">${img(c, 'p-' + p.slug + '-cover', 'r-card')}<b>${esc(p.title)}</b></a>`;

const home = c => layout({ title: 'Home', active: 'home', big: 1, noglow: 1 }, `
${hero(`<h1><span class="acc">Undo</span> the<br>ordinary<span class="acc">.</span></h1><p>We are a <b>creative design agency</b> committed to crafting impactful visual experiences and delivering diverse <b>design solutions</b> that build memorable brands across the globe.</p>`, { tall: 1 })}
<section class="wrap depts"><div class="dimg">${DEPTS.map((d, i) => img(c, 'dept-' + d.k, 'r-sq' + (d.k === 'design' ? ' on' : ''), `data-i="${i}"`)).join('')}</div>
<div><small class="eyebrow">OUR DEPARTMENTS</small><ul class="acc-list">${DEPTS.map((d, i) => `<li class="${d.k === 'design' ? 'open' : ''}" data-i="${i}"><button type="button"><span>${d.n}</span>${A.replace('14', '28').replace('14', '28')}</button><div class="ac"><div><p>${d.d}</p></div></div></li>`).join('')}</ul></div></section>
<section class="focus"><h2>We bring <em>ideas</em> into <em>focus</em></h2><p>We are Undo Culture. We believe good ideas deserve to be seen, heard and experienced. What started with a passion for creativity has grown into a multidisciplinary studio bringing design, digital marketing, architecture and community under one roof. We bring together different perspectives, skills and creative minds to turn ambitious ideas into meaningful work. Our approach is rooted in curiosity, collaboration and the courage to challenge the ordinary. From shaping identities to creating experiences, we believe every detail has the power to make a difference. We don't just create for today; we create work that leaves a lasting impression.</p><a class="btn-o" href="/about">About Us</a></section>
<section class="wrap good"><div class="good-head"><h2>Good work<br>speaks for itself.</h2><a class="ulink sm" href="/projects">OUR PROJECTS ${A}</a></div>
<div class="grid3">${c.projects.slice(0, 3).map(p => projCard(c, p)).join('')}</div></section>
<div class="glow flush"></div>
<section class="contact dark" id="contact"><div class="wrap cgrid"><div><h2>Have an idea?<br><span class="acc">Lets Begin</span></h2><p><b>Tell us what you're thinking. We'll take it from there.</b></p><a class="acc small" href="mailto:${CONTACT.email}">${CONTACT.email} ${A}</a></div>
<form method="post" action="/contact" class="cform"><input name="name" placeholder="Name" required maxlength="100"><input name="email" type="email" placeholder="Email" required maxlength="200"><input name="company" placeholder="Company" maxlength="100"><input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0">
<select name="service"><option value="">Service</option>${DEPTS.map(d => `<option>${d.full}</option>`).join('')}</select><textarea name="message" placeholder="Tell us what you think..." required maxlength="3000"></textarea>
<button class="btn-t">Send Enquiry ${A}</button><p class="note" id="sent">Thanks — we have your enquiry and will reply soon.</p><p class="note" id="senterr" style="display:none">Sorry, we could not send that. Please check your details or try again shortly.</p></form></div></section>`);

const stat = (c, k, l) => `<div class="stat"><div class="sbox">${esc(c.stats[k] || '')}</div><span>${l}</span></div>`;
const marketing = c => layout({ title: 'Digital Marketing', active: 'dept', theme: 'marketing' }, `
${hero('<h1>Be worth the scroll.</h1>', { ghost: 'Design' })}
<section class="wrap pad"><small class="eyebrow">WHAT WE BRING TO THE TABLE</small><h2 class="h2">We'll make your brand,<br><span class="hl">impossible</span> to ignore.</h2>
<div class="stats">${stat(c, 'clients', 'Satisfied Clients')}${stat(c, 'campaigns', 'Campaigns Delivered')}${stat(c, 'roi', 'Avg ROI Achieved')}${stat(c, 'audience', 'Audience Reached')}</div></section>
<section class="wrap pad2">
  <h2 class="h2 mid">OUR MARKETING SERVICES</h2>
  <div class="svc">
    ${[
      ['Social media strategisation', 'We build thoughtful social strategies that give your brand a distinct voice, connect with the right audience and turn everyday interactions into meaningful engagement.'],
      ['Content creation, reels & short videos.', 'We create compelling visual content that captures attention, tells your story and keeps your audience coming back for more across digital platforms.'],
      ['Campaign concepts and production', 'We transform creative ideas into impactful campaigns, bringing together storytelling, visual direction and production to make every message count.'],
      ['Search & digital presence', 'We strengthen your online visibility through strategic SEO and search optimisation, helping your brand reach the right people at the right time.'],
      ['Analytics & optimisation', 'We turn performance data into actionable insights, continuously refining strategies and campaigns to improve results and maximise your digital growth.'],
      ['Paid media & performance', 'We create targeted advertising campaigns across digital platforms, combining smart audience targeting and continuous optimisation to drive measurable results.']
    ].map(([title, description]) => `
      <div class="svc-c">
        <h3>${title}</h3>
        <p>${description}</p>
      </div>
    `).join('')}
  </div>
</section>${ctaCard}`);

const design = c => layout({ title: 'Design Studio', active: 'dept', theme: 'design' }, `
${hero('<h1>Make your mark.</h1>', { ghost: 'Design' })}
<section class="wrap two pad"><div><small class="eyebrow">WHAT WE BRING TO THE TABLE</small><h2 class="h2">From first thought<br>to <span class="hl">final form</span>.</h2><p class="sm">${LOREM}</p></div>
<ul class="rule-list">${['Logo Design & Brand Identity', 'Branding & Corporate Collateral', 'Packaging & Print Design', 'Graphic & Social Media Design', 'Motion Graphics & Video', 'Web Design & Development' , 'UI/UX Design', 'Art Direction & Creative Direction' ].map(t => `<li>${t}</li>`).join('')}</ul></section>
<section class="band"><div class="wrap"><p>Built to stand out.<br>Designed to be remembered.</p></div></section>
<section class="wrap pad"><small class="eyebrow">WHAT WE HAVE DONE SO FAR</small><h2 class="h2">Our workfolio</h2>
${WORKFOLIO.map(([k, t]) => `<div class="wf-h"><h3>${t}</h3><i></i><a class="vall" href="/projects">VIEW ALL ${A}</a></div><div class="grid4" data-gallery>${[1, 2, 3, 4].map(i => img(c, `design-${k}-${i}`, 'r-4x3')).join('')}</div>`).join('')}</section>${ctaCard}`);

const soon = d => layout({ title: d.full, active: 'dept' }, `${hero(`<h1><span class="acc">Coming</span> soon<span class="acc">.</span></h1><p><b>${d.full}</b> is on its way. ${esc(d.s || '')}</p>`, { tall: 1 })}${ctaCard}`);

const about = c => layout({ title: 'About', active: 'about', cls: 'scaled' }, `
<section class="hero about-hero"><div class="orb"></div><div class="wm" aria-hidden="true">Undo Culture</div><div class="hero-in"><h1>About Us.</h1></div></section>
<section class="wrap about2">
<h2>Who we are.</h2><p>Undo Culture is a multidisciplinary creative studio built around ideas, imagination and the drive to make things matter. We bring together design, digital marketing, architecture and community to create work that goes beyond the ordinary. We believe creativity isn't limited to a single discipline, and neither should the possibilities. By bringing diverse talents and perspectives under one roof, we turn ideas into identities, spaces into experiences and visions into reality. We're a team of thinkers, creators and doers who believe in questioning conventions and finding better ways to create.</p>
<h2>Our Vision</h2><p>We envision a world where creativity has no boundaries and good ideas have the freedom to grow into something extraordinary. Our ambition is to build a creative ecosystem where disciplines intersect, perspectives evolve and possibilities are constantly reimagined. We strive to create meaningful work that inspires people, empowers businesses and leaves a lasting impression. Not simply to follow what's next, but to help shape it.</p>
<h2>What we do</h2><p>We bring together a range of creative and professional services to help ideas take shape and businesses move forward. From building distinctive brand identities and crafting digital experiences to creating performance-driven marketing campaigns and designing meaningful spaces, we approach every project with curiosity, strategy and purpose. Through our collaborative approach, we connect creativity with functionality, aesthetics with impact and ideas with execution.</p>
<hr class="rule">${img(c, 'about-main', 'r-about2')}</section>`);

// Poster gallery entries are either an uploaded image ({url}) or a link to a fixed image slot ({slot}).
const posterUrls = c => (c.posters || []).map(x => x.slot ? c.images[x.slot] : x.url).filter(Boolean);
const video = u => `<video controls playsinline preload="metadata" src="${esc(u)}"></video>`;
const categoryBody = (c, g) => {
  if (g.type === 'projects') return `<div class="grid3">${c.projects.filter(p => p.category === g.id).map(p => projCard(c, p)).join('')}</div>`;
  if (g.type === 'videos') return `<div class="grid3 videos">${g.items.map(video).join('')}</div>`;
  const urls = g.id === 'posters' ? posterUrls(c) : g.items;
  return `<div class="${g.type === 'logos' ? 'logo-grid' : 'posters'}" data-gallery>${urls.map((u, i) => `<div class="pst"><img src="${esc(u)}" alt="${esc(g.name)} ${i + 1}" loading="lazy"></div>`).join('')}</div>`;
};
const projects = c => layout({ title: 'Projects', active: 'projects', solid: 1 }, `<section class="wrap pad"><small class="eyebrow">OUR PROJECTS</small><h2 class="h2">Good work<br>speaks for itself.</h2>
${c.categories.map(g => `<div class="wf-h"><h3>${esc(g.name)}</h3><i></i></div>${categoryBody(c, g)}`).join('')}</section>`);

// Endless photo carousel: the photos are repeated until one set is wider than the
// screen, then the set is drawn twice and slid left by exactly one set width.
const carousel = p => {
  const ph = p.photos || [];
  if (!ph.length) return `<div class="marquee still"><div class="track">${'<div class="ph sp"></div>'.repeat(4)}</div></div>`;
  const set = []; while (set.length < 6) set.push(...ph);
  const tile = (u, i) => i < ph.length ? `<div class="ph sp"><img src="${esc(u)}" alt="${esc(`${p.title}, photo ${i + 1}`)}"></div>` : `<div class="ph sp dup" aria-hidden="true"><img src="${esc(u)}" alt=""></div>`;
  return `<div class="marquee" data-gallery><div class="track" style="--n:${set.length}">${[...set, ...set].map(tile).join('')}</div></div>`;
};
const project = (c, p) => { const [lead = '', ...rest] = String(p.description || '').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
  return layout({ title: p.title, active: 'projects', solid: 1, cls: 'scaled', minfoot: 1 }, `<section class="wrap proj"><div class="crumb"><span>Project</span> / ${esc(p.title)}</div><h1>${esc(p.title)}</h1>${lead ? `<p>${esc(lead)}</p>` : ''}</section>
${carousel(p)}
<section class="wrap proj proj2">${rest.map(x => `<p>${esc(x)}</p>`).join('')}</section>`); };
const notFound = () => layout({ title: 'Not found', solid: 1 }, `<section class="wrap pad"><h2 class="h2">Page not found.</h2><a class="ulink" href="/">BACK HOME ${A}</a></section>`);

// ---- admin ----
// Fixed image slots on the public pages (project covers are added per project).
const pageSlots = () => {
  const s = DEPTS.map(d => ({ id: 'dept-' + d.k, label: d.full, g: 'Home page: departments' }));
  s.push({ id: 'about-main', label: 'About page image', g: 'About page' });
  WORKFOLIO.forEach(([k, t]) => [1, 2, 3, 4].forEach(i => s.push({ id: `design-${k}-${i}`, label: `${t} #${i}`, g: 'Design Studio: workfolio' })));
  return s;
};
const slotList = c => [...pageSlots(), ...c.projects.map(p => ({ id: `p-${p.slug}-cover`, label: 'Cover photo' }))];
const adminLogin = err => layout({ title: 'Admin', solid: 1, nofoot: 1 }, `<section class="wrap adm"><h2 class="h2">Admin</h2>${err ? '<p class="err">Wrong password.</p>' : ''}<form method="post" action="/admin/login" class="aform"><input type="password" name="password" placeholder="Password" autofocus><button class="btn-t">Log in</button></form></section>`);

const ADMIN_MSG = {
  size: 'A file was larger than 15 MB, so nothing was saved. Please choose a smaller image and press Update again.',
  count: 'Too many files at once (the limit is 40), so nothing was saved. Please upload them in smaller batches.',
  upload: 'The upload did not go through, so nothing was saved. Please try again.'
};
const notices = m => {
  const n = [], skip = Number(m.skip) || 0;
  if (m.err) n.push(['bad', ADMIN_MSG[m.err] || ADMIN_MSG.upload]);
  if (m.ok) n.push(['good', 'Changes saved.']);
  if (m.duplicate) n.push(['warn', 'That category already exists. Choose a different name.']);
  if (skip > 0) n.push(['warn', `Skipped ${skip} unsupported files. Use MP4 or WebM for videos and images elsewhere.`]);
  if (m.nt) n.push(['warn', 'The new project was not added because it had no title. Please give it a title and choose its photos again.']);
  return n.map(([k, t]) => `<p class="anote ${k}" role="status">${t}</p>`).join('');
};
const PARA_HINT = '<small>Leave a blank line between paragraphs. The first paragraph shows above the photos, the rest below them.</small>';
const fileIn = (label, name, multiple) => `<label class="afile"><span>${label}</span><input type="file" name="${name}" accept="image/*"${multiple ? ' multiple' : ''}></label>`;
const addPhotos = (label, name) => `<div class="aadd">${fileIn(label, name, 1)}<div class="apreview"></div></div>`;
const thumb = u => `<div class="ph r-4x3">${u ? `<img src="${esc(u)}" alt="">` : ''}</div>`;
const rmBox = (name, value, text = 'Remove') => `<label class="arm"><input type="checkbox" name="${name}" value="${esc(value)}"> ${text}</label>`;
const slotCard = (c, s) => { const u = c.images[s.id];
  return `<div class="aslot">${thumb(u)}<b>${esc(s.label)}</b>${fileIn(u ? 'Replace image' : 'Choose image', 'slot:' + s.id)}${u ? rmBox('rmslot', s.id) : ''}</div>`; };
const photoCard = (u, name, label) => `<div class="aslot">${thumb(u)}<b>${esc(label)}</b>${rmBox(name, u)}</div>`;
const posterCard = (c, x, i) => {
  if (!x.slot) return photoCard(x.url, 'rmposter', 'Poster ' + (i + 1));
  const s = pageSlots().find(s => s.id === x.slot), u = c.images[x.slot];
  return `<div class="aslot">${thumb(u)}<b>${esc(s ? s.label : x.slot)}</b><small>${u ? 'Shared with the Design Studio page.' : 'Empty: upload it under Design Studio below.'}</small>${rmBox('rmposter', 'slot:' + x.slot, 'Remove from gallery')}</div>`;
};
const projectFields = (c, p) => `<fieldset class="acard"><legend>${esc(p.title)}</legend><a class="aview" href="/projects/${p.slug}" target="_blank" rel="noopener">View page ${A}</a>
<div class="acols">${slotCard(c, { id: `p-${p.slug}-cover`, label: 'Cover photo (home + projects page)' })}
<div class="afields"><label>Title<input name="title:${p.slug}" value="${esc(p.title)}" maxlength="100"></label><label>Description<textarea name="desc:${p.slug}" rows="9" maxlength="3000">${esc(p.description)}</textarea>${PARA_HINT}</label></div></div>
<h5>Carousel photos <span>(${p.photos.length})</span></h5>${p.photos.length ? `<div class="agrid">${p.photos.map((u, i) => photoCard(u, 'rmphoto:' + p.slug, 'Photo ' + (i + 1))).join('')}</div>` : '<p class="ahint">No photos yet.</p>'}
${addPhotos('Add photos to the carousel (you can pick several)', 'photos:' + p.slug)}
<label class="arm danger"><input type="checkbox" name="delproject" value="${p.slug}" data-title="${esc(p.title)}"> Delete this project</label></fieldset>`;

const categoryEditor = (c, g) => {
  if (g.type === 'projects') return `${c.projects.filter(p => p.category === g.id).map(p => projectFields(c, p)).join('')}
<fieldset class="acard new"><legend>Add a new project</legend><p class="ahint">Fill this in and press Update to add a project to the Projects page. The first three projects also appear on the home page.</p>
<div class="acols"><div class="aslot">${thumb()}<b>Cover photo</b>${fileIn('Choose image', 'new_cover:' + g.id)}</div>
<div class="afields"><label>Title<input name="new_title:${g.id}" maxlength="100" placeholder="Project name"></label><label>Description<textarea name="new_desc:${g.id}" rows="6" maxlength="3000"></textarea>${PARA_HINT}</label></div></div>
${addPhotos('Carousel photos (you can pick several)', 'new_photos:' + g.id)}</fieldset>
`;
  if (g.id === 'posters') return `${c.posters.length ? `<div class="agrid">${c.posters.map((x, i) => posterCard(c, x, i)).join('')}</div>` : '<p class="ahint">No posters yet.</p>'}
${addPhotos('Add posters (you can pick several)', 'posters')}
`;
  const videos = g.type === 'videos';
  return `<div class="agrid">${g.items.map(u => `<div class="aslot">${videos ? video(u) : thumb(u)}${rmBox('remove:' + g.id, u)}</div>`).join('')}</div>
  <div class="aadd"><label class="afile"><span>${videos ? 'Add videos (MP4 or WebM, up to 15 MB each)' : 'Add images'}</span>
  <input type="file" multiple name="gallery:${g.id}" accept="${videos ? 'video/mp4,video/webm' : 'image/*'}"></label><div class="apreview"></div></div>`;
};

const admin = (c, enq, m = {}) => {
  const groups = {}; pageSlots().forEach(s => (groups[s.g] = groups[s.g] || []).push(s));
  return layout({ title: 'Admin', solid: 1, nofoot: 1 }, `<section class="wrap adm"><div class="adm-top"><h2 class="h2">Admin</h2><form method="post" action="/admin/logout"><button class="btn-o">Log out</button></form></div>${notices(m)}
<form id="adm-form" method="post" action="/admin/save" enctype="multipart/form-data">
<h3>Marketing stats</h3><div class="astats">${[['clients', 'Satisfied Clients'], ['campaigns', 'Campaigns Delivered'], ['roi', 'Avg ROI Achieved'], ['audience', 'Audience Reached']].map(([k, l]) => `<label>${l}<input name="${k}" value="${esc(c.stats[k] || '')}" placeholder="e.g. 120+" maxlength="20"></label>`).join('')}</div>
<h3>Projects page</h3><h4>Categories</h4>
${c.categories.map(g => `<details class="category"><summary>${g.id === 'branding' ? 'Branding' : esc(g.name)}</summary>${categoryEditor(c, g)}</details>`).join('')}
<details class="category"><summary>Add a category</summary><div class="afields">
<label>Category name<input name="category_name" maxlength="60"></label>
<label>Layout<select name="category_type"><option value="projects">Project cards</option><option value="images">Poster gallery</option><option value="logos">Logo grid</option><option value="videos">Video gallery</option></select></label>
<p class="ahint">Press Update to create the category, then open it to add work.</p></div></details>
<h3>Page images</h3>${Object.entries(groups).map(([g, list]) => `<h4>${esc(g)}</h4><div class="agrid">${list.map(s => slotCard(c, s)).join('')}</div>`).join('')}
<div class="abar"><span>Saves everything on this page: text, uploads and removals.</span><button class="btn-t" type="submit">Update</button></div>
</form>
<h3>Enquiries (${enq.length})</h3>${enq.slice().reverse().map(e => `<div class="enq"><b>${esc(e.name)}</b> · ${esc(e.email)} · ${esc(e.company)} · ${esc(e.service)} · ${esc(e.at)}<p>${esc(e.message)}</p></div>`).join('') || '<p>No enquiries yet.</p>'}</section>`);
};
module.exports = { home, marketing, design, soon, about, projects, project, notFound, adminLogin, admin, slotList, DEPTS };
