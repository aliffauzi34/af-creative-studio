export interface SocialLink {
  label: string;
  url: string;
}

export interface FooterLink {
  label: string;
  href: string;
  openInNewTab?: boolean;
}

export interface TrackItem {
  number: number;
  title: string;
  duration?: string;
}

export interface StreamingLink {
  platform: string;
  url: string;
}

export interface WebsiteSettingsIdTranslation {
  tagline?: string;
  description?: string;
  heroLabel?: string;
  heroTitle?: string;
  heroDescription?: string;
  heroPrimaryCtaLabel?: string;
  heroSecondaryCtaLabel?: string;
  footerDescription?: string;
  footerCopyright?: string;
  seoTitle?: string;
  seoDescription?: string;
}

export interface WebsiteSettingsData {
  id: string;
  siteName: string;
  tagline: string;
  description: string;
  primaryLogoUrl: string;
  darkLogoUrl: string;
  lightLogoUrl: string;
  faviconUrl: string;
  ogImageUrl: string;
  heroLabel: string;
  heroTitle: string;
  heroDescription: string;
  heroArtworkUrl: string;
  heroPrimaryCtaLabel: string;
  heroPrimaryCtaHref: string;
  heroSecondaryCtaLabel: string;
  heroSecondaryCtaHref: string;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  contactEmail: string;
  businessPhone: string;
  location: string;
  instagramUrl: string;
  youtubeUrl: string;
  tiktokUrl: string;
  spotifyUrl: string;
  otherSocialLinks: SocialLink[];
  footerDescription: string;
  footerCopyright: string;
  footerLinks: FooterLink[];
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  canonicalBaseUrl: string;
  translations?: {
    id?: WebsiteSettingsIdTranslation;
  };
}

export interface NavigationItemData {
  id: string;
  label: string;
  labelId?: string;
  href: string;
  location: "HEADER" | "FOOTER";
  order: number;
  isVisible: boolean;
  isPrimaryCta: boolean;
  openInNewTab: boolean;
}

export interface HomeSectionsContent {
  releasesLabel: string;
  releasesHeading: string;
  releasesDescription: string;
  releasesCtaLabel: string;
  releasesVisible: boolean;
  artistsLabel: string;
  artistsHeading: string;
  artistsDescription: string;
  artistsVisible: boolean;
  distributionLabel: string;
  distributionHeading: string;
  distributionDescription: string;
  distributionProcessSummary: string;
  distributionCtaLabel: string;
  distributionCtaHref: string;
  distributionVisible: boolean;
  aboutLabel: string;
  aboutHeading: string;
  aboutBody: string;
  aboutImageUrl: string;
  aboutCtaLabel: string;
  aboutCtaHref: string;
  aboutVisible: boolean;
  finalCtaHeading: string;
  finalCtaDescription: string;
  finalCtaLabel: string;
  finalCtaHref: string;
  finalCtaVisible: boolean;
}

export interface DistributionStep {
  step: string;
  title: string;
  description: string;
}

export interface DistributionPageSections {
  label: string;
  heading: string;
  intro: string;
  imageUrl: string;
  stepsHeading: string;
  steps: DistributionStep[];
  termsHeading: string;
  termsBody: string;
  ctaLabel: string;
  ctaHref: string;
  showSteps: boolean;
  showTerms: boolean;
}

export interface AboutPageSections {
  label: string;
  heading: string;
  intro: string;
  storyHeading: string;
  storyBody: string;
  imageUrl: string;
  focusHeading: string;
  focusBody: string;
  pillars: { code: string; title: string; description: string }[];
  ctaLabel: string;
  ctaHref: string;
  showFocus: boolean;
}

export interface ContactPageSections {
  label: string;
  heading: string;
  intro: string;
  imageUrl: string;
  officeHoursNote: string;
  ctaLabel: string;
  ctaHref: string;
  showForm: boolean;
}

