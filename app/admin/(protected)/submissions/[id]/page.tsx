import { notFound } from "next/navigation";
import SubmissionDetailClient from "@/components/admin/SubmissionDetailClient";
import { isValidObjectId } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminSubmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isValidObjectId(id)) {
    notFound();
  }
  const sub = await prisma.musicSubmission.findUnique({
    where: { id },
    include: {
      notes: { orderBy: { createdAt: "desc" } },
      history: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!sub) {
    notFound();
  }

  return (
    <SubmissionDetailClient
      initialSubmission={{
        id: sub.id,
        referenceCode: sub.referenceCode,
        artistName: sub.artistName,
        legalName: sub.legalName,
        email: sub.email,
        country: sub.country,
        phone: sub.phone,
        socialLinks: sub.socialLinks,
        songTitle: sub.songTitle,
        releaseType: sub.releaseType,
        genre: sub.genre,
        language: sub.language,
        preferredReleaseDate: sub.preferredReleaseDate
          ? sub.preferredReleaseDate.toISOString()
          : null,
        songwriterInfo: sub.songwriterInfo,
        producerInfo: sub.producerInfo,
        copyrightOwnership: sub.copyrightOwnership,
        previouslyReleased: sub.previouslyReleased,
        existingStreamingLinks: sub.existingStreamingLinks,
        audioFileName: sub.audioFileName,
        audioFileSize: sub.audioFileSize,
        audioMimeType: sub.audioMimeType,
        artworkFileName: sub.artworkFileName,
        artworkFileSize: sub.artworkFileSize,
        documentFileName: sub.documentFileName,
        documentFileSize: sub.documentFileSize,
        status: sub.status,
        createdAt: sub.createdAt.toISOString(),
        notes: sub.notes.map((n) => ({
          id: n.id,
          authorName: n.authorName,
          content: n.content,
          createdAt: n.createdAt.toISOString(),
        })),
        history: sub.history.map((h) => ({
          id: h.id,
          fromStatus: h.fromStatus,
          toStatus: h.toStatus,
          changedByName: h.changedByName,
          comment: h.comment,
          createdAt: h.createdAt.toISOString(),
        })),
      }}
    />
  );
}
