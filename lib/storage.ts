import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { v2 as cloudinary } from "cloudinary";

export type UploadPurpose =
  | "brand"
  | "cover"
  | "artist"
  | "page"
  | "submission-audio"
  | "submission-artwork"
  | "submission-document";

export const FILE_RULES: Record<
  UploadPurpose,
  {
    maxBytes: number;
    resourceType: "image" | "video" | "raw";
    accessType: "upload" | "private";
    allowedMimeTypes: string[];
    allowedExtensions: string[];
    folder: string;
  }
> = {
  brand: {
    maxBytes: 10 * 1024 * 1024,
    resourceType: "image",
    accessType: "upload",
    allowedMimeTypes: [
      "image/png",
      "image/jpeg",
      "image/webp",
      "image/svg+xml",
      "image/x-icon",
      "image/vnd.microsoft.icon",
    ],
    allowedExtensions: [".png", ".jpg", ".jpeg", ".webp", ".svg", ".ico"],
    folder: "af-public/brand",
  },
  cover: {
    maxBytes: 15 * 1024 * 1024,
    resourceType: "image",
    accessType: "upload",
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
    folder: "af-public/covers",
  },
  artist: {
    maxBytes: 15 * 1024 * 1024,
    resourceType: "image",
    accessType: "upload",
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
    folder: "af-public/artists",
  },
  page: {
    maxBytes: 15 * 1024 * 1024,
    resourceType: "image",
    accessType: "upload",
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
    folder: "af-public/pages",
  },
  "submission-audio": {
    maxBytes: 150 * 1024 * 1024,
    resourceType: "video",
    accessType: "private",
    allowedMimeTypes: [
      "audio/wav",
      "audio/x-wav",
      "audio/wave",
      "audio/vnd.wave",
      "audio/mpeg",
      "audio/mp3",
      "audio/flac",
      "audio/x-flac",
      "audio/aac",
      "audio/mp4",
      "audio/x-m4a",
    ],
    allowedExtensions: [".wav", ".mp3", ".flac", ".aac", ".m4a"],
    folder: "af-submissions/private/audio",
  },
  "submission-artwork": {
    maxBytes: 15 * 1024 * 1024,
    resourceType: "image",
    accessType: "private",
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
    folder: "af-submissions/private/artwork",
  },
  "submission-document": {
    maxBytes: 25 * 1024 * 1024,
    resourceType: "raw",
    accessType: "private",
    allowedMimeTypes: [
      "application/pdf",
      "text/plain",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/zip",
      "application/x-zip-compressed",
    ],
    allowedExtensions: [".pdf", ".txt", ".doc", ".docx", ".zip"],
    folder: "af-submissions/private/documents",
  },
};

export function isCloudStorageConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

export function isLocalDevFallbackAllowed(): boolean {
  return (
    !isCloudStorageConfigured() &&
    process.env.NODE_ENV !== "production" &&
    process.env.VERCEL !== "1"
  );
}

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
    api_key: process.env.CLOUDINARY_API_KEY?.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
    secure: true,
  });
}

export function validateFileCandidate(params: {
  purpose: UploadPurpose;
  fileName: string;
  fileSize: number;
  mimeType: string;
}): { ok: true } | { ok: false; error: string } {
  const rule = FILE_RULES[params.purpose];
  if (!rule) {
    return { ok: false, error: "Unsupported upload category" };
  }

  if (!Number.isFinite(params.fileSize) || params.fileSize <= 0) {
    return { ok: false, error: "File appears empty" };
  }

  if (params.fileSize > rule.maxBytes) {
    const mb = Math.round(rule.maxBytes / (1024 * 1024));
    return { ok: false, error: `File exceeds maximum size of ${mb} MB` };
  }

  const ext = path.extname(params.fileName).toLowerCase();
  const mime = params.mimeType.toLowerCase().split(";")[0]?.trim() || "";

  const extAllowed = rule.allowedExtensions.includes(ext);
  const mimeAllowed = mime === "" || rule.allowedMimeTypes.includes(mime);

  if (!extAllowed || !mimeAllowed) {
    return {
      ok: false,
      error: `Invalid file format. Allowed: ${rule.allowedExtensions.join(", ")}`,
    };
  }

  return { ok: true };
}