export interface CatalogPageSections {
  label: string;
  heading: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
  ctaLabel: string;
  ctaHref: string;
}

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettingsData = {
  id: "default",
  siteName: "AF Creative Studio",
  tagline: "Independent Music. Creative Vision.",
  description:
    "AF Creative Studio is an independent record label focused on music releases, independent artists, music distribution opportunities, and creative development within the music industry.",
  primaryLogoUrl: "/logo.png",
  darkLogoUrl: "/logo.png",
  lightLogoUrl: "/logo-light.png",
  faviconUrl: "/favicon.ico",
  ogImageUrl: "",
  heroLabel: "00:00 — AF CREATIVE STUDIO",
  heroTitle: "Independent Music.\nCreative Vision.",
  heroDescription:
    "An independent record label and music distribution platform working with artists to bring their music to the world.",
  heroArtworkUrl: "",
  heroPrimaryCtaLabel: "Explore Music",
  heroPrimaryCtaHref: "/music",
  heroSecondaryCtaLabel: "Submit Your Music",
  heroSecondaryCtaHref: "/submit",
  primaryColor: "#172444",
  accentColor: "#E8B93F",
  backgroundColor: "#FFFFFF",
  contactEmail: "contact@afcreative.my.id",
  businessPhone: "",
  location: "",
  instagramUrl: "",
  youtubeUrl: "",
  tiktokUrl: "",
  spotifyUrl: "",
  otherSocialLinks: [],
  footerDescription:
    "An independent record label focused on music releases, independent artists, music distribution opportunities, and creative development.",
  footerCopyright: "© {year} AF Creative Studio. All rights reserved.",
  footerLinks: [
    { label: "Music", href: "/music", openInNewTab: false },
    { label: "Artists", href: "/artists", openInNewTab: false },
    { label: "Distribution", href: "/distribution", openInNewTab: false },
    { label: "Submit Your Music", href: "/submit", openInNewTab: false },
    { label: "About", href: "/about", openInNewTab: false },
    { label: "Contact", href: "/contact", openInNewTab: false },
    { label: "Privacy", href: "/privacy", openInNewTab: false },
  ],
  seoTitle: "AF Creative Studio — Independent Record Label & Music Distribution",
  seoDescription:
    "AF Creative Studio is an independent record label focused on music releases, independent artists, music distribution opportunities, and creative development within the music industry.",
  seoKeywords:
    "AF Creative Studio, independent record label, music distribution, independent artists, music releases, submit music",
  canonicalBaseUrl: "https://www.afcreative.my.id",
};

export const DEFAULT_NAVIGATION_ITEMS: NavigationItemData[] = [
  { id: "nav-home", label: "Home", href: "/", location: "HEADER", order: 1, isVisible: true, isPrimaryCta: false, openInNewTab: false },
  { id: "nav-music", label: "Music", href: "/music", location: "HEADER", order: 2, isVisible: true, isPrimaryCta: false, openInNewTab: false },
  { id: "nav-artists", label: "Artists", href: "/artists", location: "HEADER", order: 3, isVisible: true, isPrimaryCta: false, openInNewTab: false },
  { id: "nav-dist", label: "Distribution", href: "/distribution", location: "HEADER", order: 4, isVisible: true, isPrimaryCta: false, openInNewTab: false },
  { id: "nav-about", label: "About", href: "/about", location: "HEADER", order: 5, isVisible: true, isPrimaryCta: false, openInNewTab: false },
  { id: "nav-contact", label: "Contact", href: "/contact", location: "HEADER", order: 6, isVisible: true, isPrimaryCta: false, openInNewTab: false },
  { id: "nav-submit", label: "Submit Your Music", href: "/submit", location: "HEADER", order: 7, isVisible: true, isPrimaryCta: true, openInNewTab: false },
];

