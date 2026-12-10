import { NextResponse } from "next/server";
import { z } from "zod";
import { assertSameOrigin, getClientIp } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  createSignedUploadParams,
  validateFileCandidate,
} from "@/lib/storage";
import { formatZodError, parseJsonBody } from "@/lib/api-helpers";

const signatureRequestSchema = z.object({
  purpose: z.enum([
    "submission-audio",
    "submission-artwork",
    "submission-document",
  ]),
  fileName: z.string().trim().min(1).max(260),
  fileSize: z.number().int().positive(),
  mimeType: z.string().trim().max(160).default(""),
});

export async function POST(req: Request) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const ip = await getClientIp(req);
  const rl = await checkRateLimit(`sub-upload:${ip}`, 30, 600);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many upload attempts. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  const body = await parseJsonBody(req);
  const parsed = signatureRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  const fileCheck = validateFileCandidate(parsed.data);
  if (!fileCheck.ok) {
    return NextResponse.json({ error: fileCheck.error }, { status: 400 });
  }

  try {
    const signed = createSignedUploadParams(parsed.data.purpose);
    return NextResponse.json(signed);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "File storage service is unavailable",
      },
      { status: 503 }
    );
  }
}
