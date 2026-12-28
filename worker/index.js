const SPA_PREFIXES = ['/harry-potter'];

function notFoundHtml(pathname) {
  const safePath = pathname.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[c]);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>404 — Stupid Random Things</title>
  <style>
    body { margin:0; min-height:100vh; display:grid; place-items:center; background:#07080d; color:#f3f4f8; font-family:ui-sans-serif,system-ui,sans-serif; padding:24px; }
    .box { max-width:460px; text-align:center; padding:32px; border:1px solid rgba(255,255,255,0.12); border-radius:20px; background:rgba(17,20,31,0.8); }
    h1 { margin:0 0 10px; font-size:2rem; }
    p { color:#9aa3b8; line-height:1.6; }
    code { color:#e2e8f0; background:rgba(255,255,255,0.08); padding:2px 6px; border-radius:6px; }
    a { display:inline-block; margin-top:16px; color:#d4af37; text-decoration:none; font-weight:600; }
  </style>
</head>
<body>
  <div class="box">
    <h1>404</h1>
    <p>No experiment lives at <code>${safePath}</code>.</p>
    <a href="/">← Back to Stupid Random Things</a>
  </div>
</body>
</html>`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    // Canonical trailing slash for mounted sub-apps
    for (const prefix of SPA_PREFIXES) {
      if (pathname === prefix) {
        url.pathname = `${prefix}/`;
        return Response.redirect(url.toString(), 301);
      }
    }

    // Try direct static asset lookup first
    const assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.status !== 404) {
      return assetResponse;
    }

    // Client-side SPA fallback for non-file routes under each mounted project
    const looksLikeFile = /\.[a-z0-9]+$/i.test(pathname);
    if (!looksLikeFile && (request.method === 'GET' || request.method === 'HEAD')) {
      for (const prefix of SPA_PREFIXES) {
        if (pathname === `${prefix}/` || pathname.startsWith(`${prefix}/`)) {
          const spaUrl = new URL(`${prefix}/index.html`, url.origin);
          return env.ASSETS.fetch(new Request(spaUrl.toString(), { method: request.method, headers: request.headers }));
        }
      }
    }

    return new Response(notFoundHtml(pathname), {
      status: 404,
      headers: { 'content-type': 'text/html; charset=utf-8' },
    });
  },
};
