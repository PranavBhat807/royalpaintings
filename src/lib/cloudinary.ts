import { v2 as cloudinary } from "cloudinary";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

export class CloudinaryValidationError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "CloudinaryValidationError";
    this.status = status;
  }
}

function configureCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary credentials are not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

export function validateImageFile(file: File): void {
  if (!file || file.size === 0) {
    throw new CloudinaryValidationError("Please select a non-empty image file.");
  }

  if (file.size > MAX_IMAGE_BYTES) {
    throw new CloudinaryValidationError(
      "Image file exceeds the maximum allowed size of 5 MB.",
      413
    );
  }

  const mime = (file.type || "").toLowerCase();
  const fileName = (file.name || "").toLowerCase();
  const dotIdx = fileName.lastIndexOf(".");
  const ext = dotIdx >= 0 ? fileName.slice(dotIdx) : "";

  const mimeAllowed = ALLOWED_MIME_TYPES.has(mime);
  const extAllowed = ALLOWED_EXTENSIONS.has(ext);

  if (!mimeAllowed && !(mime === "" && extAllowed)) {
    throw new CloudinaryValidationError(
      "Unsupported image format. Please upload a JPG, PNG, or WebP file."
    );
  }
}

export async function uploadPaintingImage(
  file: File,
  folder = "paintings"
): Promise<{ secureUrl: string; publicId: string }> {
  validateImageFile(file);
  configureCloudinary();

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error || !result) {
          reject(
            new Error(
              error?.message || "Cloudinary upload failed without a result."
            )
          );
          return;
        }
        resolve({
          secureUrl: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
}

export async function deletePaintingImage(publicId: string): Promise<void> {
  if (!publicId || !publicId.trim()) return;
  configureCloudinary();

  const result = await cloudinary.uploader.destroy(publicId.trim(), {
    resource_type: "image",
  });

  if (
    result &&
    result.result !== "ok" &&
    result.result !== "not found"
  ) {
    throw new Error(
      `Failed to delete Cloudinary asset (${publicId}): ${result.result}`
    );
  }
}
