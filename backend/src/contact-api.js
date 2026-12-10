
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { sendContactMail } from "./contact-mail.js";

const contactSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    email: z.string().trim().email().max(200),
    message: z.string().trim().min(10).max(4000),
    service_id: z.string().uuid().nullable().optional(),
  })
  .strict();

async function readContactBody(request) {
  const contentType =
    request.headers.get("Content-Type") || "";

  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    throw Object.assign(
      new Error("Content-Type must be application/json."),
      { status: 415 },
    );
  }

  const limit = 64 * 1024;

  if (
    Number(request.headers.get("Content-Length") || 0) >
    limit
  ) {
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
  let size = 0;
  let text = "";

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

export async function handleContactApi(
  request,
  env,
  json,
) {
  if (request.method !== "POST") {
    return json(
      { error: "Method not allowed." },
      405,
    );
  }

  if (
    !env.SUPABASE_URL ||
    !env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return json(
      { error: "Contact submission is not configured." },
      503,
    );
  }

  try {
    const input = await readContactBody(request);
    const body = contactSchema.parse(input);

    const db = createClient(
      env.SUPABASE_URL,
      env.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      },
    );

    const { error } = await db
      .from("enquiries")
      .insert({
        ...body,
        status: "Active",
      });

    if (error) throw error;

    let emailStatus = "failed";

    try {
      emailStatus = await sendContactMail(env, body);
    } catch {
      console.error("Contact email delivery failed.");
    }

    if (emailStatus !== "accepted") {
      console.warn(
        "Contact email notification:",
        emailStatus,
      );
    }

    return json(
      {
        ok: true,
        emailStatus,
      },
      201,
    );
  } catch (error) {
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

    if (error.code === "23505") {
      return json(
        { error: "This record already exists." },
        409,
      );
    }

    if (error.code === "23503") {
      return json(
        { error: "Invalid linked service." },
        409,
      );
    }

    console.error(
      "Contact API failed:",
      error.code || error.name || "Unknown error",
    );

    return json(
      {
        error:
          "Unable to submit your enquiry. Please try again.",
      },
      500,
    );
  }
}
