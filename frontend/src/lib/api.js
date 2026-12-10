import { createClient } from "@supabase/supabase-js";
const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_ANON_KEY;
let client = null;
try {
  if (url && key && !url.includes("YOUR_PROJECT"))
    client = createClient(url, key);
} catch {
  /* Keep the public site usable if environment values are invalid. */
}
export const supabase = client;
const base = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export async function api(path, { token, body, method = "GET", file } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch(base + path, {
      method,
      headers,
      body: file || (body !== undefined ? JSON.stringify(body) : undefined),
      signal: controller.signal,
    });
    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error(
        `Server returned ${response.status}. Check the backend/API URL.`,
      );
    }
    if (!response.ok)
      throw new Error(result.error || `Request failed (${response.status}).`);
    return result;
  } catch (error) {
    if (error.name === "AbortError")
      throw new Error(
        "Request timed out. Please check the backend connection.",
      );
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
