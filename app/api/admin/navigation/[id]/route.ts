import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, requireAdminApi } from "@/lib/auth";
import { navigationItemSchema } from "@/lib/validation";
import {
  ensureDbConfigured,
  formatZodError,
  isValidObjectId,
  parseJsonBody,
} from "@/lib/api-helpers";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const auth = await requireAdminApi(["SUPER_ADMIN", "ADMIN"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Navigation item not found" }, { status: 404 });
  }
  const body = await parseJsonBody(req);
  const parsed = navigationItemSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.navigationItem.update({
      where: { id },
      data: parsed.data,
    });
    revalidatePath("/", "layout");
    return NextResponse.json({ item: updated });
  } catch {
    return NextResponse.json({ error: "Navigation item not found" }, { status: 404 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const auth = await requireAdminApi(["SUPER_ADMIN", "ADMIN"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Navigation item not found" }, { status: 404 });
  }
  try {
    await prisma.navigationItem.delete({ where: { id } });
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Navigation item not found" }, { status: 404 });
  }
}
