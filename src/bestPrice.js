const fetch = require("node-fetch");

async function fetchJson(url) {
  const res = await fetch(url, { headers: { "User-Agent": "rolibot/1.4" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

function pickLowestFromResellers(json) {
  // economy v1 resellers often has `data: [{ price: number, ...}]`
  // marketplace-sales resellers often has similar structure; we guard both
  const arr = json?.data || json?.resellers || [];
  if (!Array.isArray(arr) || arr.length === 0) return null;

  // some endpoints already sort lowest-first, but we’ll be safe
  let best = null;
  for (const r of arr) {
    const p = r?.price ?? r?.unitPrice ?? r?.lowestPrice;
    if (typeof p === "number") best = (best === null) ? p : Math.min(best, p);
  }
  return best;
}

async function fetchBestPrice(assetId) {
  assetId = String(assetId);

  // 1) Try classic limited reseller endpoint
  try {
    const econ = await fetchJson(`https://economy.roblox.com/v1/assets/${assetId}/resellers?limit=10`);
    const best = pickLowestFromResellers(econ);
    if (typeof best === "number") return best;
  } catch (_) {
    // fall through
  }

  // 2) UGC limited path: assetId -> collectibleItemId -> marketplace-sales resellers
  // (This is the known workaround)  [oai_citation:2‡Developer Forum | Roblox](https://devforum.roblox.com/t/how-do-you-get-the-resellers-list-of-a-ugc-limited/2388187?utm_source=chatgpt.com)
  const details = await fetchJson(
    `https://catalog.roblox.com/v1/catalog/items/${assetId}/details?itemType=Asset`
  );

  const collectibleId =
    details?.collectibleItemId ||
    details?.data?.[0]?.collectibleItemId ||
    details?.collectibleItemDetail?.collectibleItemId;

  if (!collectibleId) return null;

  const mps = await fetchJson(
    `https://apis.roblox.com/marketplace-sales/v1/item/${collectibleId}/resellers?limit=10`
  );

  const best2 = pickLowestFromResellers(mps);
  return (typeof best2 === "number") ? best2 : null;
}

// concurrency-limited map
async function mapLimit(arr, limit, fn) {
  const out = new Array(arr.length);
  let i = 0;
  const workers = new Array(Math.max(1, limit)).fill(0).map(async () => {
    while (true) {
      const idx = i++;
      if (idx >= arr.length) return;
      out[idx] = await fn(arr[idx], idx);
    }
  });
  await Promise.all(workers);
  return out;
}

module.exports = { fetchBestPrice, mapLimit };