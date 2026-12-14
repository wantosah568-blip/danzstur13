exports.handler = async function(event) {
  if (event.httpMethod !== "GET") return { statusCode: 405, headers: { Allow: "GET" }, body: "Method not allowed" };
  try {
    const target = new URL(String((event.queryStringParameters || {}).url || ""));
    const host = target.hostname.toLowerCase();
    const allowed = ["tiktokcdn.com","tiktokv.com","byteoversea.com","ibytedtos.com","tikwm.com","snssdk.com"].some(d => host === d || host.endsWith("." + d));
    if (target.protocol !== "https:" || !allowed) return { statusCode: 400, body: "Invalid video URL" };
    const upstream = await fetch(target.href, { headers: { "user-agent": "Mozilla/5.0", "referer": "https://www.tiktok.com/" } });
    const finalHost = new URL(upstream.url || target.href).hostname.toLowerCase();
    const finalAllowed = ["tiktokcdn.com","tiktokv.com","byteoversea.com","ibytedtos.com","tikwm.com","snssdk.com"].some(d => finalHost === d || finalHost.endsWith("." + d));
    if (!finalAllowed || !upstream.ok) return { statusCode: 502, body: "Video source unavailable" };
    const type = upstream.headers.get("content-type") || "video/mp4";
    if (!type.includes("video") && !type.includes("octet-stream")) return { statusCode: 502, body: "Invalid video response" };
    const bytes = Buffer.from(await upstream.arrayBuffer());
    return { statusCode: 200, isBase64Encoded: true, headers: {
      "Content-Type": type,
      "Content-Disposition": 'attachment; filename="BOS-DANZ13-TikTok.mp4"',
      "Cache-Control": "no-store"
    }, body: bytes.toString("base64") };
  } catch (_) { return { statusCode: 400, body: "Invalid video URL" }; }
};
