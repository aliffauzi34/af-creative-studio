-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'EDITOR');

-- CreateEnum
CREATE TYPE "NavLocation" AS ENUM ('HEADER', 'FOOTER');

-- CreateEnum
CREATE TYPE "ReleaseType" AS ENUM ('SINGLE', 'EP', 'ALBUM');

-- CreateEnum
CREATE TYPE "SubmissionStatus" AS ENUM ('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'RELEASED');

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "AdminRole" NOT NULL DEFAULT 'ADMIN',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminSession" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "userAgent" TEXT,
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteSettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "siteName" TEXT NOT NULL DEFAULT 'AF Creative Studio',
    "tagline" TEXT NOT NULL DEFAULT 'Independent Music. Creative Vision.',
    "description" TEXT NOT NULL DEFAULT 'AF Creative Studio is an independent record label focused on music releases, independent artists, music distribution opportunities, and creative development within the music industry.',
    "primaryLogoUrl" TEXT NOT NULL DEFAULT '/logo.png',
    "darkLogoUrl" TEXT NOT NULL DEFAULT '/logo.png',
    "lightLogoUrl" TEXT NOT NULL DEFAULT '/logo-light.png',
    "faviconUrl" TEXT NOT NULL DEFAULT '/favicon.ico',
    "ogImageUrl" TEXT NOT NULL DEFAULT '',
    "heroLabel" TEXT NOT NULL DEFAULT '00:00 — AF CREATIVE STUDIO',
    "heroTitle" TEXT NOT NULL DEFAULT 'Independent Music.
Creative Vision.',
    "heroDescription" TEXT NOT NULL DEFAULT 'An independent record label and music distribution platform working with artists to bring their music to the world.',
    "heroArtworkUrl" TEXT NOT NULL DEFAULT '',
    "heroPrimaryCtaLabel" TEXT NOT NULL DEFAULT 'Explore Music',
    "heroPrimaryCtaHref" TEXT NOT NULL DEFAULT '/music',
    "heroSecondaryCtaLabel" TEXT NOT NULL DEFAULT 'Submit Your Music',
    "heroSecondaryCtaHref" TEXT NOT NULL DEFAULT '/submit',
    "primaryColor" TEXT NOT NULL DEFAULT '#172444',
    "accentColor" TEXT NOT NULL DEFAULT '#E8B93F',
    "backgroundColor" TEXT NOT NULL DEFAULT '#FFFFFF',
    "contactEmail" TEXT NOT NULL DEFAULT 'contact@afcreative.my.id',
    "businessPhone" TEXT NOT NULL DEFAULT '',
    "location" TEXT NOT NULL DEFAULT '',
    "instagramUrl" TEXT NOT NULL DEFAULT '',
    "youtubeUrl" TEXT NOT NULL DEFAULT '',
    "tiktokUrl" TEXT NOT NULL DEFAULT '',
    "spotifyUrl" TEXT NOT NULL DEFAULT '',
    "otherSocialLinks" JSONB NOT NULL DEFAULT '[]',
    "footerDescription" TEXT NOT NULL DEFAULT 'Independent record label & music distribution focused on thoughtful releases, artist development, and creative direction.',
    "footerCopyright" TEXT NOT NULL DEFAULT '© {year} AF Creative Studio. All rights reserved.',
    "footerLinks" JSONB NOT NULL DEFAULT '[]',
    "seoTitle" TEXT NOT NULL DEFAULT 'AF Creative Studio — Independent Record Label & Music Distribution',
    "seoDescription" TEXT NOT NULL DEFAULT 'AF Creative Studio is an independent record label focused on music releases, independent artists, music distribution opportunities, and creative development within the music industry.',
    "seoKeywords" TEXT NOT NULL DEFAULT 'AF Creative Studio, independent record label, music distribution, independent artists, submit music',
    "canonicalBaseUrl" TEXT NOT NULL DEFAULT 'https://www.afcreative.my.id',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PageContent" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "metaTitle" TEXT NOT NULL DEFAULT '',
    "metaDescription" TEXT NOT NULL DEFAULT '',
    "ogImageUrl" TEXT NOT NULL DEFAULT '',
    "sections" JSONB NOT NULL DEFAULT '{}',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PageContent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NavigationItem" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "href" TEXT NOT NULL,
    "location" "NavLocation" NOT NULL DEFAULT 'HEADER',
    "order" INTEGER NOT NULL DEFAULT 0,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "isPrimaryCta" BOOLEAN NOT NULL DEFAULT false,
    "openInNewTab" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NavigationItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Artist" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "biography" TEXT NOT NULL DEFAULT '',
    "photoUrl" TEXT NOT NULL DEFAULT '',
    "genre" TEXT NOT NULL DEFAULT '',
    "country" TEXT NOT NULL DEFAULT '',
    "spotifyUrl" TEXT NOT NULL DEFAULT '',
    "appleMusicUrl" TEXT NOT NULL DEFAULT '',
    "youtubeUrl" TEXT NOT NULL DEFAULT '',
    "instagramUrl" TEXT NOT NULL DEFAULT '',
    "tiktokUrl" TEXT NOT NULL DEFAULT '',
    "otherLinks" JSONB NOT NULL DEFAULT '[]',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Artist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Release" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "artistId" TEXT NOT NULL,
    "releaseType" "ReleaseType" NOT NULL DEFAULT 'SINGLE',
    "releaseDate" TIMESTAMP(3) NOT NULL,
    "genre" TEXT NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "coverArtworkUrl" TEXT NOT NULL DEFAULT '',
    "catalogNumber" TEXT NOT NULL DEFAULT '',
    "songwriterCredits" TEXT NOT NULL DEFAULT '',
    "producerCredits" TEXT NOT NULL DEFAULT '',
    "spotifyUrl" TEXT NOT NULL DEFAULT '',
    "appleMusicUrl" TEXT NOT NULL DEFAULT '',
    "youtubeUrl" TEXT NOT NULL DEFAULT '',
    "otherStreamingLinks" JSONB NOT NULL DEFAULT '[]',
    "tracklist" JSONB NOT NULL DEFAULT '[]',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Release_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReleaseArtist" (
    "releaseId" TEXT NOT NULL,
    "artistId" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'Featured',

    CONSTRAINT "ReleaseArtist_pkey" PRIMARY KEY ("releaseId","artistId")
);

