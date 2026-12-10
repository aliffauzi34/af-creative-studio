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
}

export interface NavigationItemData {
  id: string;
  label: string;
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