export function createSignedUploadParams(purpose: UploadPurpose) {
  const rule = FILE_RULES[purpose];

  if (isCloudStorageConfigured()) {
    configureCloudinary();
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME!.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY!.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET!.trim();
    const timestamp = Math.floor(Date.now() / 1000);

    const paramsToSign: Record<string, string | number> = {
      folder: rule.folder,
      timestamp,
      type: rule.accessType,
    };

    const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

    return {
      provider: "cloudinary" as const,
      uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/${rule.resourceType}/upload`,
      resourceType: rule.resourceType,
      accessType: rule.accessType,
      fields: {
        api_key: apiKey,
        timestamp: String(timestamp),
        signature,
        folder: rule.folder,
        type: rule.accessType,
      },
    };
  }

  if (isLocalDevFallbackAllowed()) {
    const token = crypto.randomBytes(16).toString("hex");
    return {
      provider: "local" as const,
      uploadUrl: `/api/uploads/local?purpose=${encodeURIComponent(purpose)}&token=${token}`,
      resourceType: rule.resourceType,
      accessType: rule.accessType,
      fields: {} as Record<string, string>,
    };
  }

  throw new Error(
    "Persistent cloud storage (Cloudinary) is not configured for production uploads."
  );
}

export function verifySubmissionUploadReceipt(params: {
  purpose: "submission-audio" | "submission-artwork" | "submission-document";
  receipt: {
    storageKey: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    resourceType: "image" | "video" | "raw";
    provider: "cloudinary" | "local";
    version?: string | number;
    signature?: string;
  };
}): { ok: true } | { ok: false; error: string } {
  const rule = FILE_RULES[params.purpose];
  const fileCheck = validateFileCandidate({
    purpose: params.purpose,
    fileName: params.receipt.fileName,
    fileSize: params.receipt.fileSize,
    mimeType: params.receipt.mimeType,
  });
  if (!fileCheck.ok) return fileCheck;

  if (params.receipt.resourceType !== rule.resourceType) {
    return { ok: false, error: "Invalid uploaded resource type" };
  }

  if (params.receipt.provider === "local") {
    if (!isLocalDevFallbackAllowed()) {
      return { ok: false, error: "Local uploads are disabled in production" };
    }
    if (!params.receipt.storageKey.startsWith(`${rule.folder}/`)) {
      return { ok: false, error: "Invalid local storage key" };
    }
    return { ok: true };
  }

  if (!isCloudStorageConfigured()) {
    return { ok: false, error: "Cloud storage is not configured" };
  }

  if (!params.receipt.storageKey.startsWith(`${rule.folder}/`)) {
    return { ok: false, error: "Invalid upload folder prefix" };
  }

  if (
    params.receipt.version === undefined ||
    params.receipt.version === null ||
    !params.receipt.signature
  ) {
    return { ok: false, error: "Missing upload verification signature" };
  }

  configureCloudinary();
  const expectedSig = cloudinary.utils.api_sign_request(
    {
      public_id: params.receipt.storageKey,
      version: String(params.receipt.version),
    },
    process.env.CLOUDINARY_API_SECRET!.trim()
  );

  const expectedBuf = Buffer.from(expectedSig, "utf8");
  const actualBuf = Buffer.from(params.receipt.signature, "utf8");
  if (
    expectedBuf.length !== actualBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, actualBuf)
  ) {
    return { ok: false, error: "Upload signature verification failed" };
  }

  return { ok: true };
}

export function getPrivateCloudinaryDownloadUrl(params: {
  storageKey: string;
  fileName: string;
  resourceType: string;
  download: boolean;
}): string {
  configureCloudinary();
  const ext = path.extname(params.fileName).replace(/^\./, "").toLowerCase();
  const keyHasExt = ext && params.storageKey.toLowerCase().endsWith(`.${ext}`);
  const format = params.resourceType === "raw" && keyHasExt ? "" : ext;
  const expiresAt = Math.floor(Date.now() / 1000) + 300; // 5 minutes

  return cloudinary.utils.private_download_url(params.storageKey, format, {
    resource_type: params.resourceType as "image" | "video" | "raw",
    type: "private",
    expires_at: expiresAt,
    attachment: params.download,
  });
}

const LOCAL_STORAGE_ROOT = path.resolve(process.cwd(), ".local-storage");

export function resolveLocalStoragePath(storageKey: string): string {
  const normalized = path.posix.normalize(storageKey).replace(/^(\.\.\/)+/, "");
  const resolved = path.resolve(LOCAL_STORAGE_ROOT, normalized);
  if (!resolved.startsWith(LOCAL_STORAGE_ROOT + path.sep)) {
    throw new Error("Invalid local storage path");
  }
  return resolved;
}

export async function saveLocalDevFile(
  storageKey: string,
  buffer: Buffer
): Promise<void> {
  if (!isLocalDevFallbackAllowed()) {
    throw new Error("Local filesystem storage is forbidden in production");
  }
  const target = resolveLocalStoragePath(storageKey);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, buffer);
}

export async function readLocalDevFile(storageKey: string): Promise<Buffer> {
  const target = resolveLocalStoragePath(storageKey);
  return fs.readFile(target);
}