export const DEFAULT_HOME_SECTIONS: HomeSectionsContent = {
  releasesLabel: "01:00 — LATEST RELEASES",
  releasesHeading: "Music Worth Discovering.",
  releasesDescription:
    "Curated singles, EPs, and albums released in collaboration with independent artists.",
  releasesCtaLabel: "View All Releases",
  releasesVisible: true,
  artistsLabel: "02:00 — OUR ARTISTS",
  artistsHeading: "Independent Artists.\nDistinctive Sounds.",
  artistsDescription:
    "Artists collaborating with AF Creative Studio across release preparation, presentation, and distribution.",
  artistsVisible: true,
  distributionLabel: "03:00 — MUSIC DISTRIBUTION",
  distributionHeading: "Your Music Deserves to Be Heard.",
  distributionDescription:
    "Have music ready for release? AF Creative Studio welcomes submissions from independent artists interested in working with our label.",
  distributionProcessSummary:
    "Every submission goes through a structured review covering audio quality, artwork readiness, rights verification, and release scheduling. Submissions are evaluated on creative fit and readiness—never automated or guaranteed.",
  distributionCtaLabel: "Submit Your Music",
  distributionCtaHref: "/submit",
  distributionVisible: true,
  aboutLabel: "04:00 — ABOUT AF CREATIVE STUDIO",
  aboutHeading: "Built Around Music.\nDriven by Creative Vision.",
  aboutBody:
    "AF Creative Studio is an independent record label dedicated to thoughtful release execution, artist collaboration, and disciplined visual and sonic presentation. We work closely with independent musicians who want their releases prepared and presented with care.",
  aboutImageUrl: "",
  aboutCtaLabel: "Read Our Approach",
  aboutCtaHref: "/about",
  aboutVisible: true,
  finalCtaHeading: "Ready to Release Your Music?",
  finalCtaDescription:
    "Start your next release journey with AF Creative Studio.",
  finalCtaLabel: "Submit Your Music",
  finalCtaHref: "/submit",
  finalCtaVisible: true,
};

export const DEFAULT_DISTRIBUTION_SECTIONS: DistributionPageSections = {
  label: "01:00 — MUSIC DISTRIBUTION",
  heading: "Your Music. Your Vision.\nOur Label.",
  intro:
    "AF Creative Studio partners with independent artists on music releases and distribution preparation. Every project is reviewed carefully before moving into scheduling and release coordination.",
  imageUrl: "",
  stepsHeading: "How Our Release Workflow Works",
  steps: [
    {
      step: "01",
      title: "Submit Your Music",
      description:
        "Artists submit their audio master, cover artwork, release metadata, and ownership information through our secure submission portal.",
    },
    {
      step: "02",
      title: "Review",
      description:
        "AF Creative Studio reviews the submission for musical fit, recording quality, completeness of credits, and rights clarity.",
    },
    {
      step: "03",
      title: "Release Preparation",
      description:
        "Approved submissions proceed to metadata verification, artwork alignment, rights confirmation, and release asset preparation.",
    },
    {
      step: "04",
      title: "Release Scheduling",
      description:
        "Target release windows and launch timelines are coordinated directly with the artist.",
    },
    {
      step: "05",
      title: "Distribution",
      description:
        "The release is prepared and delivered according to the applicable written distribution arrangements agreed between the label and artist.",
    },
  ],
  termsHeading: "Collaboration & Commercial Terms",
  termsBody:
    "Distribution arrangements, rights scope, and commercial terms are discussed and confirmed directly in writing once a submission is approved. Submitting music for review does not guarantee approval, playlist placement, or specific streaming outcomes.",
  ctaLabel: "Submit Your Music",
  ctaHref: "/submit",
  showSteps: true,
  showTerms: true,
};

