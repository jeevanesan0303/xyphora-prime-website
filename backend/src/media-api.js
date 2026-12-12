import { authenticateAdmin } from "./admin-api.js";

/* ==========================================================
   XYPHORA PRIME (PVT) LTD
   CLOUDFLARE MEDIA UPLOAD API
   ========================================================== */

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_REQUEST_SIZE = MAX_FILE_SIZE + 64 * 1024;
const MAX_IMAGE_PIXELS = 20_000_000;

const ALLOWED_FORMATS = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

/* ==========================================================
   SECURE IMAGE UPLOAD
   ========================================================== */

export async function handleMediaUpload(
  request,
  env,
  json,
) {
  /* ADMIN AUTHENTICATION */

  const auth = await authenticateAdmin(request, env);

  if (auth.error) {
    return json(
      { error: auth.error },
      auth.status,
    );
  }

  /* CHECK STORAGE AND IMAGE PROCESSING */

  if (!env.MEDIA_BUCKET || !env.IMAGES) {
    return json(
      { error: "Media services are not configured." },
      503,
    );
  }

  /* VALIDATE REQUEST */

  const contentType =
    request.headers.get("Content-Type") || "";

  if (!/^multipart\/form-data\s*;/i.test(contentType)) {
    return json(
      { error: "Multipart form data is required." },
      415,
    );
  }

  const contentLength = Number(
    request.headers.get("Content-Length") || 0,
  );

  if (contentLength > MAX_REQUEST_SIZE) {
    return json(
      { error: "Maximum image size is 5 MB." },
      413,
    );
  }

  /* VALIDATE PUBLIC URL */

  const publicBase = String(
    env.API_PUBLIC_URL || new URL(request.url).origin,
  ).replace(/\/+$/, "");

  let publicUrl;

  try {
    publicUrl = new URL(publicBase);

    const localHosts = [
      "localhost",
      "127.0.0.1",
      "[::1]",
    ];

    if (
      publicUrl.protocol !== "https:" &&
      !(
        publicUrl.protocol === "http:" &&
        localHosts.includes(publicUrl.hostname) &&
        localHosts.includes(new URL(request.url).hostname)
      )
    ) {
      throw new Error("Invalid public URL");
    }
  } catch {
    return json(
      { error: "Invalid media public URL configuration." },
      503,
    );
  }

  try {
    /* READ REQUEST WITH SIZE LIMIT */

    const reader = request.body?.getReader();

    if (!reader) {
      return json(
        { error: "Image request is empty." },
        400,
      );
    }

    const chunks = [];
    let totalSize = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        totalSize += value.byteLength;

        if (totalSize > MAX_REQUEST_SIZE) {
          await reader.cancel();

          return json(
            { error: "Maximum image size is 5 MB." },
            413,
          );
        }

        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }

    /* PARSE MULTIPART FORM */

    let form;

    try {
      form = await new Response(
        new Blob(chunks),
        {
          headers: {
            "Content-Type": contentType,
          },
        },
      ).formData();
    } catch {
      return json(
        { error: "Invalid image upload request." },
        400,
      );
    }

    const files = form.getAll("image");
    const file = files[0];

    if (
      files.length !== 1 ||
      !(file instanceof File) ||
      file.size === 0
    ) {
      return json(
        { error: "Please select one image." },
        400,
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return json(
        { error: "Maximum image size is 5 MB." },
        413,
      );
    }

    if (!ALLOWED_FORMATS.has(file.type)) {
      return json(
        { error: "Only JPEG, PNG and WebP images are allowed." },
        415,
      );
    }

    /* VALIDATE ACTUAL IMAGE CONTENT */

    let info;

    try {
      info = await env.IMAGES.info(file.stream());
    } catch {
      return json(
        { error: "Invalid or corrupted image." },
        400,
      );
    }

    if (!ALLOWED_FORMATS.has(info.format)) {
      return json(
        { error: "Unsupported image format." },
        415,
      );
    }

    if (
      !Number.isInteger(info.width) ||
      !Number.isInteger(info.height) ||
      info.width <= 0 ||
      info.height <= 0 ||
      info.width * info.height > MAX_IMAGE_PIXELS
    ) {
      return json(
        { error: "Image dimensions are too large." },
        400,
      );
    }

    /* OPTIMIZE AND CONVERT TO WEBP */

    const optimized = await env.IMAGES
      .input(file.stream())
      .transform({
        width: 1800,
        height: 1800,
        fit: "scale-down",
      })
      .output({
        format: "image/webp",
        quality: 82,
      });

    const response = optimized.response();

    if (
      !response.ok ||
      !response.body ||
      !response.headers
        .get("Content-Type")
        ?.startsWith("image/webp")
    ) {
      return json(
        { error: "Image optimization failed." },
        502,
      );
    }

    /* GENERATE UNIQUE FILE NAME */

    const filename = `${crypto.randomUUID()}.webp`;
    const key = `media/${filename}`;

    /* UPLOAD TO EXISTING CLOUDFLARE R2 */

    await env.MEDIA_BUCKET.put(
      key,
      await response.arrayBuffer(),
      {
        httpMetadata: {
          contentType: "image/webp",
          cacheControl: "public, max-age=86400",
        },
      },
    );

    /* RETURN IMAGE URL */

    return json(
      {
        url: `${publicUrl.origin}/api/media/${filename}`,
      },
      201,
    );
  } catch (error) {
    console.error(
      "Media upload failed:",
      error?.message || "Unknown error",
    );

    return json(
      { error: "Image upload failed. Please try again." },
      500,
    );
  }
}