import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, requireAdminApi } from "@/lib/auth";
import { navigationItemSchema } from "@/lib/validation";
import {
  ensureDbConfigured,
  formatZodError,
  parseJsonBody,
} from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const items = await prisma.navigationItem.findMany({
    orderBy: [{ location: "asc" }, { order: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const auth = await requireAdminApi(["SUPER_ADMIN", "ADMIN"]);
  if (auth.error) return auth.error;

  const body = await parseJsonBody(req);
  const parsed = navigationItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  const created = await prisma.navigationItem.create({
    data: parsed.data,
  });

  revalidatePath("/", "layout");
  return NextResponse.json({ item: created }, { status: 201 });
}