export const DEFAULT_ABOUT_SECTIONS: AboutPageSections = {
  label: "01:00 — ABOUT THE LABEL",
  heading: "Built Around Music.\nDriven by Creative Vision.",
  intro:
    "AF Creative Studio is an independent record label focused on music releases, independent artists, music distribution opportunities, and creative development within the music industry.",
  storyHeading: "Our Perspective",
  storyBody:
    "Independent music thrives when strong songwriting and authentic identity meet disciplined release execution. AF Creative Studio works with artists who care about how their music sounds, how their visual artwork feels, and how every release is documented and presented.\n\nRather than chasing volume or automated mass uploads, we prioritize clarity in credits, thoughtful visual direction, and straightforward collaboration with every artist we work with.",
  imageUrl: "",
  focusHeading: "What We Focus On",
  focusBody:
    "Four core areas guide how AF Creative Studio supports independent releases.",
  pillars: [
    {
      code: "01",
      title: "Release Curation",
      description:
        "Careful review and selection of singles, EPs, and albums from independent artists.",
    },
    {
      code: "02",
      title: "Artist Presentation",
      description:
        "Consistent visual identity, editorial artist profiles, and complete release documentation.",
    },
    {
      code: "03",
      title: "Distribution Preparation",
      description:
        "Structured preparation of audio masters, artwork, credits, and metadata prior to release.",
    },
    {
      code: "04",
      title: "Creative Development",
      description:
        "Collaborative creative direction aligned with each artist's sonic identity and release goals.",
    },
  ],
  ctaLabel: "Submit Your Music",
  ctaHref: "/submit",
  showFocus: true,
};

export const DEFAULT_CONTACT_SECTIONS: ContactPageSections = {
  label: "01:00 — CONTACT",
  heading: "Get in Touch with\nAF Creative Studio.",
  intro:
    "For artist inquiries, release questions, press requests, or general label correspondence, reach out via email or the inquiry form below. Artists looking to share demos or masters should use our dedicated Music Submission portal.",
  imageUrl: "",
  officeHoursNote:
    "Please allow a few business days for responses. Music demos should be submitted through /submit so audio files and rights information are handled securely.",
  ctaLabel: "Submit Your Music",
  ctaHref: "/submit",
  showForm: true,
};

export const DEFAULT_MUSIC_SECTIONS: CatalogPageSections = {
  label: "01:00 — CATALOG",
  heading: "Music Releases.",
  description:
    "Explore singles, EPs, and albums published under AF Creative Studio.",
  emptyTitle: "Catalog Releases Coming Soon",
  emptyDescription:
    "Published releases added through the AF Creative Studio label catalog will appear here.",
  ctaLabel: "Submit Your Music",
  ctaHref: "/submit",
};

export const DEFAULT_ARTISTS_SECTIONS: CatalogPageSections = {
  label: "01:00 — ROSTER",
  heading: "Independent Artists.",
  description:
    "Artists collaborating with AF Creative Studio on releases and creative direction.",
  emptyTitle: "Artist Profiles Coming Soon",
  emptyDescription:
    "Published artist profiles entered into the label CMS will be showcased here.",
  ctaLabel: "Submit Your Music",
  ctaHref: "/submit",
};

export const DEFAULT_SUBMIT_SECTIONS: CatalogPageSections = {
  label: "01:00 — SUBMISSIONS",
  heading: "Submit Your Music.",
  description:
    "Share your unreleased master, artwork, credits, and rights confirmation for private review by AF Creative Studio.",
  emptyTitle: "",
  emptyDescription: "",
  ctaLabel: "Read Distribution Process",
  ctaHref: "/distribution",
};

export const DEFAULT_PAGES_MAP: Record<
  string,
  { title: string; metaTitle: string; metaDescription: string; sections: unknown }
