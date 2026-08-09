# AF Creative Studio — Portfolio Website

Website portofolio one-page untuk jasa video editing, dibangun dengan
Next.js 16 (App Router) + Tailwind CSS v4.

## Menjalankan secara lokal

```bash
npm install
npm run dev
```

Buka http://localhost:3000

## Struktur konten

Semua teks/link yang gampang diganti ada di **`lib/data.ts`**:

- `shorts` — daftar video Shorts (id YouTube, judul, tag)
- `longform` — daftar video long-form
- `services` — 4 layanan (V1/V2/A1/A2)
- `process` — 4 langkah cara kerja
- `CONTACT_EMAIL` — email kontak
- `SITE_URL` — dipakai untuk metadata/SEO, isi dengan domain final

Ganti isi array-nya sesuai kebutuhan (misalnya tambah/kurangi video,
ganti judul, ganti email) — tidak perlu sentuh komponen lain.

Logo ada di `public/logo.png`.

## Deploy ke Vercel

1. Push folder ini ke repo GitHub (baru atau existing).
2. Buka https://vercel.com → **Add New Project** → import repo tersebut.
3. Framework Preset otomatis kedeteksi "Next.js", biarkan default (build
   command `next build`, output otomatis) → klik **Deploy**.
4. Setelah deploy pertama sukses, buka **Project → Settings → Domains**,
   tambahkan domain kamu (misal `afcreative.my.id`).

## Menyambungkan domain yang NS-nya sudah di Cloudflare

Karena NS domain kamu sudah diarahkan ke Cloudflare, kelola DNS record-nya
dari dashboard Cloudflare (bukan dari registrar):

1. Di Vercel → Settings → Domains, setelah kamu tambahkan domain, Vercel
   akan kasih tahu record yang perlu ditambahkan — biasanya:
   - Untuk root domain (`afcreative.my.id`): **A record** ke `76.76.21.21`
   - Untuk `www`: **CNAME** ke `cname.vercel-dns.com`
2. Buka Cloudflare dashboard → domain kamu → **DNS** → tambahkan record
   di atas persis sesuai yang Vercel tampilkan.
3. Set **Proxy status** record tersebut ke **DNS only** (awan abu-abu,
   bukan oranye) — proxy Cloudflare yang aktif kadang bikin validasi SSL
   Vercel gagal.
4. Tunggu beberapa menit sampai Vercel menandai domain sebagai **Valid**
   dan SSL aktif otomatis.

## Catatan soal font

Website ini pakai Google Fonts (Archivo, Inter, JetBrains Mono) lewat
`next/font/google`, yang di-fetch otomatis saat proses build. Build akan
berhasil normal di Vercel karena ada akses internet penuh.
