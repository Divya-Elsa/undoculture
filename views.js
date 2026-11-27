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

const img = (c, slot, cls = '', extra = '') => {
  const u = c.images[slot];
  return `<div class="ph ${cls}" ${extra}>${u ? `<img src="${esc(u)}" alt="" loading="lazy">` : ''}</div>`;
};

const nav = (a, o) => `<header class="nav ${o.center ? 'center' : ''} ${o.solid ? 'solid' : ''}">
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
<link rel="icon" type="image/png" href="/img/favicon.png"><link rel="apple-touch-icon" href="/img/apple-touch-icon.png"><script src="/js/splash.js"></script><link rel="stylesheet" href="/css/style.css"></head><body class="t-${o.theme || 'home'} ${o.cls || ''}"><div class="splash-el" aria-hidden="true"><img src="/img/logo.png" alt=""></div>${nav(o.active, o)}${body}${o.nofoot ? '' : o.minfoot ? minfooter() : footer(o.big, o.noglow)}<script src="/js/main.js"></script></body></html>`;

const ctaCard = `<section class="wrap"><div class="cta-card"><h2>Lets make<br>something matter.</h2><a class="ulink" href="/#contact">TELL US ABOUT IT ${A}</a></div></section>`;
const hero = (h, o = {}) => `<section class="hero ${o.tall ? 'tall' : ''}"><div class="orb"></div>${o.ghost ? `<span class="ghost a">${o.ghost}</span><span class="ghost b">${o.ghost}</span>` : ''}<div class="hero-in">${h}</div></section>`;
const projCard = (c, p) => `<a class="pcard" href="/projects/${p.slug}">${img(c, 'p-' + p.slug + '-cover', 'r-card')}<b>${esc(p.title)}</b></a>`;

const home = c => layout({ title: 'Home', active: 'home', center: 1, big: 1, noglow: 1 }, `
${hero(`<h1><span class="acc">Undo</span> the<br>ordinary<span class="acc">.</span></h1><p>We are a <b>creative design agency</b> committed to crafting impactful visual experiences and delivering diverse <b>design solutions</b> that build memorable brands across the globe.</p>`, { tall: 1 })}
<section class="wrap depts"><div class="dimg">${DEPTS.map((d, i) => img(c, 'dept-' + d.k, 'r-sq' + (i === 1 ? ' on' : ''), `data-i="${i}"`)).join('')}</div>
<div><small class="eyebrow">OUR DEPARTMENTS</small><ul class="acc-list">${DEPTS.map((d, i) => `<li class="${i === 1 ? 'open' : ''}" data-i="${i}"><button type="button"><span>${d.n}</span>${A.replace('14', '28').replace('14', '28')}</button><div class="ac"><div><p>${d.d}</p></div></div></li>`).join('')}</ul></div></section>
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
${[['logos', 'Logos & Branding'], ['graphic', 'Graphic Designs'], ['web', 'Web Designs']].map(([k, t]) => `<div class="wf-h"><h3>${t}</h3><i></i><a class="vall" href="/projects">VIEW ALL <svg width="8" height="8" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m2 3.5 3 3 3-3"/></svg></a></div><div class="grid4">${[1, 2, 3, 4].map(i => img(c, `design-${k}-${i}`, 'r-4x3')).join('')}</div>`).join('')}</section>${ctaCard}`);

const soon = d => layout({ title: d.full, active: 'dept' }, `${hero(`<h1><span class="acc">Coming</span> soon<span class="acc">.</span></h1><p><b>${d.full}</b> is on its way. ${esc(d.s || '')}</p>`, { tall: 1 })}${ctaCard}`);

const about = c => layout({ title: 'About', active: 'about', center: 1, cls: 'scaled' }, `
<section class="hero about-hero"><div class="orb"></div><div class="wm" aria-hidden="true">Undo Culture</div><div class="hero-in"><h1>About Us.</h1></div></section>
<section class="wrap about2">
<h2>Who we are.</h2><p>Undo Culture is a multidisciplinary creative studio built around ideas, imagination and the drive to make things matter. We bring together design, digital marketing, architecture and community to create work that goes beyond the ordinary. We believe creativity isn't limited to a single discipline, and neither should the possibilities. By bringing diverse talents and perspectives under one roof, we turn ideas into identities, spaces into experiences and visions into reality. We're a team of thinkers, creators and doers who believe in questioning conventions and finding better ways to create.</p>
<h2>Our Vision</h2><p>We envision a world where creativity has no boundaries and good ideas have the freedom to grow into something extraordinary. Our ambition is to build a creative ecosystem where disciplines intersect, perspectives evolve and possibilities are constantly reimagined. We strive to create meaningful work that inspires people, empowers businesses and leaves a lasting impression. Not simply to follow what's next, but to help shape it.</p>
<h2>What we do</h2><p>We bring together a range of creative and professional services to help ideas take shape and businesses move forward. From building distinctive brand identities and crafting digital experiences to creating performance-driven marketing campaigns and designing meaningful spaces, we approach every project with curiosity, strategy and purpose. Through our collaborative approach, we connect creativity with functionality, aesthetics with impact and ideas with execution.</p>
<hr class="rule">${img(c, 'about-main', 'r-about2')}</section>`);

const projects = c => layout({ title: 'Projects', active: 'projects', solid: 1 }, `<section class="wrap pad"><small class="eyebrow">OUR PROJECTS</small><h2 class="h2">Good work<br>speaks for itself.</h2><div class="grid3 mt">${c.projects.map(p => projCard(c, p)).join('')}</div></section>`);
const project = (c, p) => { const parts = String(p.description || '').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean); const [d1 = '', d2 = d1] = parts;
  return layout({ title: p.title, active: 'projects', solid: 1, cls: 'scaled', minfoot: 1 }, `<section class="wrap proj"><div class="crumb"><span>Project</span> / ${esc(p.title)}</div><h1>${esc(p.title)}</h1><p>${esc(d1)}</p></section>
<div class="strip">${img(c, `p-${p.slug}-4`, 'sp lead-tile', 'aria-hidden="true"')}${[1, 2, 3, 4].map(i => img(c, `p-${p.slug}-${i}`, 'sp')).join('')}</div>
<section class="wrap proj proj2"><p>${esc(d2)}</p></section>`); };
const notFound = () => layout({ title: 'Not found', solid: 1 }, `<section class="wrap pad"><h2 class="h2">Page not found.</h2><a class="ulink" href="/">BACK HOME ${A}</a></section>`);

