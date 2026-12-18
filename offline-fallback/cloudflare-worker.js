// Cloudflare Worker — Independent Origin Failover
// Deploy on Cloudflare Workers in front of your custom domain.
// Whenever the primary origin server returns 5xx or fails to respond,
// this Worker serves your independently hosted fallback page.

const FALLBACK_PAGE_URL = "https://your-independent-fallback.pages.dev";

export default {
  async fetch(request) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return fetch(request);
    }

    const accept = request.headers.get("Accept") || "";
    const isHtmlNav = accept.includes("text/html");

    try {
      const originResponse = await fetch(request, {
        cf: { cacheTtl: 0 }
      });

      if (originResponse.status >= 500 && isHtmlNav) {
        return serveFallback(request);
      }
      return originResponse;
    } catch (_err) {
      if (isHtmlNav) {
        return serveFallback(request);
      }
      return new Response("Service Unavailable", { status: 503 });
    }
  }
};

async function serveFallback(request) {
  const url = new URL(FALLBACK_PAGE_URL);
  url.searchParams.set("return", request.url);
  try {
    const fallbackRes = await fetch(url.toString(), { method: "GET" });
    const html = await fallbackRes.text();
    return new Response(html, {
      status: 503,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "Retry-After": "15"
      }
    });
  } catch (_e) {
    return new Response("<h1>Temporarily Unavailable</h1><p>Please retry shortly.</p>", {
      status: 503,
      headers: { "Content-Type": "text/html; charset=utf-8", "Retry-After": "15" }
    });
  }
}
