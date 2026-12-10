import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { ensureDbConfigured } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const url = new URL(req.url);
  const status = url.searchParams.get("status")?.trim();
  const q = url.searchParams.get("q")?.trim();

  const where: Record<string, unknown> = {};
  if (
    status &&
    ["PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED", "RELEASED"].includes(
      status
    )
  ) {
    where.status = status;
  }

  if (q) {
    where.OR = [
      { referenceCode: { contains: q, mode: "insensitive" } },
      { artistName: { contains: q, mode: "insensitive" } },
      { songTitle: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { genre: { contains: q, mode: "insensitive" } },
    ];
  }

  const submissions = await prisma.musicSubmission.findMany({
    where,
    include: {
      _count: { select: { notes: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ submissions });
}
