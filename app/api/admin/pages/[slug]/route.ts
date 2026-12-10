import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, requireAdminApi } from "@/lib/auth";
import { DEFAULT_PAGES_MAP } from "@/lib/defaults";
import { pageContentUpdateSchema } from "@/lib/validation";
import {
  ensureDbConfigured,
  formatZodError,
  parseJsonBody,
} from "@/lib/api-helpers";

const ALLOWED_PAGE_SLUGS = new Set([
  "home",
  "about",
  "distribution",
  "contact",
  "music",
  "artists",
  "submit",
]);

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const { slug } = await context.params;
  if (!ALLOWED_PAGE_SLUGS.has(slug)) {
    return NextResponse.json({ error: "Unknown page slug" }, { status: 404 });
  }

  const def = DEFAULT_PAGES_MAP[slug];
  const row = await prisma.pageContent
    .findUnique({ where: { slug } })
    .catch(() => null);

  return NextResponse.json({
    page: row
      ? {
          slug: row.slug,
          title: row.title,
          metaTitle: row.metaTitle,
          metaDescription: row.metaDescription,
          ogImageUrl: row.ogImageUrl,
          sections: {
            ...(def.sections as Record<string, unknown>),
            ...((row.sections as Record<string, unknown>) || {}),
          },
          updatedAt: row.updatedAt,
        }
      : {
          slug,
          title: def.title,
          metaTitle: def.metaTitle,
          metaDescription: def.metaDescription,
          ogImageUrl: "",
          sections: def.sections,
          updatedAt: null,
        },
  });
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const auth = await requireAdminApi(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  if (auth.error) return auth.error;

  const { slug } = await context.params;
  if (!ALLOWED_PAGE_SLUGS.has(slug)) {
    return NextResponse.json({ error: "Unknown page slug" }, { status: 404 });
  }

  const body = await parseJsonBody(req);
  const parsed = pageContentUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  const saved = await prisma.pageContent.upsert({
    where: { slug },
    update: {
      title: parsed.data.title,
      metaTitle: parsed.data.metaTitle,
      metaDescription: parsed.data.metaDescription,
      ogImageUrl: parsed.data.ogImageUrl,
      sections: parsed.data.sections as Prisma.InputJsonValue,
      ...(parsed.data.translations !== undefined
        ? {
            translations:
              parsed.data.translations as unknown as Prisma.InputJsonValue,
          }
        : {}),
    },
    create: {
      slug,
      title: parsed.data.title,
      metaTitle: parsed.data.metaTitle,
      metaDescription: parsed.data.metaDescription,
      ogImageUrl: parsed.data.ogImageUrl,
      sections: parsed.data.sections as Prisma.InputJsonValue,
      translations: (parsed.data.translations ??
        {}) as unknown as Prisma.InputJsonValue,
    },
  });

  revalidatePath("/");
  revalidatePath(slug === "home" ? "/" : `/${slug}`);
  return NextResponse.json({ page: saved });
}
