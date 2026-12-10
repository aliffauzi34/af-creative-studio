import crypto from "crypto";
import path from "path";
import { NextResponse } from "next/server";
import { assertSameOrigin, getCurrentAdmin } from "@/lib/auth";
import {
  FILE_RULES,
  isLocalDevFallbackAllowed,
  saveLocalDevFile,
  validateFileCandidate,
  type UploadPurpose,
} from "@/lib/storage";

export async function POST(req: Request) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  if (!isLocalDevFallbackAllowed()) {
    return NextResponse.json(
      { error: "Local filesystem uploads are disabled in this environment." },
      { status: 403 }
    );
  }

  const url = new URL(req.url);
  const purpose = url.searchParams.get("purpose") as UploadPurpose | null;
  if (!purpose || !(purpose in FILE_RULES)) {
    return NextResponse.json({ error: "Invalid upload purpose" }, { status: 400 });
  }

  // Admin-only purposes require an authenticated admin even in local dev
  if (
    purpose === "brand" ||
    purpose === "cover" ||
    purpose === "artist" ||
    purpose === "page"
  ) {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
  }

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const check = validateFileCandidate({
    purpose,
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type,
  });
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  const rule = FILE_RULES[purpose];
  const ext = path.extname(file.name).toLowerCase();
  const id = crypto.randomBytes(12).toString("hex");
  const storageKey = `${rule.folder}/${id}${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  await saveLocalDevFile(storageKey, buffer);

  return NextResponse.json({
    provider: "local",
    storageKey,
    public_id: storageKey,
    resource_type: rule.resourceType,
    bytes: file.size,
    secure_url:
      rule.accessType === "upload" ? `/api/media/${storageKey}` : undefined,
  });
}
