import { createClient } from "@supabase/supabase-js";
import { resources } from "./resources.js";
import { handleAdminApi } from "./admin-api.js";
import { handleContactApi } from "./contact-api.js";
import { handleMediaUpload } from "./media-api.js";

/* ==========================================================
   XYPHORA PRIME (PVT) LTD
   CLOUDFLARE WORKERS BACKEND
   ========================================================== */

const PUBLIC_STATUS = {
  categories: "Active",
  staff: "Active",
  website: "Active",
  projects: "Published",
  blog: "Published",
  news: "Published",
  services: "Published",
  testimonials: "Published",
};

/* ==========================================================
   SUPABASE CONNECTION
   ========================================================== */

function createDatabaseClient(env, token = null) {
  return createClient(
    env.SUPABASE_URL,
    env.SUPABASE_ANON_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },

      ...(token
        ? {
            global: {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          }
        : {}),
    },
  );
}

/* ==========================================================
   CORS AND SECURITY HEADERS
   ========================================================== */

function responseHeaders(request, env) {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Cross-Origin-Resource-Policy": "cross-origin",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  });

  const origin = request.headers.get("Origin");

  const allowedOrigins = String(
    env.FRONTEND_ORIGIN || "",
  )
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (origin && allowedOrigins.includes(origin)) {
    headers.set(
      "Access-Control-Allow-Origin",
      origin,
    );

    headers.set(
      "Access-Control-Allow-Methods",
      "GET, HEAD, POST, PATCH, DELETE, OPTIONS",
    );

    headers.set(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization",
    );

    headers.set(
      "Access-Control-Max-Age",
      "86400",
    );
  }

  return headers;
}

/* ==========================================================
   PUBLIC WEBSITE STATISTICS
   ========================================================== */

async function getPublicStats(db) {
  const results = await Promise.all([
    db
      .from("projects")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("status", "Published"),

    db
      .from("projects")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("status", "Published")
      .or(
        "category.ilike.POS systems,category.ilike.POS",
      ),

    db
      .from("staff")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("status", "Active"),
  ]);

  const failed = results.find(
    (result) => result.error,
  );

  if (failed) {
    throw failed.error;
  }

  if (
    results.some(
      (result) => !Number.isInteger(result.count),
    )
  ) {
    throw new Error("Count response unavailable");
  }

  return {
    data: {
      projects: results[0].count,
      posProjects: results[1].count,
      staff: results[2].count,
    },
  };
}

/* ==========================================================
   PUBLIC RESOURCE DATA
   ========================================================== */

