// Catches any /api/* request that doesn't match one of the specific route files above (Cloudflare
// Pages matches the most specific route first, so this only ever runs as the fallback). Without it,
// an unmatched path like /api/ or /api/whatever fell through to the site's own index.html -- a ZAP
// scan flagged that as "Directory Browsing" (a false positive; this platform has no such feature),
// but there's no good reason for the API namespace to serve the website's HTML either way.
export function onRequest() {
  return new Response("Not found", { status: 404 });
}
