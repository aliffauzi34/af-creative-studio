# AF Creative Studio — Independent Record Label & Music Distribution

Production website, public music catalog, private music submission portal, and full Admin CMS for **AF Creative Studio** (`https://www.afcreative.my.id/`).

Built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, **MongoDB Atlas**, **Prisma ORM**, and **Cloudinary** (with private signed access for submitted audio masters and documents).

---

## Core Features

### Public Website
- **Home (`/`)**: Editorial hero, latest published releases, artists roster, music distribution overview, label story, and final CTA—all managed through the CMS.
- **Music Catalog (`/music` & `/music/[slug]`)**: Filterable by format (Single / EP / Album), genre, artist, release year, and keyword search. Individual release pages include tracklists, credits, streaming links, and Open Graph / `MusicAlbum` JSON-LD metadata.
- **Artists (`/artists` & `/artists/[slug]`)**: Published artist profiles with biographies, streaming/social links, and linked discographies.
- **Music Distribution (`/distribution`)**: Clear 5-stage workflow and editable collaboration terms without exaggerated claims.
- **Submit Your Music (`/submit`)**: Validated artist & release form with client-to-cloud signed direct uploads, real upload progress bars, private storage (`type: "private"`), rights/privacy consent, database persistence, and unique reference code generation.
- **About (`/about`)**, **Contact (`/contact`)**, and **Privacy (`/privacy`)**: CMS-driven content and database-backed contact inquiry form.
- **SEO**: Dynamic page metadata, `sitemap.xml`, `robots.txt`, canonical URLs, and dynamic favicon/Open Graph asset support.

### Admin Dashboard (`/admin`)
- **Authentication & RBAC (`/admin/login`, `/admin/setup`)**: `scrypt` password hashing with `timingSafeEqual`, HTTP-only HMAC-signed cookies backed by MongoDB `AdminSession` records, CSRF origin checks, rate limiting, and `SUPER_ADMIN` / `ADMIN` / `EDITOR` roles. Public registration is disabled.
- **Dashboard (`/admin`)**: Real-time MongoDB metrics and recent submissions queue.
- **Website Settings (`/admin/settings`)**: Update brand details, upload/replace Primary Logo, Dark Logo, Light Logo, Favicon, and Open Graph image, customize theme hex colors, contact details, social channels, and footer links.
- **Homepage Editor (`/admin/homepage`)** & **Pages Editor (`/admin/pages`)**: Edit headings, copy, images, CTAs, and section visibility across all public pages.
- **Music Releases (`/admin/releases`)** & **Artists (`/admin/artists`)**: Full CRUD with publish/unpublish and feature toggles, collaborators, tracklists, and artwork uploads.
- **Music Submissions (`/admin/submissions`)**: Search and status filtering (`PENDING`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`, `RELEASED`), built-in authenticated HTML5 audio player, private artwork preview, signed original file downloads, status history log, and private internal notes.
- **Contact Messages (`/admin/messages`)**, **Navigation Settings (`/admin/navigation`)**, **SEO Settings (`/admin/seo`)**, and **Admin Users (`/admin/users`)**.

---

## Environment Variables

Copy `.env.example` to `.env` for local development or configure all required keys in **Vercel Project Settings → Environment Variables**:

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | **Yes** | MongoDB Atlas connection URI including database name (`/af_creative_studio`) |
| `AUTH_SECRET` | **Yes** | Random 64-character hex string for signing session cookies |
| `NEXT_PUBLIC_SITE_URL` | **Yes** | Production URL (`https://www.afcreative.my.id`) |
| `CLOUDINARY_CLOUD_NAME` | **Yes (Prod)** | Cloudinary cloud name for public CMS images and private submission storage |
| `CLOUDINARY_API_KEY` | **Yes (Prod)** | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | **Yes (Prod)** | Cloudinary API secret for upload signatures and short-lived private downloads |
| `ADMIN_SETUP_TOKEN` | Optional | Optional shared secret required on `/admin/setup` before creating the first `SUPER_ADMIN` |
| `ADMIN_INIT_EMAIL` / `NAME` / `PASSWORD` | Optional | Used only when running `npm run admin:create` from the CLI |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `ADMIN_NOTIFICATION_EMAIL` | Optional | Enables email notifications for new music submissions and contact inquiries |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Optional | Distributed rate limiting across serverless instances (falls back to in-memory if omitted) |

Generate a secure `AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Local Development Setup

```bash
npm install
cp .env.example .env
# Set DATABASE_URL and AUTH_SECRET in .env
npx prisma db push
npm run db:seed
npm run dev
```

Note: In local development (`NODE_ENV !== "production"`), if Cloudinary environment variables are omitted, file uploads automatically fall back to `.local-storage/` (gitignored). In production (`VERCEL=1` or `NODE_ENV=production`), Cloudinary must be configured; local filesystem storage is disabled.

---

## Vercel & MongoDB Atlas Deployment Guide

1. **Provision MongoDB Atlas**: Create a MongoDB Atlas cluster, create a database user, allow Vercel network access (`0.0.0.0/0` in Atlas Network Access for serverless functions), and copy the connection URI with database path (e.g. `mongodb+srv://USER:PASS@CLUSTER.mongodb.net/af_creative_studio?retryWrites=true&w=majority`) as `DATABASE_URL`.
2. **Configure Cloudinary**: Create a Cloudinary account and add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
   - In Cloudinary Security Settings, ensure **Private** and **Authenticated** delivery types remain restricted (unsigned delivery disabled) so submitted audio masters stay private.
3. **Import into Vercel**:
   - Connect the GitHub repository in Vercel.
   - Add all required environment variables from `.env.example` under **Settings → Environment Variables**.
   - Build command: `npx prisma db push && npm run build` (or run `npx prisma db push` once against your production Atlas cluster before deploying).
4. **Seed Default CMS Content** (optional — `/admin/setup` also initializes default settings and pages automatically):
   ```bash
   DATABASE_URL="your-prod-db-url" npm run db:seed
   ```
5. **Create Your First Admin Account**:
   - **Option A (Browser)**: Visit `https://www.afcreative.my.id/admin/setup` (only accessible when zero admin accounts exist; enter `ADMIN_SETUP_TOKEN` if configured) to create the initial `SUPER_ADMIN`. Once created, `/admin/setup` locks permanently.
   - **Option B (CLI)**:
     ```bash
     DATABASE_URL="your-prod-db-url" ADMIN_INIT_EMAIL="admin@afcreative.my.id" ADMIN_INIT_NAME="Label Admin" ADMIN_INIT_PASSWORD="StrongPassword123!" npm run admin:create
     ```
6. **Sign In**: Open `/admin/login` and begin publishing artists, releases, and customizing settings.
