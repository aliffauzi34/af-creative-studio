import path from "path";
import { NextResponse } from "next/server";
import { isLocalDevFallbackAllowed, readLocalDevFile } from "@/lib/storage";

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ key: string[] }> }
) {
  if (!isLocalDevFallbackAllowed()) {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }

  const { key } = await context.params;
  const joined = key.join("/");

  // Strictly permit ONLY af-public/* assets here. Private submission files are NEVER served here.
  if (!joined.startsWith("af-public/")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const data = await readLocalDevFile(joined);
    const ext = path.extname(joined).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || "application/octet-stream";

    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
