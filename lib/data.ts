export type Video = {
  id: string;
  title: string;
  tag: string;
};

// Ganti "title" & "tag" sesuai project aslinya kapan aja.
export const shorts: Video[] = [
  { id: "dzTOlioyLbg", title: "Shorts Edit — 01", tag: "Faceless" },
  { id: "oKi4hgg0b_E", title: "Shorts Edit — 02", tag: "Faceless" },
  { id: "ywgV8Iti65o", title: "Shorts Edit — 03", tag: "Storytelling" },
  { id: "SllVSzSkNpc", title: "Shorts Edit — 04", tag: "Faceless" },
  { id: "01kSQKnewTs", title: "Shorts Edit — 05", tag: "Motion Text" },
  { id: "D8odS_4B6zc", title: "Shorts Edit — 06", tag: "Faceless" },
];

export const longform: Video[] = [
  { id: "lKNonI7RTEM", title: "Long-Form Edit — 01", tag: "YouTube" },
  { id: "7rkZJacba6Y", title: "Long-Form Edit — 02", tag: "YouTube" },
  { id: "x3tuis9zvhk", title: "Long-Form Edit — 03", tag: "Storytelling" },
  { id: "-6uWJCfGbz4", title: "Long-Form Edit — 04", tag: "YouTube" },
  { id: "4K4vPxSV0mQ", title: "Long-Form Edit — 05", tag: "YouTube" },
];

export const services = [
  {
    track: "V1",
    name: "Short-Form Editing",
    desc: "Reels, TikTok, dan YouTube Shorts yang dipotong buat nahan orang di 3 detik pertama sampai selesai.",
  },
  {
    track: "V2",
    name: "Long-Form Editing",
    desc: "Video YouTube utuh — dari hook di awal, pacing di tengah, sampai outro yang jaga watch time.",
  },
  {
    track: "A1",
    name: "Motion & Caption",
    desc: "Motion text, caption dinamis, dan graphic overlay — ciri khas konten faceless yang gampang diikuti.",
  },
  {
    track: "A2",
    name: "Color & Sound",
    desc: "Color grading konsisten plus sound design & voice over sync, biar hasil akhir terasa 'jadi'.",
  },
];

export const pricing = [
  {
    tag: "PAKET 01",
    name: "Edit Only",
    price: "Rp19.000",
    unit: "/ menit",
    desc: "Naskah, voice over, dan footage udah lengkap dari kamu — AF Creative Studio tinggal proses jadi konten yang rapi & siap tayang.",
    includes: [
      "Naskah, voice over & footage dari klien",
      "Cutting, pacing & transisi",
      "Motion text & caption",
      "Revisi 1x (minor)",
    ],
    highlight: false,
  },
  {
    tag: "PAKET 02",
    name: "Edit + Voice Over",
    price: "Rp39.000",
    unit: "/ menit",
    desc: "Naskah udah kamu siapin, AF Creative Studio lengkapi dengan voice over dan tambahan footage biar hasilnya lebih hidup.",
    includes: [
      "Naskah dari klien",
      "Voice over & tambahan footage",
      "Motion text, caption & color grading",
      "Revisi 3x (minor)",
    ],
    highlight: true,
  },
  {
    tag: "PAKET 03",
    name: "Full Production",
    price: "Rp49.000",
    unit: "/ menit",
    desc: "Kirim brief aja — naskah, voice over, sampai footage sepenuhnya digarap AF Creative Studio dari nol.",
    includes: [
      "Naskah / scriptwriting",
      "Voice over & full footage produksi",
      "Motion text, caption & color grading",
      "Revisi 5x (minor)",
    ],
    highlight: false,
  },
];

export const process = [
  {
    step: "01",
    title: "Pilih Paket",
    desc: "Tentuin paket sesuai kebutuhan — Edit Only, Edit + Voice Over, atau Full Production.",
  },
  {
    step: "02",
    title: "Diskusi & Brief",
    desc: "Ngobrol dulu soal detail project — gaya edit, referensi, dan materi yang mau dipakai.",
  },
  {
    step: "03",
    title: "DP 50%",
    desc: "Kalau brief-nya udah oke, bayar DP setengah dulu buat mulai pengerjaan.",
  },
  {
    step: "04",
    title: "Pengerjaan",
    desc: "Video digarap — estimasi 3 hari kerja per video, bisa lebih cepat tergantung antrian.",
  },
  {
    step: "05",
    title: "Preview & Revisi",
    desc: "Hasil preview dikirim buat dicek, revisi sesuai jatah paket (revisi minor, bukan ubah konsep awal).",
  },
  {
    step: "06",
    title: "Pelunasan & Kirim",
    desc: "Setelah oke, pelunasan sisa pembayaran, lalu file final dikirim.",
  },
];


export const CONTACT_EMAIL = "contact@afcreative.my.id";
export const CONTACT_WHATSAPP = "6285607945483";
export const CONTACT_WHATSAPP_DISPLAY = "0856-0794-5483";
export const LOCATION = "Magetan, Jawa Timur, Indonesia";
export const SITE_URL = "https://afcreative.my.id";