> = {
  home: {
    title: "Home",
    metaTitle: "AF Creative Studio — Independent Record Label & Music Distribution",
    metaDescription:
      "AF Creative Studio is an independent record label focused on music releases, independent artists, music distribution opportunities, and creative development.",
    sections: DEFAULT_HOME_SECTIONS,
  },
  about: {
    title: "About",
    metaTitle: "About — AF Creative Studio",
    metaDescription:
      "Learn about AF Creative Studio, an independent record label dedicated to music releases, artist presentation, and creative development.",
    sections: DEFAULT_ABOUT_SECTIONS,
  },
  distribution: {
    title: "Music Distribution",
    metaTitle: "Music Distribution — AF Creative Studio",
    metaDescription:
      "Understand how AF Creative Studio reviews submissions, prepares releases, coordinates release scheduling, and handles distribution.",
    sections: DEFAULT_DISTRIBUTION_SECTIONS,
  },
  contact: {
    title: "Contact",
    metaTitle: "Contact — AF Creative Studio",
    metaDescription:
      "Contact AF Creative Studio for artist inquiries, label correspondence, and collaboration opportunities.",
    sections: DEFAULT_CONTACT_SECTIONS,
  },
  music: {
    title: "Music Catalog",
    metaTitle: "Music Catalog — AF Creative Studio",
    metaDescription:
      "Browse published singles, EPs, and albums from independent artists at AF Creative Studio.",
    sections: DEFAULT_MUSIC_SECTIONS,
  },
  artists: {
    title: "Artists",
    metaTitle: "Artists — AF Creative Studio",
    metaDescription:
      "Discover independent artists collaborating with AF Creative Studio.",
    sections: DEFAULT_ARTISTS_SECTIONS,
  },
  submit: {
    title: "Submit Your Music",
    metaTitle: "Submit Your Music — AF Creative Studio",
    metaDescription:
      "Submit your music release privately to AF Creative Studio for label review and distribution consideration.",
    sections: DEFAULT_SUBMIT_SECTIONS,
  },
};

export const DEFAULT_WEBSITE_SETTINGS_ID: WebsiteSettingsIdTranslation = {
  tagline: "Musik Independen. Visi Kreatif.",
  description:
    "AF Creative Studio adalah label rekaman independen yang berfokus pada perilisan musik, pengembangan artis independen, peluang distribusi musik, dan arah kreatif di industri musik.",
  heroLabel: "00:00 — AF CREATIVE STUDIO",
  heroTitle: "Musik Independen.\nVisi Kreatif.",
  heroDescription:
    "Label rekaman independen dan platform distribusi musik yang bekerja bersama para artis untuk membawa karya mereka ke dunia.",
  heroPrimaryCtaLabel: "Jelajahi Musik",
  heroSecondaryCtaLabel: "Kirim Musikmu",
  footerDescription:
    "Label rekaman independen yang berfokus pada perilisan musik terarah, kolaborasi artis, dan pengembangan kreatif.",
  footerCopyright: "© {year} AF Creative Studio. Hak cipta dilindungi.",
  seoTitle:
    "AF Creative Studio — Label Rekaman Independen & Distribusi Musik",
  seoDescription:
    "AF Creative Studio adalah label rekaman independen yang berfokus pada rilisan musik, artis independen, peluang distribusi musik, dan pengembangan kreatif.",
};

export const DEFAULT_NAV_LABELS_ID: Record<string, string> = {
  "/": "Beranda",
  "/music": "Musik",
  "/artists": "Artis",
  "/distribution": "Distribusi",
  "/about": "Tentang",
  "/contact": "Kontak",
  "/submit": "Kirim Musikmu",
  "/privacy": "Privasi",
  Home: "Beranda",
  Music: "Musik",
  Artists: "Artis",
  Distribution: "Distribusi",
  About: "Tentang",
  Contact: "Kontak",
  "Submit Your Music": "Kirim Musikmu",
  Privacy: "Privasi",
};

