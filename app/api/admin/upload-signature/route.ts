import { NextResponse } from "next/server";
import { z } from "zod";
import { assertSameOrigin, requireAdminApi } from "@/lib/auth";
import { createSignedUploadParams, validateFileCandidate } from "@/lib/storage";
import { formatZodError, parseJsonBody } from "@/lib/api-helpers";

const adminUploadSchema = z.object({
  purpose: z.enum(["brand", "cover", "artist", "page"]),
  fileName: z.string().trim().min(1).max(260),
  fileSize: z.number().int().positive(),
  mimeType: z.string().trim().max(160).default(""),
});

export async function POST(req: Request) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await parseJsonBody(req);
  const parsed = adminUploadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  const check = validateFileCandidate(parsed.data);
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  try {
    const signed = createSignedUploadParams(parsed.data.purpose);
    return NextResponse.json(signed);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Upload service unavailable",
      },
      { status: 503 }
    );
  }
}