// ---- admin ----
const slotList = c => {
  const s = DEPTS.map(d => ({ id: 'dept-' + d.k, label: d.full + ' (home page)', g: 'Home — departments' }));
  s.push({ id: 'about-main', label: 'About page image', g: 'About' });
  [['logos', 'Logos & Branding'], ['graphic', 'Graphic Designs'], ['web', 'Web Designs']].forEach(([k, t]) => [1, 2, 3, 4].forEach(i => s.push({ id: `design-${k}-${i}`, label: `${t} #${i}`, g: 'Design Studio — workfolio' })));
  c.projects.forEach(p => { s.push({ id: `p-${p.slug}-cover`, label: 'Cover (home + projects list)', g: 'Project — ' + p.title }); [1, 2, 3, 4].forEach(i => s.push({ id: `p-${p.slug}-${i}`, label: 'Image ' + i, g: 'Project — ' + p.title })); });
  return s;
};
const adminLogin = err => layout({ title: 'Admin', solid: 1, nofoot: 1 }, `<section class="wrap adm"><h2 class="h2">Admin</h2>${err ? '<p class="err">Wrong password.</p>' : ''}<form method="post" action="/admin/login" class="aform"><input type="password" name="password" placeholder="Password" autofocus><button class="btn-t">Log in</button></form></section>`);
const admin = (c, enq) => {
  const groups = {}; slotList(c).forEach(s => (groups[s.g] = groups[s.g] || []).push(s));
  return layout({ title: 'Admin', solid: 1, nofoot: 1 }, `<section class="wrap adm"><div class="adm-top"><h2 class="h2">Admin</h2><form method="post" action="/admin/logout"><button class="btn-o">Log out</button></form></div>
<h3>Marketing stats</h3><form method="post" action="/admin/stats" class="aform row">${[['clients', 'Satisfied Clients'], ['campaigns', 'Campaigns Delivered'], ['roi', 'Avg ROI Achieved'], ['audience', 'Audience Reached']].map(([k, l]) => `<label>${l}<input name="${k}" value="${esc(c.stats[k] || '')}" placeholder="e.g. 120+"></label>`).join('')}<button class="btn-t">Save</button></form>
<h3>Projects</h3>${c.projects.map(p => `<form method="post" action="/admin/project/${p.slug}" class="aform"><label>${esc(p.title)} — description<textarea name="description">${esc(p.description)}</textarea></label><div class="row"><button class="btn-t">Save</button><button class="btn-o" formaction="/admin/project/${p.slug}/delete" data-confirm="Delete this project?">Delete</button></div></form>`).join('')}
<form method="post" action="/admin/project" class="aform row"><label>New project title<input name="title" required></label><label>Description<input name="description"></label><button class="btn-t">Add project</button></form>
<h3>Images</h3>${Object.entries(groups).map(([g, list]) => `<h4>${esc(g)}</h4><div class="agrid">${list.map(s => `<div class="aslot"><div class="ph r-4x3">${c.images[s.id] ? `<img src="${esc(c.images[s.id])}" alt="">` : ''}</div><b>${esc(s.label)}</b>
<form method="post" action="/admin/slot/${s.id}" enctype="multipart/form-data"><input type="file" name="file" accept="image/*" required><button class="btn-t">Upload</button></form>${c.images[s.id] ? `<form method="post" action="/admin/slot/${s.id}/delete"><button class="lnk">Remove</button></form>` : ''}</div>`).join('')}</div>`).join('')}
<h3>Enquiries (${enq.length})</h3>${enq.slice().reverse().map(e => `<div class="enq"><b>${esc(e.name)}</b> · ${esc(e.email)} · ${esc(e.company)} · ${esc(e.service)} · ${esc(e.at)}<p>${esc(e.message)}</p></div>`).join('') || '<p>No enquiries yet.</p>'}</section>`);
};
module.exports = { home, marketing, design, soon, about, projects, project, notFound, adminLogin, admin, slotList, DEPTS };
