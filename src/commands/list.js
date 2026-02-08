const db = require("../db");
const { fetchItemDetails, getMetric, rolimonsLink } = require("../roli");
const { fetchAssetThumbs } = require("../robloxThumbs");
const { fetchBestPrice, mapLimit } = require("../bestPrice");
const { EmbedBuilder } = require("discord.js");

module.exports = async function list(interaction) {
  const rows = db.prepare(`
    SELECT id, item_id, metric, direction, target, last_value, armed
    FROM watches
    WHERE guild_id = ? AND user_id = ? AND is_active = 1
    ORDER BY id DESC
    LIMIT 25
  `).all(interaction.guildId, interaction.user.id);

  if (rows.length === 0) {
    return interaction.reply({ content: "You have no active watches. Use `/watch`.", ephemeral: true });
  }

  let items = null;
  try { items = await fetchItemDetails(); } catch { items = null; }

  let thumbs = new Map();
  try { thumbs = await fetchAssetThumbs(rows.map(r => String(r.item_id))); } catch { thumbs = new Map(); }

  // Pre-fetch best prices for items in this list (only for best_price watches), with small concurrency
  const bpRows = rows.filter(r => r.metric === "best_price");
  const bpIds = bpRows.map(r => String(r.item_id));
  const bpMap = new Map();
  if (bpIds.length) {
    const conc = Math.max(1, Number(process.env.BESTPRICE_CONCURRENCY) || 3);
    try {
      const bpVals = await mapLimit(bpIds, conc, async (id) => {
        try { return await fetchBestPrice(id); } catch { return null; }
      });
      for (let i = 0; i < bpIds.length; i++) bpMap.set(bpIds[i], bpVals[i]);
    } catch {}
  }

  const embeds = rows.map((r) => {
    const itemArr = items ? items[String(r.item_id)] : null;
    const name = itemArr ? itemArr[0] : `Item ${r.item_id}`;
    const link = rolimonsLink(r.item_id);
    const status = r.armed ? "armed" : "waiting";
    const thumbUrl = thumbs.get(String(r.item_id));

    let cur = null;
    if (r.metric === "best_price") cur = bpMap.get(String(r.item_id)) ?? null;
    else cur = itemArr ? getMetric(itemArr, r.metric) : r.last_value;

    let metricLabel = r.metric === "best_price" ? "best price" : r.metric;

    let currentText = (typeof cur === "number") ? String(cur) : "N/A";
    if (r.metric === "value" && itemArr && itemArr[3] === -1) currentText = "No Rolimon value (use RAP/best price)";
    if (r.metric === "best_price" && cur === null) currentText = "No best price (no listings)";

    const e = new EmbedBuilder()
      .setTitle(`#${r.id} • ${name}`)
      .setURL(link)
      .addFields(
        { name: "Current", value: `**${currentText}** (${metricLabel})`, inline: true },
        { name: "Alert", value: `**${r.direction} ${r.target}**`, inline: true },
        { name: "Status", value: status, inline: true }
      );

    if (thumbUrl) e.setThumbnail(thumbUrl);
    return e;
  });

  await interaction.reply({ content: `📌 Your watches (${rows.length}):`, ephemeral: true });
  for (let i = 0; i < embeds.length; i += 10) {
    await interaction.followUp({ embeds: embeds.slice(i, i + 10), ephemeral: true });
  }
};
