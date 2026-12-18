/**
 * Cloudinary & Image Management Service for KashiVindhya
 * Supports safe server-side validation (JPEG, PNG, WebP, max 5MB)
 * Gracefully operates in Mock Mode when Cloudinary credentials are unconfigured or demo
 */

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export const MAX_IMAGE_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface ImageUploadResult {
  url: string;
  publicId: string;
  format: string;
  bytes: number;
  width?: number;
  height?: number;
  isMock: boolean;
}

export function validateImageFile(
  mimeType: string,
  fileSizeBytes: number
): { isValid: boolean; error?: string } {
  if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {
    return {
      isValid: false,
      error: `Unsupported image format: ${mimeType}. Allowed formats are JPEG, PNG, and WebP.`,
    };
  }

  if (fileSizeBytes > MAX_IMAGE_FILE_SIZE_BYTES) {
    const sizeMb = (fileSizeBytes / (1024 * 1024)).toFixed(2);
    return {
      isValid: false,
      error: `File size exceeds 5MB limit (File size: ${sizeMb} MB).`,
    };
  }

  return { isValid: true };
}

/**
 * Uploads an image buffer or base64 to Cloudinary.
 * If CLOUDINARY_API_KEY is not set or set to placeholder, returns a high-fidelity mock image payload.
 */
export async function uploadImageToStorage(params: {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  folder?: string;
}): Promise<ImageUploadResult> {
  const { buffer, filename, mimeType, folder = "kashivindhya/hotels" } = params;

  const validation = validateImageFile(mimeType, buffer.length);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  const hasValidCredentials =
    Boolean(cloudName && apiKey && apiSecret) &&
    cloudName !== "placeholder_cloud_name" &&
    apiKey !== "placeholder_api_key";

  if (!hasValidCredentials) {
    // Audit Rule: Cloudinary mock uploads CANNOT silently operate in production
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Cloudinary configuration missing in production: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET must be configured. Mock image uploads are strictly forbidden in production."
      );
    }

    console.warn(
      `[CLOUDINARY DEV MOCK] Uploading '${filename}' via local Data-URI mock fallback. Set CLOUDINARY credentials for cloud storage.`
    );

    // High-quality mock fallback for development & offline architecture
    const cleanName = filename.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
    const mockId = `${folder}/${cleanName}_${Date.now()}`;
    // Encode to data URI for zero-broken-link local rendering
    const base64Data = buffer.toString("base64");
    const dataUrl = `data:${mimeType};base64,${base64Data}`;

    return {
      url: dataUrl,
      publicId: mockId,
      format: mimeType.split("/")[1] || "jpeg",
      bytes: buffer.length,
      width: 1200,
      height: 800,
      isMock: true,
    };
  }

  // Real Cloudinary upload via standard REST API
  const timestamp = Math.round(Date.now() / 1000);
  const crypto = await import("crypto");
  const signatureString = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash("sha1").update(signatureString).digest("hex");

  const formData = new FormData();
  const blob = new Blob([new Uint8Array(buffer)], { type: mimeType });
  formData.append("file", blob, filename);
  formData.append("api_key", apiKey!);
  formData.append("timestamp", String(timestamp));
  formData.append("folder", folder);
  formData.append("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Cloudinary upload failed: ${errText}`);
  }

  const result = await response.json();

  return {
    url: result.secure_url,
    publicId: result.public_id,
    format: result.format,
    bytes: result.bytes,
    width: result.width,
    height: result.height,
    isMock: false,
  };
}