async function getPublicResource(db, resourceName) {
  if (
    !Object.hasOwn(resources, resourceName) ||
    !resources[resourceName].publicColumns
  ) {
    return null;
  }

  const resource = resources[resourceName];

  let query = db
    .from(resource.table)
    .select(resource.publicColumns)
    .limit(200);

  const publicStatus = PUBLIC_STATUS[resourceName];

  if (publicStatus) {
    query = query.eq("status", publicStatus);
  }

  if (resourceName === "news") {
    query = query
      .lte("published_at", new Date().toISOString())
      .order("published_at", {
        ascending: false,
      });
  } else if (
    ["projects", "blog"].includes(resourceName)
  ) {
    query = query.order("created_at", {
      ascending: false,
    });
  }

  if (
    [
      "services",
      "testimonials",
      "project-images",
    ].includes(resourceName)
  ) {
    query = query.order("display_order");
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return { data };
}

/* ==========================================================
   CLOUDFLARE WORKER ENTRY POINT
   ========================================================== */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const pathname =
      url.pathname.replace(/\/+$/, "") || "/";

    const method = request.method.toUpperCase();

    const headers = responseHeaders(request, env);

    const json = (body, status = 200) =>
      Response.json(body, {
        status,
        headers,
      });

    /* ======================================================
       CORS PREFLIGHT
       ====================================================== */

    if (method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers,
      });
    }

    try {
      /* ====================================================
         HEALTH ENDPOINT
         ==================================================== */

      if (
        method === "GET" &&
        pathname === "/api/health"
      ) {
        return json({
          ok: true,
          service: "xyphora-prime-api",
          runtime: "Cloudflare Workers",

          storageConfigured: Boolean(
            env.MEDIA_BUCKET,
          ),

          imageProcessingConfigured: Boolean(
            env.IMAGES,
          ),
        });
      }

      /* ====================================================
         PUBLIC WEBSITE STATISTICS
         ==================================================== */

      if (
        method === "GET" &&
        pathname === "/api/public/stats"
      ) {
        const db = createDatabaseClient(env);

        return json(await getPublicStats(db));
      }

      /* ====================================================
         PUBLIC RESOURCE ENDPOINTS
         ==================================================== */

      const publicMatch =
        /^\/api\/public\/([^/]+)$/.exec(pathname);

      if (method === "GET" && publicMatch) {
        const resourceName = publicMatch[1];

        const db = createDatabaseClient(env);

        const result = await getPublicResource(
          db,
          resourceName,
        );

        if (!result) {
          return json(
            { error: "Not found." },
            404,
          );
        }

        return json(result);
      }

      /* ====================================================
         ADMIN API ENDPOINTS
         ==================================================== */

      if (
        pathname === "/api/admin" ||
        pathname.startsWith("/api/admin/")
      ) {
        return await handleAdminApi(
          request,
          env,
          pathname,
          json,
        );
      }

      /* ====================================================
         CONTACT FORM ENDPOINT
         ==================================================== */

      if (pathname === "/api/contact") {
        return await handleContactApi(
          request,
          env,
          json,
        );
      }

      /* ====================================================
         ADMIN MEDIA UPLOAD - CLOUDFLARE R2
         ==================================================== */

      if (
        method === "POST" &&
        pathname === "/api/media"
      ) {
        return await handleMediaUpload(
          request,
          env,
          json,
        );
      }

      /* ====================================================
         PUBLIC MEDIA RETRIEVAL - CLOUDFLARE R2
         ==================================================== */

      if (
        (method === "GET" || method === "HEAD") &&
        pathname.startsWith("/api/media/")
      ) {
        const file = pathname.slice(
          "/api/media/".length,
        );

        const validFile =
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.webp$/i;

        if (!validFile.test(file)) {
          return json(
            { error: "Image not found." },
            404,
          );
        }

        /* CHECK R2 STORAGE */

        if (!env.MEDIA_BUCKET) {
          return json(
            {
              error: "Media storage is not configured.",
            },
            503,
          );
        }

        const key = `media/${file}`;

        /* RETRIEVE IMAGE */

        const object =
          method === "HEAD"
            ? await env.MEDIA_BUCKET.head(key)
            : await env.MEDIA_BUCKET.get(key);

        if (!object) {
          return json(
            { error: "Image not found." },
            404,
          );
        }

        /* IMAGE RESPONSE HEADERS */

        const mediaHeaders = new Headers(headers);

        mediaHeaders.set(
          "Content-Type",
          "image/webp",
        );

        mediaHeaders.set(
          "Cache-Control",
          "public, max-age=86400",
        );

        mediaHeaders.set(
          "X-Content-Type-Options",
          "nosniff",
        );

        mediaHeaders.set(
          "ETag",
          object.httpEtag,
        );

        mediaHeaders.set(
          "Content-Length",
          String(object.size),
        );

        /* RETURN IMAGE */

        return new Response(
          method === "HEAD" ? null : object.body,
          {
            status: 200,
            headers: mediaHeaders,
          },
        );
      }

      /* ====================================================
         UNSUPPORTED MEDIA METHODS
         ==================================================== */

      if (pathname === "/api/media") {
        return json(
          { error: "Method not allowed." },
          405,
        );
      }

      /* ====================================================
         UNKNOWN API ENDPOINT
         ==================================================== */

      return json(
        { error: "Not found." },
        404,
      );

    } catch (error) {
      /* ====================================================
         GLOBAL ERROR HANDLER
         ==================================================== */

      console.error(
        "Worker request failed:",
        error?.message || "Unknown error",
      );

      return json(
        {
          error:
            "Request failed. Check backend logs and configuration.",
        },
        500,
      );
    }
  },
};