-- CreateTable
CREATE TABLE "MusicSubmission" (
    "id" TEXT NOT NULL,
    "referenceCode" TEXT NOT NULL,
    "artistName" TEXT NOT NULL,
    "legalName" TEXT NOT NULL DEFAULT '',
    "email" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "phone" TEXT NOT NULL DEFAULT '',
    "socialLinks" TEXT NOT NULL DEFAULT '',
    "songTitle" TEXT NOT NULL,
    "releaseType" "ReleaseType" NOT NULL DEFAULT 'SINGLE',
    "genre" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "preferredReleaseDate" TIMESTAMP(3),
    "songwriterInfo" TEXT NOT NULL,
    "producerInfo" TEXT NOT NULL,
    "copyrightOwnership" TEXT NOT NULL,
    "previouslyReleased" BOOLEAN NOT NULL DEFAULT false,
    "existingStreamingLinks" TEXT NOT NULL DEFAULT '',
    "audioStorageKey" TEXT NOT NULL,
    "audioFileName" TEXT NOT NULL,
    "audioFileSize" INTEGER NOT NULL,
    "audioMimeType" TEXT NOT NULL,
    "audioResourceType" TEXT NOT NULL DEFAULT 'video',
    "audioStorageProvider" TEXT NOT NULL DEFAULT 'cloudinary',
    "artworkStorageKey" TEXT NOT NULL,
    "artworkFileName" TEXT NOT NULL,
    "artworkFileSize" INTEGER NOT NULL,
    "artworkMimeType" TEXT NOT NULL,
    "artworkResourceType" TEXT NOT NULL DEFAULT 'image',
    "artworkStorageProvider" TEXT NOT NULL DEFAULT 'cloudinary',
    "documentStorageKey" TEXT,
    "documentFileName" TEXT,
    "documentFileSize" INTEGER,
    "documentMimeType" TEXT,
    "documentResourceType" TEXT,
    "documentStorageProvider" TEXT,
    "rightsConfirmed" BOOLEAN NOT NULL,
    "privacyAccepted" BOOLEAN NOT NULL,
    "status" "SubmissionStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MusicSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SubmissionNote" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "authorId" TEXT,
    "authorName" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SubmissionNote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SubmissionStatusHistory" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "fromStatus" "SubmissionStatus",
    "toStatus" "SubmissionStatus" NOT NULL,
    "changedById" TEXT,
    "changedByName" TEXT NOT NULL,
    "comment" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SubmissionStatusHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContactMessage" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'General',
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "isArchived" BOOLEAN NOT NULL DEFAULT false,
    "internalNotes" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");

-- CreateIndex
CREATE UNIQUE INDEX "AdminSession_tokenHash_key" ON "AdminSession"("tokenHash");

-- CreateIndex
CREATE INDEX "AdminSession_userId_idx" ON "AdminSession"("userId");

-- CreateIndex
CREATE INDEX "AdminSession_expiresAt_idx" ON "AdminSession"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "PageContent_slug_key" ON "PageContent"("slug");

-- CreateIndex
CREATE INDEX "NavigationItem_location_order_idx" ON "NavigationItem"("location", "order");

-- CreateIndex
CREATE UNIQUE INDEX "Artist_slug_key" ON "Artist"("slug");

-- CreateIndex
CREATE INDEX "Artist_published_featured_sortOrder_idx" ON "Artist"("published", "featured", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "Release_slug_key" ON "Release"("slug");

-- CreateIndex
CREATE INDEX "Release_published_releaseDate_idx" ON "Release"("published", "releaseDate");

-- CreateIndex
CREATE INDEX "Release_artistId_idx" ON "Release"("artistId");

-- CreateIndex
CREATE INDEX "ReleaseArtist_artistId_idx" ON "ReleaseArtist"("artistId");

-- CreateIndex
CREATE UNIQUE INDEX "MusicSubmission_referenceCode_key" ON "MusicSubmission"("referenceCode");

-- CreateIndex
CREATE INDEX "MusicSubmission_status_createdAt_idx" ON "MusicSubmission"("status", "createdAt");

-- CreateIndex
CREATE INDEX "MusicSubmission_email_idx" ON "MusicSubmission"("email");

-- CreateIndex
CREATE INDEX "SubmissionNote_submissionId_createdAt_idx" ON "SubmissionNote"("submissionId", "createdAt");

-- CreateIndex
CREATE INDEX "SubmissionStatusHistory_submissionId_createdAt_idx" ON "SubmissionStatusHistory"("submissionId", "createdAt");

-- CreateIndex
CREATE INDEX "ContactMessage_isRead_isArchived_createdAt_idx" ON "ContactMessage"("isRead", "isArchived", "createdAt");

-- AddForeignKey
ALTER TABLE "AdminSession" ADD CONSTRAINT "AdminSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "AdminUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Release" ADD CONSTRAINT "Release_artistId_fkey" FOREIGN KEY ("artistId") REFERENCES "Artist"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReleaseArtist" ADD CONSTRAINT "ReleaseArtist_releaseId_fkey" FOREIGN KEY ("releaseId") REFERENCES "Release"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReleaseArtist" ADD CONSTRAINT "ReleaseArtist_artistId_fkey" FOREIGN KEY ("artistId") REFERENCES "Artist"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubmissionNote" ADD CONSTRAINT "SubmissionNote_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "MusicSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubmissionNote" ADD CONSTRAINT "SubmissionNote_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubmissionStatusHistory" ADD CONSTRAINT "SubmissionStatusHistory_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "MusicSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubmissionStatusHistory" ADD CONSTRAINT "SubmissionStatusHistory_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

