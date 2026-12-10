import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import {
  getPrivateCloudinaryDownloadUrl,
  isLocalDevFallbackAllowed,
  readLocalDevFile,
} from "@/lib/storage";
import { ensureDbConfigured, isValidObjectId } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

function sanitizeFilename(name: string): string {
  return name.replace(/[^\w.\- ()]/g, "_");
}

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string; kind: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const { id, kind } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }
  if (!["audio", "artwork", "document"].includes(kind)) {
    return NextResponse.json({ error: "Invalid file kind" }, { status: 400 });
  }

  const sub = await prisma.musicSubmission.findUnique({ where: { id } });
  if (!sub) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }

  let storageKey: string | null = null;
  let fileName: string | null = null;
  let mimeType: string | null = null;
  let resourceType: string | null = null;
  let provider: string | null = null;

  if (kind === "audio") {
    storageKey = sub.audioStorageKey;
    fileName = sub.audioFileName;
    mimeType = sub.audioMimeType;
    resourceType = sub.audioResourceType;
    provider = sub.audioStorageProvider;
  } else if (kind === "artwork") {
    storageKey = sub.artworkStorageKey;
    fileName = sub.artworkFileName;
    mimeType = sub.artworkMimeType;
    resourceType = sub.artworkResourceType;
    provider = sub.artworkStorageProvider;
  } else {
    storageKey = sub.documentStorageKey;
    fileName = sub.documentFileName;
    mimeType = sub.documentMimeType;
    resourceType = sub.documentResourceType;
    provider = sub.documentStorageProvider;
  }

  if (!storageKey || !fileName || !resourceType || !provider) {
    return NextResponse.json({ error: "Requested file is not attached" }, { status: 404 });
  }

  const url = new URL(req.url);
  const download = url.searchParams.get("download") === "1";

  if (provider === "local") {
    if (!isLocalDevFallbackAllowed()) {
      return NextResponse.json(
        { error: "Local storage files cannot be served in production" },
        { status: 404 }
      );
    }

    try {
      const data = await readLocalDevFile(storageKey);
      const total = data.length;
      const safeName = sanitizeFilename(fileName);
      const disposition = download
        ? `attachment; filename="${safeName}"`
        : `inline; filename="${safeName}"`;

      const rangeHeader = req.headers.get("range");
      if (rangeHeader && !download) {
        const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
        if (match) {
          const start = Number(match[1]);
          const end = match[2] ? Math.min(total - 1, Number(match[2])) : total - 1;
          if (start >= 0 && start < total && end >= start) {
            const chunk = data.subarray(start, end + 1);
            return new NextResponse(new Uint8Array(chunk), {
              status: 206,
              headers: {
                "Content-Type": mimeType || "application/octet-stream",
                "Content-Range": `bytes ${start}-${end}/${total}`,
                "Content-Length": String(chunk.length),
                "Accept-Ranges": "bytes",
                "Content-Disposition": disposition,
                "Cache-Control": "private, no-store",
              },
            });
          }
        }
      }

      return new NextResponse(new Uint8Array(data), {
        headers: {
          "Content-Type": mimeType || "application/octet-stream",
          "Content-Length": String(total),
          "Accept-Ranges": "bytes",
          "Content-Disposition": disposition,
          "Cache-Control": "private, no-store",
        },
      });
    } catch {
      return NextResponse.json({ error: "File not found in local storage" }, { status: 404 });
    }
  }

  try {
    const signedUrl = getPrivateCloudinaryDownloadUrl({
      storageKey,
      fileName,
      resourceType,
      download,
    });

    const res = NextResponse.redirect(signedUrl, { status: 302 });
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  } catch (err) {
    console.error("Failed to generate private download URL:", err);
    return NextResponse.json(
      { error: "Unable to sign private file URL" },
      { status: 500 }
    );
  }
}
