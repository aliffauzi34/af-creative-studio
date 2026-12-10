"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  FileAudio,
  FileText,
  Image as ImageIcon,
  Loader2,
  Upload,
} from "lucide-react";
import {
  uploadFileWithSignature,
  type UploadedReceipt,
} from "@/lib/client-upload";
import { formatBytes } from "@/lib/slug";
import { getMessages, type Locale } from "@/lib/i18n";

const MAX_AUDIO_BYTES = 150 * 1024 * 1024;
const MAX_ARTWORK_BYTES = 15 * 1024 * 1024;
const MAX_DOC_BYTES = 25 * 1024 * 1024;

const AUDIO_EXTS = [".wav", ".mp3", ".flac", ".aac", ".m4a"];
const ARTWORK_EXTS = [".jpg", ".jpeg", ".png", ".webp"];
const DOC_EXTS = [".pdf", ".txt", ".doc", ".docx", ".zip"];

function hasAllowedExt(filename: string, exts: string[]): boolean {
  const lower = filename.toLowerCase();
  return exts.some((ext) => lower.endsWith(ext));
}

export default function MusicSubmissionForm({
  locale = "en",
}: {
  locale?: Locale;
}) {
  const m = getMessages(locale);
  const t = m.submit;

  // Artist info
  const [artistName, setArtistName] = useState("");
  const [legalName, setLegalName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("");
  const [phone, setPhone] = useState("");
  const [socialLinks, setSocialLinks] = useState("");

  // Release info
  const [songTitle, setSongTitle] = useState("");
  const [releaseType, setReleaseType] = useState<"SINGLE" | "EP" | "ALBUM">(
    "SINGLE"
  );
  const [genre, setGenre] = useState("");
  const [language, setLanguage] = useState("");
  const [preferredReleaseDate, setPreferredReleaseDate] = useState("");
  const [songwriterInfo, setSongwriterInfo] = useState("");
  const [producerInfo, setProducerInfo] = useState("");
  const [copyrightOwnership, setCopyrightOwnership] = useState("");
  const [previouslyReleased, setPreviouslyReleased] = useState(false);
  const [existingStreamingLinks, setExistingStreamingLinks] = useState("");

  // Files
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [artworkFile, setArtworkFile] = useState<File | null>(null);
  const [artworkPreviewUrl, setArtworkPreviewUrl] = useState<string>("");
  const [documentFile, setDocumentFile] = useState<File | null>(null);

  const [audioProgress, setAudioProgress] = useState(0);
  const [artworkProgress, setArtworkProgress] = useState(0);
  const [docProgress, setDocProgress] = useState(0);
  const [stageLabel, setStageLabel] = useState("");

  // Consent
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{
    referenceCode: string;
    songTitle: string;
    artistName: string;
  } | null>(null);

  function handleAudioChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!hasAllowedExt(file.name, AUDIO_EXTS)) {
      setError(t.errAudioType);
      e.target.value = "";
      return;
    }
    if (file.size > MAX_AUDIO_BYTES) {
      setError(t.errAudioSize);
      e.target.value = "";
      return;
    }
    setAudioFile(file);
    setAudioProgress(0);
  }

  function handleArtworkChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!hasAllowedExt(file.name, ARTWORK_EXTS)) {
      setError(t.errArtworkType);
      e.target.value = "";
      return;
    }
    if (file.size > MAX_ARTWORK_BYTES) {
      setError(t.errArtworkSize);
      e.target.value = "";
      return;
    }
    setArtworkFile(file);
    setArtworkProgress(0);
    if (artworkPreviewUrl) URL.revokeObjectURL(artworkPreviewUrl);
    setArtworkPreviewUrl(URL.createObjectURL(file));
  }

  function handleDocumentChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setDocumentFile(null);
      return;
    }
    if (!hasAllowedExt(file.name, DOC_EXTS)) {
      setError(t.errDocType);
      e.target.value = "";
      return;
    }
    if (file.size > MAX_DOC_BYTES) {
      setError(t.errDocSize);
      e.target.value = "";
      return;
    }
    setDocumentFile(file);
    setDocProgress(0);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!audioFile) {
      setError(t.errNoAudio);
      return;
    }
    if (!artworkFile) {
      setError(t.errNoArtwork);
      return;
    }
    if (!rightsConfirmed || !privacyAccepted) {
      setError(t.errConsent);
      return;
    }

    setSubmitting(true);
    try {
      setStageLabel(t.stageAudio);
      const audioReceipt = await uploadFileWithSignature({
        signatureEndpoint: "/api/submissions/upload-signature",
        purpose: "submission-audio",
        file: audioFile,
        onProgress: setAudioProgress,
      });

      setStageLabel(t.stageArtwork);
      const artworkReceipt = await uploadFileWithSignature({
        signatureEndpoint: "/api/submissions/upload-signature",
        purpose: "submission-artwork",
        file: artworkFile,
        onProgress: setArtworkProgress,
      });

      let documentReceipt: UploadedReceipt | null = null;
      if (documentFile) {
        setStageLabel(t.stageDoc);
        documentReceipt = await uploadFileWithSignature({
          signatureEndpoint: "/api/submissions/upload-signature",
          purpose: "submission-document",
          file: documentFile,
          onProgress: setDocProgress,
        });
      }

      setStageLabel(t.stageSave);
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artistName,
          legalName,
          email,
          country,
          phone,
          socialLinks,
          songTitle,
          releaseType,
          genre,
          language,
          preferredReleaseDate,
          songwriterInfo,
          producerInfo,
          copyrightOwnership,
          previouslyReleased,
          existingStreamingLinks,
          audioFile: audioReceipt,
          artworkFile: artworkReceipt,
          documentFile: documentReceipt,
          rightsConfirmed,
          privacyAccepted,
        }),
      });

      const data = (await res.json()) as {
        id?: string;
        referenceCode?: string;
        error?: string;
      };

      if (!res.ok || !data.referenceCode) {
        throw new Error(data.error || "Unable to complete submission");
      }

      setSuccessData({
        referenceCode: data.referenceCode,
        songTitle,
        artistName,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit release"
      );
    } finally {
      setSubmitting(false);
      setStageLabel("");
    }
  }

  function resetForm() {
    setArtistName("");
    setLegalName("");
    setEmail("");
    setCountry("");
    setPhone("");
    setSocialLinks("");
    setSongTitle("");
    setReleaseType("SINGLE");
    setGenre("");
    setLanguage("");
    setPreferredReleaseDate("");
    setSongwriterInfo("");
    setProducerInfo("");
    setCopyrightOwnership("");
    setPreviouslyReleased(false);
    setExistingStreamingLinks("");
    setAudioFile(null);
    setArtworkFile(null);
    if (artworkPreviewUrl) URL.revokeObjectURL(artworkPreviewUrl);
    setArtworkPreviewUrl("");
    setDocumentFile(null);
    setAudioProgress(0);
    setArtworkProgress(0);
    setDocProgress(0);
    setRightsConfirmed(false);
    setPrivacyAccepted(false);
    setSuccessData(null);
    setError(null);
  }

  if (successData) {
    return (
      <div className="border border-border bg-background p-8 sm:p-10">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-accent" />
          <div className="flex-1">
            <p className="timecode text-xs uppercase text-accent">
              {t.successTag}
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground">
              {t.successTitle}
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-secondary">
              {t.successIntroPre}{" "}
              <strong className="text-foreground">{successData.artistName}</strong>.{" "}
              <strong className="text-foreground">{successData.songTitle}</strong>{" "}
              {t.successIntroMid} AF Creative Studio.
            </p>

            <div className="mt-6 border border-border bg-muted/60 p-5">
              <p className="timecode text-[10.5px] uppercase text-secondary">
                {t.referenceLabel}
              </p>
              <p className="timecode mt-1 text-xl font-bold text-foreground">
                {successData.referenceCode}
              </p>
              <p className="mt-2 text-xs text-secondary">{t.referenceNote}</p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={resetForm}
                className="focus-ring rounded-sm bg-primary px-5 py-2.5 text-sm font-semibold text-background transition hover:bg-primary-ink"
              >
                {t.submitAnother}
              </button>
              <Link
                href="/music"
                className="focus-ring rounded-sm border border-border px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-foreground"
              >
                {t.exploreCatalog}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      {error && (
        <div
          role="alert"
          className="rounded-sm border border-red-300 bg-red-50 px-5 py-4 text-sm text-red-900"
        >
          {error}
        </div>
      )}

      {/* 1. ARTIST INFORMATION */}
      <fieldset className="border border-border bg-background p-6 sm:p-8">
        <legend className="timecode px-2 text-xs font-medium uppercase text-accent">
          {t.sec1}
        </legend>

        <div className="mt-2 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sub-artist-name"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              {t.artistName}
            </label>
            <input
              id="sub-artist-name"
              type="text"
              required
              value={artistName}
              onChange={(e) => setArtistName(e.target.value)}
              placeholder={t.artistNamePh}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <div>
            <label
              htmlFor="sub-legal-name"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              {t.legalName}
            </label>
            <input
              id="sub-legal-name"
              type="text"
              value={legalName}
              onChange={(e) => setLegalName(e.target.value)}
              placeholder={t.legalNamePh}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <div>
            <label
              htmlFor="sub-email"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              {t.email}
            </label>
            <input
              id="sub-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.emailPh}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <div>
            <label
              htmlFor="sub-country"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              {t.country}
            </label>
            <input
              id="sub-country"
              type="text"
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder={t.countryPh}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <div>
            <label
              htmlFor="sub-phone"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              {t.phone}
            </label>
            <input
              id="sub-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t.phonePh}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <div>
            <label
              htmlFor="sub-socials"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              {t.socialLinks}
            </label>
            <input
              id="sub-socials"
              type="text"
              value={socialLinks}
              onChange={(e) => setSocialLinks(e.target.value)}
              placeholder={t.socialLinksPh}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>
        </div>
      </fieldset>

      {/* 2. RELEASE INFORMATION */}
      <fieldset className="border border-border bg-background p-6 sm:p-8">
        <legend className="timecode px-2 text-xs font-medium uppercase text-accent">
          {t.sec2}
        </legend>

        <div className="mt-2 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sub-song-title"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              {t.songTitle}
            </label>
            <input
              id="sub-song-title"
              type="text"
              required
              value={songTitle}
              onChange={(e) => setSongTitle(e.target.value)}
              placeholder={t.songTitlePh}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <div>
            <label
              htmlFor="sub-release-type"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              {t.releaseType}
            </label>
            <select
              id="sub-release-type"
              value={releaseType}
              onChange={(e) =>
                setReleaseType(e.target.value as "SINGLE" | "EP" | "ALBUM")
              }
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            >
              <option value="SINGLE">{m.music.single}</option>
              <option value="EP">{m.music.ep}</option>
              <option value="ALBUM">{m.music.album}</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="sub-genre"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              {t.genre}
            </label>
            <input
              id="sub-genre"
              type="text"
              required
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              placeholder={t.genrePh}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <div>
            <label
              htmlFor="sub-language"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              {t.language}
            </label>
            <input
              id="sub-language"
              type="text"
              required
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              placeholder={t.languagePh}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <div>
            <label
              htmlFor="sub-pref-date"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              {t.preferredReleaseDate}
            </label>
            <input
              id="sub-pref-date"
              type="date"
              value={preferredReleaseDate}
              onChange={(e) => setPreferredReleaseDate(e.target.value)}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <div>
            <span className="timecode block text-[11px] uppercase text-secondary">
              {t.previouslyReleased}
            </span>
            <div className="mt-2.5 flex items-center gap-6 text-sm">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="previouslyReleased"
                  checked={!previouslyReleased}
                  onChange={() => setPreviouslyReleased(false)}
                  className="accent-primary"
                />
                <span>{t.notReleased}</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="previouslyReleased"
                  checked={previouslyReleased}
                  onChange={() => setPreviouslyReleased(true)}
                  className="accent-primary"
                />
                <span>{t.yesReleased}</span>
              </label>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="sub-songwriters"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              {t.songwriters}
            </label>
            <textarea
              id="sub-songwriters"
              required
              rows={2}
              value={songwriterInfo}
              onChange={(e) => setSongwriterInfo(e.target.value)}
              placeholder={t.songwritersPh}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="sub-producers"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              {t.producers}
            </label>
            <textarea
              id="sub-producers"
              required
              rows={2}
              value={producerInfo}
              onChange={(e) => setProducerInfo(e.target.value)}
              placeholder={t.producersPh}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="sub-copyright"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              {t.copyright}
            </label>
            <textarea
              id="sub-copyright"
              required
              rows={2}
              value={copyrightOwnership}
              onChange={(e) => setCopyrightOwnership(e.target.value)}
              placeholder={t.copyrightPh}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="sub-existing-links"
              className="timecode block text-[11px] uppercase text-secondary"
            >
              {t.existingLinks}
            </label>
            <input
              id="sub-existing-links"
              type="text"
              value={existingStreamingLinks}
              onChange={(e) => setExistingStreamingLinks(e.target.value)}
              placeholder={t.existingLinksPh}
              className="focus-ring mt-1.5 w-full rounded-sm border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>
        </div>
      </fieldset>

      {/* 3. PRIVATE UPLOAD FIELDS */}
      <fieldset className="border border-border bg-background p-6 sm:p-8">
        <legend className="timecode px-2 text-xs font-medium uppercase text-accent">
          {t.sec3}
        </legend>

        <p className="mt-1 text-sm text-secondary">{t.privateNote}</p>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Audio Master */}
          <div className="flex flex-col justify-between border border-border bg-muted/40 p-5">
            <div>
              <div className="flex items-center gap-2 text-foreground">
                <FileAudio className="h-4 w-4 text-accent" />
                <span className="font-display text-sm font-bold">
                  {t.audioMasterTitle}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-secondary">{t.audioMasterHint}</p>

              <label className="focus-ring mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-foreground/30 bg-background px-4 py-3 text-xs font-semibold text-foreground transition hover:border-foreground">
                <Upload className="h-3.5 w-3.5" />
                <span>{audioFile ? t.changeAudio : t.selectAudio}</span>
                <input
                  type="file"
                  accept=".wav,.mp3,.flac,.aac,.m4a,audio/*"
                  onChange={handleAudioChange}
                  className="sr-only"
                />
              </label>
            </div>

            {audioFile && (
              <div className="mt-4 border-t border-border pt-3 text-xs">
                <p className="truncate font-medium text-foreground">
                  {audioFile.name}
                </p>
                <p className="timecode text-[10.5px] text-secondary">
                  {formatBytes(audioFile.size)}
                </p>
                {audioProgress > 0 && (
                  <div className="mt-2">
                    <div className="h-1.5 w-full bg-border">
                      <div
                        className="h-full bg-accent transition-all"
                        style={{ width: `${audioProgress}%` }}
                      />
                    </div>
                    <span className="timecode mt-1 block text-[10px] text-secondary">
                      {audioProgress}%
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Cover Artwork */}
          <div className="flex flex-col justify-between border border-border bg-muted/40 p-5">
            <div>
              <div className="flex items-center gap-2 text-foreground">
                <ImageIcon className="h-4 w-4 text-accent" />
                <span className="font-display text-sm font-bold">
                  {t.artworkTitle}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-secondary">{t.artworkHint}</p>

              <label className="focus-ring mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-foreground/30 bg-background px-4 py-3 text-xs font-semibold text-foreground transition hover:border-foreground">
                <Upload className="h-3.5 w-3.5" />
                <span>{artworkFile ? t.changeArtwork : t.selectArtwork}</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleArtworkChange}
                  className="sr-only"
                />
              </label>
            </div>

            {artworkFile && (
              <div className="mt-4 border-t border-border pt-3 text-xs">
                {artworkPreviewUrl && (
                  <div className="mb-2 aspect-square w-20 overflow-hidden border border-border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={artworkPreviewUrl}
                      alt="Selected artwork preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <p className="truncate font-medium text-foreground">
                  {artworkFile.name}
                </p>
                <p className="timecode text-[10.5px] text-secondary">
                  {formatBytes(artworkFile.size)}
                </p>
                {artworkProgress > 0 && (
                  <div className="mt-2">
                    <div className="h-1.5 w-full bg-border">
                      <div
                        className="h-full bg-accent transition-all"
                        style={{ width: `${artworkProgress}%` }}
                      />
                    </div>
                    <span className="timecode mt-1 block text-[10px] text-secondary">
                      {artworkProgress}%
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Additional Documents */}
          <div className="flex flex-col justify-between border border-border bg-muted/40 p-5">
            <div>
              <div className="flex items-center gap-2 text-foreground">
                <FileText className="h-4 w-4 text-accent" />
                <span className="font-display text-sm font-bold">
                  {t.docTitle}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-secondary">{t.docHint}</p>

              <label className="focus-ring mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-foreground/30 bg-background px-4 py-3 text-xs font-semibold text-foreground transition hover:border-foreground">
                <Upload className="h-3.5 w-3.5" />
                <span>{documentFile ? t.changeDoc : t.selectDoc}</span>
                <input
                  type="file"
                  accept=".pdf,.txt,.doc,.docx,.zip"
                  onChange={handleDocumentChange}
                  className="sr-only"
                />
              </label>
            </div>

            {documentFile && (
              <div className="mt-4 border-t border-border pt-3 text-xs">
                <p className="truncate font-medium text-foreground">
                  {documentFile.name}
                </p>
                <p className="timecode text-[10.5px] text-secondary">
                  {formatBytes(documentFile.size)}
                </p>
                {docProgress > 0 && (
                  <div className="mt-2">
                    <div className="h-1.5 w-full bg-border">
                      <div
                        className="h-full bg-accent transition-all"
                        style={{ width: `${docProgress}%` }}
                      />
                    </div>
                    <span className="timecode mt-1 block text-[10px] text-secondary">
                      {docProgress}%
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </fieldset>

      {/* 4. CONSENT */}
      <fieldset className="border border-border bg-muted/40 p-6 sm:p-8">
        <legend className="timecode px-2 text-xs font-medium uppercase text-accent">
          {t.sec4}
        </legend>

        <div className="mt-2 space-y-4 text-sm text-foreground">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              required
              checked={rightsConfirmed}
              onChange={(e) => setRightsConfirmed(e.target.checked)}
              className="mt-1 h-4 w-4 accent-primary"
            />
            <span>{t.rightsCheckbox}</span>
          </label>

          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              required
              checked={privacyAccepted}
              onChange={(e) => setPrivacyAccepted(e.target.checked)}
              className="mt-1 h-4 w-4 accent-primary"
            />
            <span>
              {t.privacyPrefix}{" "}
              <Link href="/privacy" className="underline hover:text-accent">
                {t.privacyLink}
              </Link>
              . *
            </span>
          </label>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          <div className="text-xs text-secondary">
            {stageLabel ? (
              <span className="timecode inline-flex items-center gap-2 text-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
                {stageLabel}
              </span>
            ) : (
              t.noGuaranteeNote
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="focus-ring inline-flex items-center gap-2 rounded-sm bg-primary px-7 py-3.5 text-sm font-semibold text-background transition hover:bg-primary-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? t.submittingBtn : t.submitBtn}
          </button>
        </div>
      </fieldset>
    </form>
  );
}
