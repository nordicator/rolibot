const db = require("./db");
const { fetchItemDetails, getMetric, rolimonsLink } = require("./roli");
const { fetchBestPrice, mapLimit } = require("./bestPrice");

function crossed(direction, lastValue, currentValue, target) {
  if (typeof lastValue !== "number") return false;
  if (direction === "above") return lastValue < target && currentValue >= target;
  if (direction === "below") return lastValue > target && currentValue <= target;
  return false;
}

function shouldRearm(direction, currentValue, target) {
  if (direction === "above") return currentValue < target;
  if (direction === "below") return currentValue > target;
  return true;
}

async function pollOnce(client) {
  const active = db.prepare(`SELECT * FROM watches WHERE is_active = 1`).all();
  if (active.length === 0) return;

  const items = await fetchItemDetails();

  // Pre-fetch best prices for all best_price watches with small concurrency
  const bpWatches = active.filter(w => w.metric === "best_price");
  const bpIds = [...new Set(bpWatches.map(w => String(w.item_id)))];
  const bpMap = new Map();

  if (bpIds.length) {
    const conc = Math.max(1, Number(process.env.BESTPRICE_CONCURRENCY) || 3);
    const bpVals = await mapLimit(bpIds, conc, async (id) => {
      try { return await fetchBestPrice(id); } catch { return null; }
    });
    for (let i = 0; i < bpIds.length; i++) bpMap.set(bpIds[i], bpVals[i]);
  }

  for (const w of active) {
    const itemArr = items[String(w.item_id)];
    if (!itemArr) continue;

    let current = null;
    if (w.metric === "best_price") current = bpMap.get(String(w.item_id)) ?? null;
    else current = getMetric(itemArr, w.metric);

    // metric unavailable => skip (don't update last_value)
    if (typeof current !== "number") continue;

    // re-arm if waiting and price moved back across the boundary
    if (!w.armed && shouldRearm(w.direction, current, w.target)) {
      db.prepare(`UPDATE watches SET armed = 1, last_value = ? WHERE id = ?`).run(current, w.id);
      continue;
    }

    // crossing-only trigger
    if (w.armed && crossed(w.direction, w.last_value, current, w.target)) {
      const name = itemArr[0];
      const metricLabel = w.metric === "best_price" ? "best price" : w.metric;
      const msg =
        `🔔 **Crossing alert!** <@${w.user_id}>\n` +
        `Item: **${name}** (${w.item_id})\n` +
        `Link: ${rolimonsLink(w.item_id)}\n` +
        `Metric: **${metricLabel}**\n` +
        `Now: **${current}**\n` +
        `Target: **${w.direction} ${w.target}**\n` +
        `Watch ID: **#${w.id}**`;

      try {
        const channel = await client.channels.fetch(w.channel_id);
        if (channel && channel.isTextBased()) await channel.send({ content: msg });
      } catch {}

      // disarm until it re-crosses back
      db.prepare(`UPDATE watches SET armed = 0, last_value = ? WHERE id = ?`).run(current, w.id);
      continue;
    }

    // update last_value
    db.prepare(`UPDATE watches SET last_value = ? WHERE id = ?`).run(current, w.id);
  }
}

function startPoller(client, pollSeconds) {
  const s = Math.max(30, Number(pollSeconds) || 120);
  setInterval(() => pollOnce(client).catch((e) => console.error("[poll]", e.message)), s * 1000);
}

module.exports = { startPoller };
