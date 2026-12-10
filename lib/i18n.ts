export type Locale = "en" | "id";

export const LOCALE_COOKIE = "af_lang";

export function normalizeLocale(value?: string | null): Locale {
  if (!value) return "en";
  const lower = value.trim().toLowerCase();
  return lower === "id" || lower.startsWith("id-") ? "id" : "en";
}

export function formatLocalizedDate(
  date: Date | string,
  locale: Locale = "en"
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(d);
}

export const MESSAGES = {
  en: {
    common: {
      openMenu: "Open menu",
      closeMenu: "Close menu",
      languageLabel: "Language",
      submitMusicFallback: "Submit Your Music",
      details: "Details",
      profile: "Profile",
      backToCatalog: "Back to Catalog",
      allArtists: "All Artists",
      fullCatalog: "Full Catalog",
      shareRelease: "Share Release",
      linkCopied: "Link Copied",
      contactLabel: "Contact Label",
      exploreArtists: "Explore Artists",
      viewArtistDirectory: "View Artist Directory",
      fullWorkflow: "Full Workflow",
      independentArtist: "Independent Artist",
      feat: "feat.",
      with: "with",
      by: "By",
      label: "Label",
    },
    header: {
      navAria: "Primary Navigation",
      mobileNavAria: "Mobile Navigation",
    },
    footer: {
      navigation: "Navigation",
      labelDesk: "Label Desk",
      channels: "Channels",
    },
    home: {
      focusLabel: "Focus",
      focusValue: "Independent Releases",
      operationsLabel: "Operations",
      operationsValue: "Music Distribution",
      arLabel: "A&R",
      arValue: "Open Submissions",
      editionLabel: "EDITION // LABEL",
      plateLabel: "LABEL EDITION // AF-00",
      stereoMaster: "STEREO MASTER",
      rpm: "33⅓ RPM",
      independent: "INDEPENDENT",
      demoDesk: "Demo Desk",
      catalogOpen: "CATALOG // OPEN FOR CURATION",
      emptyReleasesHeading: "Published releases will appear here.",
      emptyReleasesBody:
        "AF Creative Studio publishes curated singles, EPs, and albums managed directly through our label catalog. Independent artists with upcoming material are invited to submit their music for review.",
      rosterShowcase: "ROSTER // EDITORIAL SHOWCASE",
      emptyArtistsBody:
        "Artist profiles published in the AF Creative Studio CMS are featured here. We showcase only active collaborators and verified releases.",
      colophon: "COLOPHON",
      independentRecordLabel: "Independent Record Label",
      categoryLabel: "Category",
      categoryValue: "Record Label & Distribution",
      contactLabel: "Contact",
      nextReleaseLabel: "05:00 — NEXT RELEASE",
    },
    music: {
      allFormats: "All Formats",
      single: "Single",
      ep: "EP",
      album: "Album",
      searchPlaceholder: "Search title, artist, genre...",
      searchButton: "Search",
      allGenres: "All Genres",
      allArtists: "All Artists",
      allYears: "All Years",
      resetFilters: "Reset filters",
      updating: "Updating...",
      showingPrefix: "Showing",
      releaseSingular: "release",
      releasePlural: "releases",
      noMatching: "NO MATCHING RELEASES",
      catalogTag: "CATALOG",
      noMatchingHeading: "No releases matched your current filters.",
      noMatchingBody:
        "Try clearing one or more filters or searching with different keywords.",
      clearAllFilters: "Clear All Filters",
      listenOn: "Listen On",
      releaseDate: "Release Date",
      format: "Format",
      releaseNotes: "Release Notes",
      tracklist: "Tracklist",
      songwriterCredits: "Songwriter Credits",
      producerCredits: "Producer Credits",
    },
    artists: {
      rosterTag: "ROSTER",
      biography: "Biography",
      fallbackBioPrefix: "Artist profile managed by",
      streamingPlatforms: "Streaming Platforms",
      socialChannels: "Social Channels",
      discography: "Discography",
      releasesBy: "Releases by",
      noReleasesLinked: "No published releases linked to this artist yet.",
    },
    distribution: {
      releaseProcessLabel: "02:00 — RELEASE PROCESS",
      stagesBadge: "5 STAGES // HUMAN REVIEW",
      termsLabel: "03:00 — TERMS & CLARITY",
    },
    about: {
      storyLabel: "02:00 — LABEL STORY",
      practiceLabel: "03:00 — PRACTICE",
      identityLabel: "IDENTITY",
      ctaQuestionPrefix: "Interested in releasing with",
      ctaQuestionDesc:
        "Submit unreleased recordings and project details through our submission portal.",
    },
    contact: {
      directChannels: "Direct Channels",
      emailLabel: "Email",
      phoneLabel: "Business Phone",
      locationLabel: "Location",
      socialChannels: "Social & Channels",
      demosHeading: "Music Demos & Masters",
      form: {
        successTag: "Message Received",
        successTitle: "Thank you for contacting AF Creative Studio.",
        successBody:
          "Your inquiry has been logged for our team to review. Reference ID:",
        sendAnother: "Send Another Message",
        fullName: "Full Name *",
        namePlaceholder: "Your name",
        email: "Email Address *",
        emailPlaceholder: "you@example.com",
        category: "Inquiry Category",
        subject: "Subject *",
        subjectPlaceholder: "Topic of your inquiry",
        message: "Message *",
        messagePlaceholder: "Tell us how we can assist...",
        sending: "Sending...",
        sendInquiry: "Send Inquiry",
        categories: {
          General: "General",
          "Artist Inquiry": "Artist Inquiry",
          "Distribution Partnership": "Distribution Partnership",
          "Press & Licensing": "Press & Licensing",
          "Rights & Clearance": "Rights & Clearance",
        },
      },
    },
    submit: {
      successTag: "Submission Persisted // Private A&R Queue",
      successTitle: "Your Music Has Been Received.",
      successIntroPre: "Thank you,",
      successIntroMid: "has been uploaded privately and logged for review by",
      referenceLabel: "Unique Submission Reference",
      referenceNote:
        "Keep this reference code for any correspondence regarding this submission. Submitted audio files remain private and are never published automatically.",
      submitAnother: "Submit Another Release",
      exploreCatalog: "Explore Catalog",
      errNoAudio:
        "Please attach your audio master file (WAV preferred, MP3 optional).",
      errNoArtwork: "Please attach cover artwork (JPG, PNG, or WEBP).",
      errConsent:
        "Please confirm rights authorization and accept the privacy notice.",
      errAudioType:
        "Audio master must be WAV (preferred), MP3, FLAC, AAC, or M4A.",
      errAudioSize: "Audio master exceeds the 150 MB limit.",
      errArtworkType: "Cover artwork must be JPG, PNG, or WEBP.",
      errArtworkSize: "Cover artwork exceeds the 15 MB limit.",
      errDocType:
        "Additional document must be PDF, TXT, DOC, DOCX, or ZIP.",
      errDocSize: "Additional document exceeds the 25 MB limit.",
      stageAudio: "Uploading audio master securely...",
      stageArtwork: "Uploading cover artwork...",
      stageDoc: "Uploading supporting document...",
      stageSave: "Saving submission record...",
      sec1: "01 — Artist Information",
      artistName: "Artist / Project Name *",
      artistNamePh: "Stage or band name",
      legalName: "Legal Name (Optional)",
      legalNamePh: "For rights verification",
      email: "Email Address *",
      emailPh: "artist@example.com",
      country: "Country *",
      countryPh: "e.g. Indonesia",
      phone: "Phone Number (Optional)",
      phonePh: "+62 ...",
      socialLinks: "Social Media Links",
      socialLinksPh: "Instagram, TikTok, YouTube, or Spotify profile URLs",
      sec2: "02 — Release Information",
      songTitle: "Song / Release Title *",
      songTitlePh: "Title of track or release",
      releaseType: "Release Type *",
      genre: "Genre *",
      genrePh: "e.g. Indie Pop, Alternative, Electronic, R&B",
      language: "Primary Language *",
      languagePh: "e.g. English, Indonesian, Instrumental",
      preferredReleaseDate: "Preferred Release Date (Optional)",
      previouslyReleased: "Previously Released? *",
      notReleased: "No — Unreleased",
      yesReleased: "Yes — Previously Released",
      songwriters: "Songwriter Information *",
      songwritersPh:
        "List full legal names and roles/splits of all songwriters",
      producers: "Producer Information *",
      producersPh:
        "List producers, mixing/mastering engineers, or beat licensing details",
      copyright: "Copyright Ownership Information *",
      copyrightPh:
        "Confirm master & composition ownership, sample clearances (if any), and rights holders",
      existingLinks: "Existing Streaming Links (Optional)",
      existingLinksPh:
        "Links to prior releases or current catalog (Spotify, Apple Music, YouTube)",
      sec3: "03 — Audio Master & Artwork (Private Upload)",
      privateNote:
        "Uploaded audio masters and supporting files are stored privately for internal review and are never exposed publicly.",
      audioMasterTitle: "Audio Master *",
      audioMasterHint:
        "WAV preferred (MP3, FLAC, AAC, M4A accepted). Max 150 MB.",
      changeAudio: "Change Audio",
      selectAudio: "Select Audio File",
      artworkTitle: "Cover Artwork *",
      artworkHint:
        "JPG, PNG, or WEBP. Square 3000×3000px recommended. Max 15 MB.",
      changeArtwork: "Change Artwork",
      selectArtwork: "Select Artwork",
      docTitle: "Additional Documents",
      docHint:
        "Optional split sheet, press kit, or clearance PDF/DOC/ZIP. Max 25 MB.",
      changeDoc: "Change Document",
      selectDoc: "Attach Document (Optional)",
      sec4: "04 — Rights & Consent",
      rightsCheckbox:
        "I confirm that I have the necessary rights and authorization to submit this music for review. *",
      privacyPrefix:
        "I agree to the handling of my submitted contact details and private audio files as described in the",
      privacyLink: "Privacy Notice",
      noGuaranteeNote:
        "Submission does not guarantee release approval or distribution placement.",
      submittingBtn: "Submitting...",
      submitBtn: "Submit Music for Review",
    },
    privacy: {
      label: "LEGAL // PRIVACY NOTICE",
      title: "Privacy & Submission Handling",
      s1Title: "1. Music Submissions & Private Audio Masters",
      s1BodyPre:
        "Audio files, cover artwork, songwriter/producer credits, ownership information, and supporting documents uploaded through",
      s1BodyPost:
        "are stored privately for internal A&R and release evaluation by authorized personnel. Submitted audio masters are never exposed publicly.",
      s2Title: "2. Contact & Artist Correspondence",
      s2Body:
        "Information provided in submission and contact forms (including artist name, optional legal name, email address, phone number, country, and project details) is used solely to review your music, verify rights readiness, and respond to your inquiry.",
      s3Title: "3. Data Inquiries",
      s3Body:
        "To request updates or deletion of your submission or contact record, please email",
    },
  },
  id: {
    common: {
      openMenu: "Buka menu",
      closeMenu: "Tutup menu",
      languageLabel: "Bahasa",
      submitMusicFallback: "Kirim Musikmu",
      details: "Detail",
      profile: "Profil",
      backToCatalog: "Kembali ke Katalog",
      allArtists: "Semua Artis",
      fullCatalog: "Seluruh Katalog",
      shareRelease: "Bagikan Rilisan",
      linkCopied: "Tautan Disalin",
      contactLabel: "Hubungi Label",
      exploreArtists: "Lihat Semua Artis",
      viewArtistDirectory: "Buka Direktori Artis",
      fullWorkflow: "Alur Lengkap",
      independentArtist: "Artis Independen",
      feat: "feat.",
      with: "bersama",
      by: "Oleh",
      label: "Label",
    },
    header: {
      navAria: "Navigasi Utama",
      mobileNavAria: "Navigasi Seluler",
    },
    footer: {
      navigation: "Navigasi",
      labelDesk: "Meja Label",
      channels: "Kanal Resmi",
    },
    home: {
      focusLabel: "Fokus",
      focusValue: "Rilisan Independen",
      operationsLabel: "Operasional",
      operationsValue: "Distribusi Musik",
      arLabel: "A&R",
      arValue: "Penerimaan Demo",
      editionLabel: "EDISI // LABEL",
      plateLabel: "EDISI LABEL // AF-00",
      stereoMaster: "MASTER STEREO",
      rpm: "33⅓ RPM",
      independent: "INDEPENDEN",
      demoDesk: "Meja Demo",
      catalogOpen: "KATALOG // TERBUKA UNTUK KURASI",
      emptyReleasesHeading: "Rilisan yang diterbitkan akan tampil di sini.",
      emptyReleasesBody:
        "AF Creative Studio menerbitkan single, EP, dan album terkurasi yang dikelola langsung melalui katalog label kami. Artis independen yang memiliki karya siap rilis dapat mengirimkan musiknya untuk ditinjau.",
      rosterShowcase: "ROSTER // ETALASE ARTIS",
      emptyArtistsBody:
        "Profil artis yang dipublikasikan melalui CMS AF Creative Studio ditampilkan di sini. Kami hanya menampilkan kolaborator aktif dan rilisan terverifikasi.",
      colophon: "KOLOFON",
      independentRecordLabel: "Label Rekaman Independen",
      categoryLabel: "Kategori",
      categoryValue: "Label Rekaman & Distribusi",
      contactLabel: "Kontak",
      nextReleaseLabel: "05:00 — RILISAN BERIKUTNYA",
    },
    music: {
      allFormats: "Semua Format",
      single: "Single",
      ep: "EP",
      album: "Album",
      searchPlaceholder: "Cari judul, artis, genre...",
      searchButton: "Cari",
      allGenres: "Semua Genre",
      allArtists: "Semua Artis",
      allYears: "Semua Tahun",
      resetFilters: "Reset filter",
      updating: "Memuat...",
      showingPrefix: "Menampilkan",
      releaseSingular: "rilisan",
      releasePlural: "rilisan",
      noMatching: "TIDAK ADA RILISAN YANG COCOK",
      catalogTag: "KATALOG",
      noMatchingHeading: "Tidak ada rilisan yang sesuai dengan filter saat ini.",
      noMatchingBody:
        "Coba bersihkan salah satu filter atau gunakan kata kunci pencarian lain.",
      clearAllFilters: "Hapus Semua Filter",
      listenOn: "Dengarkan di",
      releaseDate: "Tanggal Rilis",
      format: "Format",
      releaseNotes: "Catatan Rilisan",
      tracklist: "Daftar Lagu",
      songwriterCredits: "Kredit Penulis Lagu",
      producerCredits: "Kredit Produser",
    },
    artists: {
      rosterTag: "ROSTER",
      biography: "Biografi",
      fallbackBioPrefix: "Profil artis dikelola oleh",
      streamingPlatforms: "Platform Streaming",
      socialChannels: "Media Sosial",
      discography: "Diskografi",
      releasesBy: "Rilisan oleh",
      noReleasesLinked: "Belum ada rilisan terpublikasi yang tertaut ke artis ini.",
    },
    distribution: {
      releaseProcessLabel: "02:00 — ALUR PERILISAN",
      stagesBadge: "5 TAHAP // KURASI MANUAL",
      termsLabel: "03:00 — KETENTUAN & KEJELASAN",
    },
    about: {
      storyLabel: "02:00 — CERITA LABEL",
      practiceLabel: "03:00 — FOKUS UTAMA",
      identityLabel: "IDENTITAS",
      ctaQuestionPrefix: "Tertarik merilis karya bersama",
      ctaQuestionDesc:
        "Kirimkan rekaman yang belum dirilis serta detail proyek melalui portal pengiriman musik kami.",
    },
    contact: {
      directChannels: "Kontak Langsung",
      emailLabel: "Email",
      phoneLabel: "Telepon Bisnis",
      locationLabel: "Lokasi",
      socialChannels: "Sosial & Kanal",
      demosHeading: "Demo Musik & Master",
      form: {
        successTag: "Pesan Diterima",
        successTitle: "Terima kasih telah menghubungi AF Creative Studio.",
        successBody:
          "Pesan Anda telah tercatat untuk ditinjau oleh tim kami. ID Referensi:",
        sendAnother: "Kirim Pesan Lain",
        fullName: "Nama Lengkap *",
        namePlaceholder: "Nama Anda",
        email: "Alamat Email *",
        emailPlaceholder: "anda@contoh.com",
        category: "Kategori Pertanyaan",
        subject: "Subjek *",
        subjectPlaceholder: "Topik pesan Anda",
        message: "Pesan *",
        messagePlaceholder: "Ceritakan bagaimana kami dapat membantu...",
        sending: "Mengirim...",
        sendInquiry: "Kirim Pesan",
        categories: {
          General: "Umum",
          "Artist Inquiry": "Pertanyaan Artis",
          "Distribution Partnership": "Kemitraan Distribusi",
          "Press & Licensing": "Pers & Lisensi",
          "Rights & Clearance": "Hak Cipta & Kliring",
        },
      },
    },
    submit: {
      successTag: "Pengiriman Tersimpan // Antrean A&R Privat",
      successTitle: "Musik Anda Telah Kami Terima.",
      successIntroPre: "Terima kasih,",
      successIntroMid:
        "telah diunggah secara privat dan dicatat untuk ditinjau oleh",
      referenceLabel: "Kode Referensi Pengiriman",
      referenceNote:
        "Simpan kode referensi ini untuk korespondensi terkait pengiriman Anda. File audio yang dikirim bersifat privat dan tidak pernah dipublikasikan secara otomatis.",
      submitAnother: "Kirim Rilisan Lain",
      exploreCatalog: "Lihat Katalog",
      errNoAudio:
        "Harap lampirkan file master audio Anda (disarankan WAV, MP3 opsional).",
      errNoArtwork:
        "Harap lampirkan cover artwork (format JPG, PNG, atau WEBP).",
      errConsent:
        "Harap konfirmasi kepemilikan hak dan setujui pemberitahuan privasi.",
      errAudioType:
        "Master audio harus berformat WAV (disarankan), MP3, FLAC, AAC, atau M4A.",
      errAudioSize: "Ukuran master audio melebihi batas 150 MB.",
      errArtworkType: "Cover artwork harus berformat JPG, PNG, atau WEBP.",
      errArtworkSize: "Ukuran cover artwork melebihi batas 15 MB.",
      errDocType:
        "Dokumen tambahan harus berformat PDF, TXT, DOC, DOCX, atau ZIP.",
      errDocSize: "Ukuran dokumen tambahan melebihi batas 25 MB.",
      stageAudio: "Mengunggah master audio secara aman...",
      stageArtwork: "Mengunggah cover artwork...",
      stageDoc: "Mengunggah dokumen pendukung...",
      stageSave: "Menyimpan data pengiriman...",
      sec1: "01 — Informasi Artis",
      artistName: "Nama Artis / Proyek *",
      artistNamePh: "Nama panggung atau grup musik",
      legalName: "Nama Legal (Opsional)",
      legalNamePh: "Untuk keperluan verifikasi hak",
      email: "Alamat Email *",
      emailPh: "artis@contoh.com",
      country: "Negara *",
      countryPh: "mis. Indonesia",
      phone: "Nomor Telepon (Opsional)",
      phonePh: "+62 ...",
      socialLinks: "Tautan Media Sosial",
      socialLinksPh: "URL profil Instagram, TikTok, YouTube, atau Spotify",
      sec2: "02 — Informasi Rilisan",
      songTitle: "Judul Lagu / Rilisan *",
      songTitlePh: "Judul karya atau rilisan",
      releaseType: "Format Rilisan *",
      genre: "Genre *",
      genrePh: "mis. Indie Pop, Alternative, Electronic, R&B",
      language: "Bahasa Utama *",
      languagePh: "mis. Indonesia, Inggris, Instrumental",
      preferredReleaseDate: "Rencana Tanggal Rilis (Opsional)",
      previouslyReleased: "Pernah Dirilis Sebelumnya? *",
      notReleased: "Belum — Belum Pernah Dirilis",
      yesReleased: "Ya — Sudah Pernah Dirilis",
      songwriters: "Informasi Penulis Lagu *",
      songwritersPh:
        "Cantumkan nama legal lengkap serta peran/pembagian seluruh penulis lagu",
      producers: "Informasi Produser *",
      producersPh:
        "Cantumkan produser, mixing/mastering engineer, atau detail lisensi musik",
      copyright: "Informasi Kepemilikan Hak Cipta *",
      copyrightPh:
        "Jelaskan kepemilikan master & komposisi, izin sampel (jika ada), serta pemegang hak",
      existingLinks: "Tautan Streaming Sebelumnya (Opsional)",
      existingLinksPh:
        "Tautan rilisan terdahulu di Spotify, Apple Music, atau YouTube",
      sec3: "03 — Master Audio & Artwork (Unggahan Privat)",
      privateNote:
        "Master audio dan dokumen pendukung disimpan secara privat untuk peninjauan internal label dan tidak pernah dibuka untuk publik.",
      audioMasterTitle: "Master Audio *",
      audioMasterHint:
        "Disarankan WAV (menerima MP3, FLAC, AAC, M4A). Maksimal 150 MB.",
      changeAudio: "Ganti Audio",
      selectAudio: "Pilih File Audio",
      artworkTitle: "Cover Artwork *",
      artworkHint:
        "JPG, PNG, atau WEBP. Disarankan rasio persegi 3000×3000px. Maks 15 MB.",
      changeArtwork: "Ganti Artwork",
      selectArtwork: "Pilih Artwork",
      docTitle: "Dokumen Tambahan",
      docHint:
        "Opsional: split sheet, press kit, atau surat izin PDF/DOC/ZIP. Maks 25 MB.",
      changeDoc: "Ganti Dokumen",
      selectDoc: "Lampirkan Dokumen (Opsional)",
      sec4: "04 — Hak & Persetujuan",
      rightsCheckbox:
        "Saya menyatakan memiliki hak dan otorisasi yang sah untuk mengirimkan musik ini guna ditinjau. *",
      privacyPrefix:
        "Saya menyetujui pengelolaan data kontak dan file audio privat sesuai ketentuan dalam",
      privacyLink: "Pemberitahuan Privasi",
      noGuaranteeNote:
        "Pengiriman karya tidak menjamin persetujuan rilis atau penempatan distribusi.",
      submittingBtn: "Mengirim...",
      submitBtn: "Kirim Musik untuk Ditinjau",
    },
    privacy: {
      label: "LEGAL // PEMBERITAHUAN PRIVASI",
      title: "Privasi & Penanganan Pengiriman Musik",
      s1Title: "1. Pengiriman Musik & Master Audio Privat",
      s1BodyPre:
        "File audio, cover artwork, kredit penulis lagu/produser, informasi kepemilikan hak, serta dokumen pendukung yang diunggah melalui",
      s1BodyPost:
        "disimpan secara privat untuk keperluan evaluasi A&R dan kesiapan rilis oleh tim berwenang. Master audio tidak pernah dipublikasikan secara terbuka.",
      s2Title: "2. Korespondensi Kontak & Artis",
      s2Body:
        "Informasi pada formulir pengiriman musik maupun formulir kontak (termasuk nama artis, nama legal opsional, alamat email, nomor telepon, negara, dan detail proyek) hanya digunakan untuk meninjau karya, memverifikasi kesiapan hak, serta menanggapi pesan Anda.",
      s3Title: "3. Pertanyaan Terkait Data",
      s3Body:
        "Untuk pembaruan atau permintaan penghapusan data pengiriman maupun kontak Anda, silakan hubungi",
    },
  },
} as const;

export type I18nMessages = (typeof MESSAGES)["en"];

export function getMessages(locale: Locale) {
  return MESSAGES[locale] ?? MESSAGES.en;
}
