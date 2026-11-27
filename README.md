# UndoCulture website (Node.js + Express)

    npm install
    ADMIN_PASSWORD=yourpassword SESSION_SECRET=long-random-string npm start

Open http://localhost:3000 — admin at /admin (default password stored as SHA-256: `240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9`; set your own with ADMIN_PASSWORD).

## Adding photos
Log in at `/admin`: every blank box on the site (home departments, Design workfolio, About, each project cover + 4 project images) has an Upload / Remove control. Works before and after deployment. Also edit Marketing stats, project descriptions, add/delete projects, and read contact-form enquiries.

## Deploying
- Set `ADMIN_PASSWORD`, `SESSION_SECRET`, `NODE_ENV=production`.
- Uploads + content live in `DATA_DIR` (default `./data`). On hosts with ephemeral disks (Render, Heroku, etc.) mount a persistent volume and point `DATA_DIR` at it, or uploads are lost on redeploy.
- Replace `public/img/logo.svg` with your real white logo; put real social URLs in `SOCIAL` and contact details in `CONTACT` at the top of `views.js`.
