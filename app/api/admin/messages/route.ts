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
  const filter = url.searchParams.get("filter") || "active";

  const where: Record<string, unknown> = {};
  if (filter === "unread") {
    where.isRead = false;
    where.isArchived = false;
  } else if (filter === "archived") {
    where.isArchived = true;
  } else if (filter === "active") {
    where.isArchived = false;
  }

  const messages = await prisma.contactMessage.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ messages });
}