export const DEFAULT_HOME_SECTIONS_ID: HomeSectionsContent = {
  releasesLabel: "01:00 — RILISAN TERBARU",
  releasesHeading: "Musik yang Layak Ditemukan.",
  releasesDescription:
    "Single, EP, dan album terkurasi yang dirilis melalui kolaborasi bersama artis independen.",
  releasesCtaLabel: "Lihat Semua Rilisan",
  releasesVisible: true,
  artistsLabel: "02:00 — ARTIS KAMI",
  artistsHeading: "Artis Independen.\nKarakter Suara Berbeda.",
  artistsDescription:
    "Artis yang berkolaborasi bersama AF Creative Studio dalam persiapan rilis, presentasi, dan distribusi musik.",
  artistsVisible: true,
  distributionLabel: "03:00 — DISTRIBUSI MUSIK",
  distributionHeading: "Musikmu Layak Didengar.",
  distributionDescription:
    "Punya karya yang siap dirilis? AF Creative Studio menerima pengiriman musik dari artis independen yang tertarik berkolaborasi dengan label kami.",
  distributionProcessSummary:
    "Setiap karya yang masuk melewati peninjauan terstruktur mencakup kualitas audio, kesiapan artwork, verifikasi hak, dan penjadwalan rilis. Seluruh pengiriman dinilai berdasarkan kecocokan kreatif dan kesiapan rilisan—bukan proses otomatis ataupun jaminan persetujuan.",
  distributionCtaLabel: "Kirim Musikmu",
  distributionCtaHref: "/submit",
  distributionVisible: true,
  aboutLabel: "04:00 — TENTANG AF CREATIVE STUDIO",
  aboutHeading: "Dibangun dari Musik.\nDigerakkan oleh Visi Kreatif.",
  aboutBody:
    "AF Creative Studio adalah label rekaman independen yang berdedikasi pada eksekusi perilisan yang matang, kolaborasi artis, serta penyajian visual dan sonik yang disiplin. Kami bekerja dekat bersama musisi independen yang menginginkan setiap rilisannya dipersiapkan secara profesional.",
  aboutImageUrl: "",
  aboutCtaLabel: "Pelajari Pendekatan Kami",
  aboutCtaHref: "/about",
  aboutVisible: true,
  finalCtaHeading: "Siap Merilis Musikmu?",
  finalCtaDescription:
    "Mulai perjalanan rilisan berikutnya bersama AF Creative Studio.",
  finalCtaLabel: "Kirim Musikmu",
  finalCtaHref: "/submit",
  finalCtaVisible: true,
};

export const DEFAULT_DISTRIBUTION_SECTIONS_ID: DistributionPageSections = {
  label: "01:00 — DISTRIBUSI MUSIK",
  heading: "Musikmu. Visimu.\nLabel Kami.",
  intro:
    "AF Creative Studio bermitra dengan artis independen dalam persiapan rilisan dan koordinasi distribusi musik. Setiap proyek ditinjau secara cermat sebelum memasuki tahap penjadwalan.",
  imageUrl: "",
  stepsHeading: "Bagaimana Alur Rilis Bekerja",
  steps: [
    {
      step: "01",
      title: "Kirim Musikmu",
      description:
        "Artis mengirimkan master audio, cover artwork, metadata rilisan, serta informasi kepemilikan hak melalui portal pengiriman privat.",
    },
    {
      step: "02",
      title: "Peninjauan",
      description:
        "AF Creative Studio meninjau karya berdasarkan kesesuaian musikal, kualitas rekaman, kelengkapan kredit, dan kejelasan hak.",
    },
    {
      step: "03",
      title: "Persiapan Rilisan",
      description:
        "Pengiriman yang disetujui masuk ke tahap verifikasi metadata, penyesuaian artwork, konfirmasi hak, dan penyiapan materi rilis.",
    },
    {
      step: "04",
      title: "Penjadwalan Rilis",
      description:
        "Tanggal target dan lini masa peluncuran dikoordinasikan secara langsung bersama artis.",
    },
    {
      step: "05",
      title: "Distribusi",
      description:
        "Rilisan dipersiapkan dan disalurkan sesuai perjanjian distribusi tertulis yang disepakati antara label dan artis.",
    },
  ],
  termsHeading: "Kolaborasi & Ketentuan Komersial",
  termsBody:
    "Skema distribusi, cakupan hak, dan ketentuan komersial dibahas dan disepakati secara tertulis setelah pengiriman disetujui. Mengirimkan musik untuk ditinjau tidak menjamin persetujuan rilis, penempatan playlist, atau hasil streaming tertentu.",
  ctaLabel: "Kirim Musikmu",
  ctaHref: "/submit",
  showSteps: true,
  showTerms: true,
};

