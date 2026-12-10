
import { createClient } from "@supabase/supabase-js";
import { resources, sanitize } from "./resources.js";

/* ==========================================================
   XYPHORA PRIME (PVT) LTD
   CLOUDFLARE ADMIN API
   ========================================================== */

function createAdminClient(env, token) {
  return createClient(
    env.SUPABASE_URL,
    env.SUPABASE_ANON_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    },
  );
}

/* ==========================================================
   ADMIN AUTHENTICATION
   ========================================================== */

export async function authenticateAdmin(request, env) {
  const authorization =
    request.headers.get("Authorization") || "";

  const match = /^Bearer (.+)$/.exec(authorization);

  if (!match) {
    return {
      status: 401,
      error: "Sign in required.",
    };
  }

  try {
    const token = match[1];

    const db = createAdminClient(env, token);

    const { data, error } =
      await db.auth.getUser(token);

    if (error || !data?.user) {
      return {
        status: 401,
        error: "Session invalid or expired.",
      };
    }

    const admin = await db.rpc("is_admin");

    if (admin.error || admin.data !== true) {
      return {
        status: 403,
        error: "This account is not an administrator.",
      };
    }

    return {
      db,
      user: data.user,
    };
  } catch {
    return {
      status: 503,
      error: "Authentication service unavailable.",
    };
  }
}

/* ==========================================================
   REQUEST BODY VALIDATION
   ========================================================== */

async function readJson(request) {
  const contentType =
    request.headers.get("Content-Type") || "";

  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    throw Object.assign(
      new Error("Content-Type must be application/json."),
      { status: 415 },
    );
  }

  const limit = 64 * 1024;
  const length = Number(
    request.headers.get("Content-Length") || 0,
  );

  if (length > limit) {
    throw Object.assign(
      new Error("Request body is too large."),
      { status: 413 },
    );
  }

  const reader = request.body?.getReader();

  if (!reader) {
    throw Object.assign(
      new Error("Request body is required."),
      { status: 400 },
    );
  }

  const decoder = new TextDecoder();
  let text = "";
  let size = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      size += value.byteLength;

      if (size > limit) {
        await reader.cancel();

        throw Object.assign(
          new Error("Request body is too large."),
          { status: 413 },
        );
      }

      text += decoder.decode(value, {
        stream: true,
      });
    }

    text += decoder.decode();
  } finally {
    reader.releaseLock();
  }

  try {
    return JSON.parse(text);
  } catch {
    throw Object.assign(
      new Error("Invalid JSON request."),
      { status: 400 },
    );
  }
}

/* ==========================================================
   ADMIN ROUTES
   ========================================================== */

export async function handleAdminApi(
  request,
  env,
  pathname,
  json,
) {
  const auth = await authenticateAdmin(
    request,
    env,
  );

  if (auth.error) {
    return json(
      { error: auth.error },
      auth.status,
    );
  }

  const db = auth.db;
  const method = request.method.toUpperCase();

  /* ADMIN SESSION */

  if (
    method === "GET" &&
    pathname === "/api/admin/session"
  ) {
    return json({ ok: true });
  }

  const match =
    /^\/api\/admin\/([^/]+)(?:\/([^/]+))?$/.exec(
      pathname,
    );

  if (!match) {
    return json({ error: "Not found." }, 404);
  }

  const resourceName = match[1];
  const id = match[2];

  if (!Object.hasOwn(resources, resourceName)) {
    return json({ error: "Not found." }, 404);
  }

  const resource = resources[resourceName];

  try {
    /* GET RECORDS */

    if (method === "GET" && !id) {
      const { data, error } = await db
        .from(resource.table)
        .select("*")
        .limit(500);

      if (error) throw error;

      return json({ data });
    }

    /* CREATE RECORD */

    if (method === "POST" && !id) {
      const input = await readJson(request);

      const body = sanitize(
        resourceName,
        input,
      );

      if (resourceName === "website") {
        body.id = 1;
      }

      const { data, error } = await db
        .from(resource.table)
        .insert(body)
        .select()
        .single();

      if (error) throw error;

      return json({ data }, 201);
    }

    /* UPDATE RECORD */

    if (method === "PATCH" && id) {
      const input = await readJson(request);

      const body = sanitize(
        resourceName,
        input,
        true,
      );

      if (!Object.keys(body).length) {
        return json(
          { error: "No fields supplied." },
          400,
        );
      }

      const { data, error } = await db
        .from(resource.table)
        .update(body)
        .eq("id", id)
        .select()
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        return json(
          { error: "Record not found." },
          404,
        );
      }

      return json({ data });
    }

    /* DELETE RECORD */

    if (method === "DELETE" && id) {
      const { data, error } = await db
        .from(resource.table)
        .delete()
        .eq("id", id)
        .select("id")
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        return json(
          { error: "Record not found." },
          404,
        );
      }

      return json({ ok: true });
    }

    return json(
      { error: "Method not allowed." },
      405,
    );
  } catch (error) {
    /* DUPLICATE RECORD */

    if (error.code === "23505") {
      return json(
        {
          error:
            "This name or slug already exists. Please choose another.",
        },
        409,
      );
    }

    /* LINKED RECORD */

    if (error.code === "23503") {
      return json(
        {
          error:
            "This record is linked to other data. Choose a valid linked record, or reassign projects before deleting a category.",
        },
        409,
      );
    }

    /* VALIDATION ERROR */

    if (error.name === "ZodError") {
      return json(
        {
          error: error.issues
            .map(
              (issue) =>
                `${issue.path.join(".")}: ${issue.message}`,
            )
            .join("; "),
        },
        400,
      );
    }

    if ([400, 413, 415].includes(error.status)) {
      return json(
        { error: error.message },
        error.status,
      );
    }

    console.error(
      "Admin API request failed:",
      error.code || error.name || "Unknown error",
    );

    return json(
      {
        error:
          "Request failed. Check backend logs and configuration.",
      },
      500,
    );
  }
}
