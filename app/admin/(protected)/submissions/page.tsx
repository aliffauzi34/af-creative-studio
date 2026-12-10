import SubmissionsListClient from "@/components/admin/SubmissionsListClient";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const rows = await prisma.musicSubmission.findMany({
    include: { _count: { select: { notes: true } } },
    orderBy: { createdAt: "desc" },
  });

  const submissions = rows.map((s) => ({
    id: s.id,
    referenceCode: s.referenceCode,
    artistName: s.artistName,
    email: s.email,
    songTitle: s.songTitle,
    releaseType: s.releaseType,
    genre: s.genre,
    country: s.country,
    status: s.status,
    createdAt: s.createdAt.toISOString(),
    notesCount: s._count.notes,
  }));

  return (
    <SubmissionsListClient
      initialSubmissions={submissions}
      initialStatus={sp.status || "ALL"}
    />
  );
}