export const DEFAULT_ABOUT_SECTIONS_ID: AboutPageSections = {
  label: "01:00 — TENTANG LABEL",
  heading: "Dibangun dari Musik.\nDigerakkan oleh Visi Kreatif.",
  intro:
    "AF Creative Studio adalah label rekaman independen yang berfokus pada rilisan musik, artis independen, peluang distribusi musik, serta pengembangan kreatif di industri musik.",
  storyHeading: "Perspektif Kami",
  storyBody:
    "Musik independen berkembang kuat ketika penulisan lagu yang jujur bertemu dengan eksekusi perilisan yang terarah. AF Creative Studio bekerja bersama artis yang peduli pada kualitas suara, identitas visual artwork, dan dokumentasi kredit setiap karya.\n\nAlih-alih mengejar kuantitas unggahan massal, kami mengutamakan kejelasan kredit, arah visual yang terkurasi, serta kolaborasi langsung yang transparan bersama setiap artis.",
  imageUrl: "",
  focusHeading: "Fokus Utama Kami",
  focusBody:
    "Empat pilar utama yang menjadi landasan kerja AF Creative Studio dalam mendukung rilisan independen.",
  pillars: [
    {
      code: "01",
      title: "Kurasi Rilisan",
      description:
        "Peninjauan dan seleksi single, EP, serta album dari artis independen secara cermat.",
    },
    {
      code: "02",
      title: "Presentasi Artis",
      description:
        "Identitas visual yang konsisten, profil artis editorial, dan dokumentasi rilisan yang lengkap.",
    },
    {
      code: "03",
      title: "Persiapan Distribusi",
      description:
        "Penyiapan master audio, artwork, kredit, dan metadata secara terstruktur sebelum perilisan.",
    },
    {
      code: "04",
      title: "Pengembangan Kreatif",
      description:
        "Arahan kreatif kolaboratif yang selaras dengan karakter sonik dan tujuan rilisan artis.",
    },
  ],
  ctaLabel: "Kirim Musikmu",
  ctaHref: "/submit",
  showFocus: true,
};

export const DEFAULT_CONTACT_SECTIONS_ID: ContactPageSections = {
  label: "01:00 — KONTAK",
  heading: "Terhubung dengan\nAF Creative Studio.",
  intro:
    "Untuk pertanyaan artis, informasi rilisan, kebutuhan pers, atau korespondensi umum label, hubungi kami melalui email atau formulir di bawah ini. Pengiriman demo atau master musik wajib dilakukan melalui portal Kirim Musikmu.",
  imageUrl: "",
  officeHoursNote:
    "Mohon tunggu beberapa hari kerja untuk balasan pesan. Demo musik harus dikirim melalui /submit agar file audio dan informasi hak ditangani secara privat.",
  ctaLabel: "Kirim Musikmu",
  ctaHref: "/submit",
  showForm: true,
};

export const DEFAULT_MUSIC_SECTIONS_ID: CatalogPageSections = {
  label: "01:00 — KATALOG",
  heading: "Katalog Rilisan Musik.",
  description:
    "Jelajahi single, EP, dan album yang diterbitkan di bawah AF Creative Studio.",
  emptyTitle: "Rilisan Katalog Segera Hadir",
  emptyDescription:
    "Rilisan terpublikasi yang ditambahkan melalui CMS katalog label AF Creative Studio akan muncul di sini.",
  ctaLabel: "Kirim Musikmu",
  ctaHref: "/submit",
};

