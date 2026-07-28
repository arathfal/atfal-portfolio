export const PUBLIC_DATA_STALE_TIME = 5 * 60_000;

export const PUBLIC_BROWSER_CACHE_CONTROL =
  "public, max-age=0, must-revalidate";
export const PUBLIC_CDN_CACHE_CONTROL =
  "public, max-age=60, stale-while-revalidate=300";

export function createPublicCacheHeaders(): Headers {
  return new Headers({
    "Cache-Control": PUBLIC_BROWSER_CACHE_CONTROL,
    "CDN-Cache-Control": PUBLIC_CDN_CACHE_CONTROL,
    "Vercel-CDN-Cache-Control": PUBLIC_CDN_CACHE_CONTROL,
  });
}
