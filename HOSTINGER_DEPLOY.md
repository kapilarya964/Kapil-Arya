# Deploying EVERDRINK to Hostinger

EVERDRINK is a full-stack **React + Vite + Express.js + PostgreSQL** web application. Because it runs a live Node.js API server and connects to PostgreSQL, deploy it using either:

1. **Hostinger Node.js Web App** (hPanel → Websites → Add Website → Node.js App), OR
2. **Hostinger VPS (Ubuntu)** with PM2 + Nginx + Let's Encrypt SSL.

> **Important:** Standard PHP/HTML-only shared hosting cannot run Express or PostgreSQL.

---

## 1. Prepare a PostgreSQL Database

Provision a PostgreSQL database (Hostinger VPS PostgreSQL, Neon, Supabase, Render, or Cloud SQL) and note these connection values:

- `SQL_HOST` (hostname or Unix socket path)
- `SQL_PORT` (`5432` for standard TCP hosts)
- `SQL_DB_NAME`
- `SQL_USER` / `SQL_PASSWORD` (runtime app user)
- `SQL_ADMIN_USER` / `SQL_ADMIN_PASSWORD` (schema push user; can be the same as `SQL_USER` on self-managed Postgres)
- `SQL_SSL` (`true` for managed cloud PostgreSQL requiring TLS, `false` for local/Unix socket Postgres)

---

## 2. Configure Environment Variables

Copy `.env.example` to `.env` (or add the same keys in Hostinger hPanel → **Environment Variables**). Never commit `.env` to Git.

Required keys:

- `NODE_ENV=production`
- `PORT=3000`
- `APP_URL=https://everdrink.in`
- `SQL_HOST`, `SQL_PORT`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`, `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD`, `SQL_SSL`
- `SESSION_SECRET` (generate a strong random value with `openssl rand -hex 32`)
- `ADMIN_EMAILS=kapilarya964@gmail.com` (comma-separated Google Sign-In admins)
- `ADMIN_PASSCODE` (strong passcode for `/#/admin` fallback login)

Optional email delivery keys (activate automated email notifications & confirmations):

- `BUSINESS_EMAIL_TO=kapilarya964@gmail.com` (or your verified `@everdrink.in` inbox)
- `BUSINESS_EMAIL_FROM=noreply@everdrink.in` (must be verified with your email provider)
- Either `RESEND_API_KEY` **or** `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`

---

## 3. Build, Push Schema & Start

### Option A — Hostinger hPanel (Node.js Web App)
1. Push this project to a private GitHub repository and connect it in Hostinger hPanel (or upload the source without `node_modules` and `.env`).
2. Select **Node.js 22+**.
3. Set:
   - **Install command:** `npm install`
   - **Build command:** `npm run build`
   - **Start command:** `npm start`
4. Add all Environment Variables from Step 2.
5. Run schema push once via SSH/Terminal in the app directory:
   ```bash
   npm run db:push
   ```
6. Start / restart the application and verify `https://your-domain.com/api/health` returns `{"ok":true,"service":"everdrink-api"}`.

### Option B — Hostinger VPS (Ubuntu + PM2 + Nginx)
```bash
# 1. Install Node.js 22+ and PM2
npm install -g pm2

# 2. Install dependencies, push schema, and build frontend
npm ci
npm run db:push
npm run build

# 3. Start with PM2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

Sample Nginx reverse proxy (`/etc/nginx/sites-available/everdrink`):

```nginx
server {
    listen 80;
    server_name everdrink.in www.everdrink.in;

    client_max_body_size 5M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable HTTPS with Certbot:
```bash
sudo certbot --nginx -d everdrink.in -d www.everdrink.in
```

---

## 4. Firebase Google Sign-In Domain Authorization

To allow Google Sign-In on your custom Hostinger domain:
1. Open **Firebase Console → Authentication → Settings → Authorized domains**.
2. Add `everdrink.in` and `www.everdrink.in`.

---

## 5. Persistent Image Uploads

Admin product image uploads are saved inside `public/uploads/`. On VPS deploys this folder persists on disk automatically — back it up alongside your PostgreSQL database before replacing releases.

---

## 6. Post-Deploy Verification Checklist
- `GET /api/health` returns `200 OK`
- Homepage loads at `https://everdrink.in/`
- Admin portal opens at `https://everdrink.in/#/admin`
- Submit a test enquiry and confirm it appears in **Admin → Enquiries & Email**
- Configure SPF, DKIM, and DMARC DNS records for `everdrink.in` in Hostinger DNS Zone before enabling live outbound email