export const DEFAULT_ARTISTS_SECTIONS_ID: CatalogPageSections = {
  label: "01:00 — ROSTER",
  heading: "Artis Independen.",
  description:
    "Para artis yang berkolaborasi dengan AF Creative Studio dalam perilisan karya dan pengembangan kreatif.",
  emptyTitle: "Profil Artis Segera Hadir",
  emptyDescription:
    "Profil artis yang dipublikasikan melalui CMS label akan ditampilkan di sini.",
  ctaLabel: "Kirim Musikmu",
  ctaHref: "/submit",
};

export const DEFAULT_SUBMIT_SECTIONS_ID: CatalogPageSections = {
  label: "01:00 — PENGIRIMAN KARYA",
  heading: "Kirim Musikmu.",
  description:
    "Kirimkan master rekaman yang belum dirilis, artwork, kredit lengkap, dan konfirmasi hak untuk ditinjau secara privat oleh AF Creative Studio.",
  emptyTitle: "",
  emptyDescription: "",
  ctaLabel: "Baca Alur Distribusi",
  ctaHref: "/distribution",
};

export const DEFAULT_PAGES_MAP_ID: Record<
  string,
  { title: string; metaTitle: string; metaDescription: string; sections: unknown }
> = {
  home: {
    title: "Beranda",
    metaTitle:
      "AF Creative Studio — Label Rekaman Independen & Distribusi Musik",
    metaDescription:
      "AF Creative Studio adalah label rekaman independen yang berfokus pada rilisan musik, artis independen, peluang distribusi musik, dan pengembangan kreatif.",
    sections: DEFAULT_HOME_SECTIONS_ID,
  },
  about: {
    title: "Tentang",
    metaTitle: "Tentang — AF Creative Studio",
    metaDescription:
      "Kenali AF Creative Studio, label rekaman independen yang berdedikasi pada perilisan musik, presentasi artis, dan arah kreatif.",
    sections: DEFAULT_ABOUT_SECTIONS_ID,
  },
  distribution: {
    title: "Distribusi Musik",
    metaTitle: "Distribusi Musik — AF Creative Studio",
    metaDescription:
      "Pelajari bagaimana AF Creative Studio meninjau karya, menyiapkan rilisan, mengatur jadwal rilis, dan mengelola distribusi musik.",
    sections: DEFAULT_DISTRIBUTION_SECTIONS_ID,
  },
  contact: {
    title: "Kontak",
    metaTitle: "Kontak — AF Creative Studio",
    metaDescription:
      "Hubungi AF Creative Studio untuk pertanyaan artis, kerja sama label, dan korespondensi musik.",
    sections: DEFAULT_CONTACT_SECTIONS_ID,
  },
  music: {
    title: "Katalog Musik",
    metaTitle: "Katalog Musik — AF Creative Studio",
    metaDescription:
      "Jelajahi single, EP, dan album dari artis independen di AF Creative Studio.",
    sections: DEFAULT_MUSIC_SECTIONS_ID,
  },
  artists: {
    title: "Artis",
    metaTitle: "Artis — AF Creative Studio",
    metaDescription:
      "Temukan para artis independen yang berkolaborasi bersama AF Creative Studio.",
    sections: DEFAULT_ARTISTS_SECTIONS_ID,
  },
  submit: {
    title: "Kirim Musikmu",
    metaTitle: "Kirim Musikmu — AF Creative Studio",
    metaDescription:
      "Kirimkan rilisan musik Anda secara privat kepada AF Creative Studio untuk peninjauan label dan peluang distribusi.",
    sections: DEFAULT_SUBMIT_SECTIONS_ID,
  },
};
