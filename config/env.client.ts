/** URL public của API, được Next.js đóng vào bundle khi build. */
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
if (!apiUrl) {
  throw new Error('Missing NEXT_PUBLIC_API_URL at frontend build time.');
}
try {
  const url = new URL(apiUrl);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
} catch {
  throw new Error('NEXT_PUBLIC_API_URL must be an absolute HTTP(S) URL.');
}

export const clientEnv = Object.freeze({ apiUrl: apiUrl.replace(/\/$/, '') });
