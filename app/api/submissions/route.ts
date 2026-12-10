import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, getClientIp } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifySubmissionUploadReceipt } from "@/lib/storage";
import { musicSubmissionSchema } from "@/lib/validation";
import { sendAdminNotification } from "@/lib/email";
import {
  ensureDbConfigured,
  formatZodError,
  parseJsonBody,
} from "@/lib/api-helpers";

function generateReferenceCode(): string {
  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `AF-SUB-${year}-${suffix}`;
}

export async function POST(req: Request) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const ip = await getClientIp(req);
  const rl = await checkRateLimit(`sub-submit:${ip}`, 10, 1800);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Submission rate limit exceeded. Please try again later." },
      { status: 429 }
    );
  }

  const body = await parseJsonBody(req);
  const parsed = musicSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Verify uploaded files cryptographically
  const audioCheck = verifySubmissionUploadReceipt({
    purpose: "submission-audio",
    receipt: data.audioFile,
  });
  if (!audioCheck.ok) {
    return NextResponse.json(
      { error: `Audio Master: ${audioCheck.error}` },
      { status: 400 }
    );
  }

  const artworkCheck = verifySubmissionUploadReceipt({
    purpose: "submission-artwork",
    receipt: data.artworkFile,
  });
  if (!artworkCheck.ok) {
    return NextResponse.json(
      { error: `Cover Artwork: ${artworkCheck.error}` },
      { status: 400 }
    );
  }

  if (data.documentFile) {
    const docCheck = verifySubmissionUploadReceipt({
      purpose: "submission-document",
      receipt: data.documentFile,
    });
    if (!docCheck.ok) {
      return NextResponse.json(
        { error: `Additional Document: ${docCheck.error}` },
        { status: 400 }
      );
    }
  }

  let preferredDate: Date | null = null;
  if (data.preferredReleaseDate) {
    const dt = new Date(data.preferredReleaseDate);
    if (Number.isNaN(dt.getTime())) {
      return NextResponse.json(
        { error: "Preferred release date is invalid" },
        { status: 400 }
      );
    }
    preferredDate = dt;
  }

  const referenceCode = generateReferenceCode();

  try {
    const created = await prisma.musicSubmission.create({
      data: {
        referenceCode,
        artistName: data.artistName,
        legalName: data.legalName || "",
        email: data.email.toLowerCase(),
        country: data.country,
        phone: data.phone || "",
        socialLinks: data.socialLinks || "",
        songTitle: data.songTitle,
        releaseType: data.releaseType,
        genre: data.genre,
        language: data.language,
        preferredReleaseDate: preferredDate,
        songwriterInfo: data.songwriterInfo,
        producerInfo: data.producerInfo,
        copyrightOwnership: data.copyrightOwnership,
        previouslyReleased: data.previouslyReleased,
        existingStreamingLinks: data.existingStreamingLinks || "",
        audioStorageKey: data.audioFile.storageKey,
        audioFileName: data.audioFile.fileName,
        audioFileSize: data.audioFile.fileSize,
        audioMimeType: data.audioFile.mimeType,
        audioResourceType: data.audioFile.resourceType,
        audioStorageProvider: data.audioFile.provider,
        artworkStorageKey: data.artworkFile.storageKey,
        artworkFileName: data.artworkFile.fileName,
        artworkFileSize: data.artworkFile.fileSize,
        artworkMimeType: data.artworkFile.mimeType,
        artworkResourceType: data.artworkFile.resourceType,
        artworkStorageProvider: data.artworkFile.provider,
        documentStorageKey: data.documentFile?.storageKey ?? null,
        documentFileName: data.documentFile?.fileName ?? null,
        documentFileSize: data.documentFile?.fileSize ?? null,
        documentMimeType: data.documentFile?.mimeType ?? null,
        documentResourceType: data.documentFile?.resourceType ?? null,
        documentStorageProvider: data.documentFile?.provider ?? null,
        rightsConfirmed: data.rightsConfirmed,
        privacyAccepted: data.privacyAccepted,
        status: "PENDING",
        history: {
          create: {
            fromStatus: null,
            toStatus: "PENDING",
            changedByName: "Artist Portal",
            comment: "Submission received via public portal",
          },
        },
      },
      select: {
        id: true,
        referenceCode: true,
        createdAt: true,
      },
    });

    await sendAdminNotification({
      subject: `[AF Creative Studio] New Music Submission: ${data.songTitle} — ${data.artistName}`,
      text: [
        `Reference: ${created.referenceCode}`,
        `Artist: ${data.artistName}`,
        `Email: ${data.email}`,
        `Title: ${data.songTitle} (${data.releaseType})`,
        `Genre: ${data.genre}`,
        `Country: ${data.country}`,
        "",
        "Review this submission privately inside the Admin Dashboard.",
      ].join("\n"),
    });

    return NextResponse.json(
      {
        id: created.id,
        referenceCode: created.referenceCode,
        createdAt: created.createdAt,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Failed to save music submission:", err);
    return NextResponse.json(
      { error: "Unable to save music submission. Please try again later." },
      { status: 500 }
    );
  }
}
