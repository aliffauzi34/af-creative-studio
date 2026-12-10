export interface UploadedReceipt {
  storageKey: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  resourceType: "image" | "video" | "raw";
  provider: "cloudinary" | "local";
  version?: string | number;
  signature?: string;
  secureUrl?: string;
}

interface SignedUploadResponse {
  provider: "cloudinary" | "local";
  uploadUrl: string;
  resourceType: "image" | "video" | "raw";
  fields: Record<string, string>;
  error?: string;
}

export async function uploadFileWithSignature(params: {
  signatureEndpoint: string;
  purpose:
    | "brand"
    | "cover"
    | "artist"
    | "page"
    | "submission-audio"
    | "submission-artwork"
    | "submission-document";
  file: File;
  onProgress?: (percent: number) => void;
}): Promise<UploadedReceipt> {
  const sigRes = await fetch(params.signatureEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      purpose: params.purpose,
      fileName: params.file.name,
      fileSize: params.file.size,
      mimeType: params.file.type || "",
    }),
  });

  const sigData = (await sigRes.json()) as SignedUploadResponse;
  if (!sigRes.ok) {
    throw new Error(sigData.error || "Unable to initialize file upload");
  }

  const formData = new FormData();
  for (const [k, v] of Object.entries(sigData.fields)) {
    formData.append(k, v);
  }
  formData.append("file", params.file);

  const uploadResult = await new Promise<{
    public_id?: string;
    storageKey?: string;
    version?: string | number;
    signature?: string;
    secure_url?: string;
    bytes?: number;
    resource_type?: "image" | "video" | "raw";
    error?: { message?: string } | string;
  }>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", sigData.uploadUrl);

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && params.onProgress) {
        const pct = Math.min(99, Math.round((ev.loaded / ev.total) * 100));
        params.onProgress(pct);
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300) {
          params.onProgress?.(100);
          resolve(parsed);
        } else {
          const msg =
            typeof parsed.error === "string"
              ? parsed.error
              : parsed.error?.message || `Upload failed (${xhr.status})`;
          reject(new Error(msg));
        }
      } catch {
        reject(new Error(`Upload failed (${xhr.status})`));
      }
    };

    xhr.onerror = () => reject(new Error("Network error during file upload"));
    xhr.send(formData);
  });

  const storageKey = uploadResult.public_id || uploadResult.storageKey;
  if (!storageKey) {
    throw new Error("Upload completed without a storage key");
  }

  return {
    storageKey,
    fileName: params.file.name,
    fileSize: params.file.size,
    mimeType: params.file.type || "application/octet-stream",
    resourceType: uploadResult.resource_type || sigData.resourceType,
    provider: sigData.provider,
    version: uploadResult.version,
    signature: uploadResult.signature,
    secureUrl: uploadResult.secure_url,
  };
}
