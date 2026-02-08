const db = require("../db");
const { fetchItemDetails, getMetric } = require("../roli");
const { fetchBestPrice } = require("../bestPrice");

module.exports = async function modify(interaction) {
  const id = interaction.options.getInteger("id", true);
  const metric = interaction.options.getString("metric") || null;
  const target = interaction.options.getInteger("target");
  const direction = interaction.options.getString("direction") || null;

  const existing = db.prepare(`
    SELECT * FROM watches
    WHERE id = ? AND guild_id = ? AND user_id = ? AND is_active = 1
  `).get(id, interaction.guildId, interaction.user.id);

  if (!existing) {
    return interaction.reply({ content: "❌ Watch not found (or not yours). Use /list.", ephemeral: true });
  }

  const newMetric = metric ?? existing.metric;
  const newTarget = (typeof target === "number") ? target : existing.target;
  const newDirection = direction ?? existing.direction;

  const items = await fetchItemDetails();
  const itemArr = items[String(existing.item_id)];

  // Block invalid transitions
  if (newMetric === "value" && itemArr && itemArr[3] === -1) {
    const name = itemArr[0] || `Item ${existing.item_id}`;
    return interaction.reply({
      content:
        `⚠️ **${name}** does not have an assigned Rolimon **value**.\n` +
        `Please use **RAP** or **Best Price** instead.`,
      ephemeral: true
    });
  }

  if (newMetric === "best_price") {
    let bp = null;
    try { bp = await fetchBestPrice(existing.item_id); } catch {}
    if (bp === null) {
      const name = itemArr?.[0] || `Item ${existing.item_id}`;
      return interaction.reply({
        content:
          `⚠️ **${name}** does not have an available **Best Price** right now.\n` +
          `Please use **RAP** or **Rolimon Value** instead.`,
        ephemeral: true
      });
    }
  }

  // Refresh last_value for crossing correctness
  let newLast = existing.last_value;
  try {
    if (newMetric === "best_price") {
      const bp = await fetchBestPrice(existing.item_id);
      if (typeof bp === "number") newLast = bp;
    } else if (itemArr) {
      const cur = getMetric(itemArr, newMetric);
      if (typeof cur === "number") newLast = cur;
    }
  } catch {}

  db.prepare(`
    UPDATE watches
    SET metric = ?, target = ?, direction = ?, last_value = ?, armed = 1
    WHERE id = ?
  `).run(newMetric, newTarget, newDirection, newLast, id);

  const metricLabel = newMetric === "best_price" ? "best price" : newMetric;

  return interaction.reply({
    content:
      `✅ Updated watch **#${id}**\n` +
      `• metric: **${metricLabel}**\n` +
      `• target: **${newDirection} ${newTarget}**\n` +
      `• re-armed ✅`,
    ephemeral: true
  });
};
