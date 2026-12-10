import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });
const required = [
  "SUPABASE_URL",
  "SUPABASE_ANON_KEY",
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET",
  "API_PUBLIC_URL",
  "FRONTEND_ORIGIN",
];
export function getConfig() {
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length)
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  return { ...process.env, PORT: Number(process.env.PORT || 3001) };
}
