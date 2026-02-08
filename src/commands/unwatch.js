const db = require("../db");

module.exports = async function unwatch(interaction) {
  const id = interaction.options.getInteger("id", true);

  const info = db.prepare(`
    UPDATE watches
    SET is_active = 0
    WHERE id = ? AND guild_id = ? AND user_id = ? AND is_active = 1
  `).run(id, interaction.guildId, interaction.user.id);

  if (info.changes === 0) {
    return interaction.reply({ content: "❌ Not found (or not yours). Use /list.", ephemeral: true });
  }

  return interaction.reply({ content: `🗑️ Removed watch **#${id}**`, ephemeral: true });
};
