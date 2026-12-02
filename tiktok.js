exports.handler = async function(event) {
  if (event.httpMethod !== "GET") {
    return { statusCode: 405, headers: { "Allow": "GET", "content-type": "application/json" }, body: JSON.stringify({ ok: false, error: "Method not allowed." }) };
  }

  try {
    const rawUrl = String((event.queryStringParameters || {}).url || "").trim();
    let parsed;
    try { parsed = new URL(rawUrl); } catch (_) { parsed = null; }
    if (!parsed || !/^https?:$/.test(parsed.protocol) || !/(^|\.)tiktok\.com$/i.test(parsed.hostname)) {
      return { statusCode: 400, headers: { "content-type": "application/json" }, body: JSON.stringify({ ok: false, error: "URL TikTok tidak valid." }) };
    }

    const response = await fetch("https://www.tikwm.com/api/", {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
        "user-agent": "Mozilla/5.0"
      },
      body: new URLSearchParams({ url: parsed.href, hd: "1" })
    });
    if (!response.ok) throw new Error("Layanan downloader sedang tidak tersedia.");

    const json = await response.json();
    const data = json && json.data ? json.data : {};
    // TikWM's play/hdplay fields are the no-watermark video URLs.
    const video = data.hdplay || data.play;
    if (json.code !== 0 || !video) throw new Error((json && json.msg) || "Video tidak dapat diproses.");

    return {
      statusCode: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store"
      },
      body: JSON.stringify({
        ok: true,
        title: data.title || "TikTok video",
        video,
        audio: data.music || null
      })
    };
  } catch (error) {
    return {
      statusCode: 502,
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ ok: false, error: error.message || "Terjadi kesalahan." })
    };
  }
};
