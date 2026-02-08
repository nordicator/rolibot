const fetch = require("node-fetch");

async function fetchAssetThumbs(assetIds, size = "150x150") {
  const ids = [...new Set(assetIds.map(String))].filter(Boolean);
  if (ids.length === 0) return new Map();

  const url =
    "https://thumbnails.roblox.com/v1/assets" +
    `?assetIds=${ids.join(",")}` +
    `&size=${encodeURIComponent(size)}` +
    `&format=Png&isCircular=false`;

  const res = await fetch(url, { headers: { "User-Agent": "rolibot/1.3" } });
  if (!res.ok) throw new Error(`Roblox thumbs HTTP ${res.status}`);
  const json = await res.json();

  const out = new Map();
  for (const row of json.data ?? []) {
    if (row?.targetId && row?.imageUrl) out.set(String(row.targetId), row.imageUrl);
  }
  return out;
}

module.exports = { fetchAssetThumbs };
