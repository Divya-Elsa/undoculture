# UndoCulture website (Node.js + Express)

    npm install
    ADMIN_PASSWORD=yourpassword SESSION_SECRET=long-random-string npm start

Open http://localhost:3000 — admin at /admin (default password stored as SHA-256: `240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9`; set your own with ADMIN_PASSWORD).

## Editing the site
Log in at `/admin`. The whole page is one form: make any changes, then press **Update** at the bottom (it stays in view while you scroll). Nothing is saved until then, and the page warns you before you leave with unsaved changes.
- **Projects**: edit the title and description (a blank line starts a new paragraph; the first one shows above the photo carousel, the rest below), replace the cover, add any number of carousel photos, remove photos, or tick *Delete this project*.
- **Add a new project**: give it a title, description, cover and carousel photos.
- **Poster gallery**: the photos shown on the Projects page under the thin line. It starts out linked to the Design Studio "Graphic Designs" images; remove those or add your own posters.
- **Page images**: home departments, About, and the Design Studio workfolio.
- Marketing stats and contact-form enquiries are on the same page.

Up to 40 files of up to 15 MB each per Update. Stored files that nothing uses any more are deleted automatically.

## Deploying
- Set `ADMIN_PASSWORD`, `SESSION_SECRET`, `NODE_ENV=production`.
- Uploads + content live in `DATA_DIR` (default `./data`). On hosts with ephemeral disks (Render, Heroku, etc.) mount a persistent volume and point `DATA_DIR` at it, or uploads are lost on redeploy.
- Replace `public/img/logo.svg` with your real white logo; put real social URLs in `SOCIAL` and contact details in `CONTACT` at the top of `views.js`.
