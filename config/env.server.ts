import "server-only";

const value = process.env.API_INTERNAL_URL;
if (!value) throw new Error("Missing API_INTERNAL_URL on the Next.js server.");
const url = new URL(value);
if (!["http:", "https:"].includes(url.protocol))
  throw new Error("API_INTERNAL_URL must be HTTP(S).");
export const apiInternalUrl = value.replace(/\/$/, "");
