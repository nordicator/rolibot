const db = require("../db");
const { parseItemId, fetchItemDetails, getMetric, rolimonsLink } = require("../roli");
const { fetchBestPrice } = require("../bestPrice");

module.exports = async function watch(interaction) {
  const itemInput = interaction.options.getString("item", true);
  const metric = interaction.options.getString("metric", true);
  const target = interaction.options.getInteger("target", true);
  const direction = interaction.options.getString("direction") || "above";

  const itemId = parseItemId(itemInput);
  if (!itemId) {
    return interaction.reply({
      content: "❌ Couldn't parse an item id. Send a Rolimon item link or a numeric item id.",
      ephemeral: true
    });
  }

  const items = await fetchItemDetails();
  const itemArr = items[String(itemId)];
  if (!itemArr) {
    return interaction.reply({ content: `❌ Item ${itemId} not found on Rolimon's.`, ephemeral: true });
  }

  const name = itemArr[0];

  // Block Rolimon value watches when value = -1
  if (metric === "value" && itemArr[3] === -1) {
    return interaction.reply({
      content:
        `⚠️ **${name}** does not have an assigned Rolimon **value**.\n` +
        `Please use **RAP** or **Best Price** instead.`,
      ephemeral: true
    });
  }

  // Block best price if Roblox has no lowest reseller price
  let current = null;
  if (metric === "best_price") {
    try {
      current = await fetchBestPrice(itemId);
    } catch (e) {
      return interaction.reply({
        content: `❌ Couldn't fetch Best Price for this item right now. Try again later.`,
        ephemeral: true
      });
    }
    if (current === null) {
      return interaction.reply({
        content:
          `⚠️ **${name}** does not have an available **Best Price** (no reseller listings / not resellable).\n` +
          `Please use **RAP** or **Rolimon Value** instead.`,
        ephemeral: true
      });
    }
  } else {
    current = getMetric(itemArr, metric);
  }

  const channelId = process.env.DEFAULT_ALERT_CHANNEL_ID || interaction.channelId;

  const info = db.prepare(`
    INSERT INTO watches (guild_id, channel_id, user_id, item_id, metric, direction, target, last_value, armed)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
  `).run(
    interaction.guildId,
    channelId,
    interaction.user.id,
    String(itemId),
    metric,
    direction,
    target,
    (typeof current === "number") ? current : null
  );

  const metricLabel = metric === "best_price" ? "best price" : metric;

  return interaction.reply({
    content:
      `✅ Watching **${name}**\n` +
      `• link: ${rolimonsLink(itemId)}\n` +
      `• metric: **${metricLabel}**\n` +
      `• alert on crossing: **${direction} ${target}**\n` +
      `• current: **${(typeof current === "number") ? current : "N/A"}**\n` +
      `• watch id: **#${info.lastInsertRowid}**`,
    ephemeral: false
  });
};
