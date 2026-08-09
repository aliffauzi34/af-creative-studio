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

export const process = [
  {
    step: "01",
    title: "Brief & Referensi",
    desc: "Kirim raw footage, referensi gaya edit, dan platform tujuan (Shorts, Reels, atau YouTube).",
  },
  {
    step: "02",
    title: "Rough Cut",
    desc: "AF Creative Studio susun draft pertama sesuai brief — struktur, pacing, dan hook diatur di sini.",
  },
  {
    step: "03",
    title: "Revisi",
    desc: "Diskusi bareng, revisi sampai ritme dan detailnya pas dengan yang kamu mau.",
  },
  {
    step: "04",
    title: "Final Delivery",
    desc: "Export sesuai spek platform — ratio, durasi, resolusi — siap upload.",
  },
];

export const CONTACT_EMAIL = "contact@afcreative.my.id";
export const SITE_URL = "https://afcreative.my.id";
