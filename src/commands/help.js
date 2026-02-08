module.exports = async function help(interaction) {
  return interaction.reply({
    content:
`**Rolimon Alert Bot**
- Crossing-only alerts
- Multiple alerts (auto re-arm)
- Metrics: **rap**, **value**, **best price**
  - value is blocked if Rolimon returns -1 (no assigned value)
  - best price is blocked if Roblox resale lowest price is unavailable

Commands:
/watch item:<link|id> metric:<rap|value|best price> target:<number> direction:<above|below>
/list
/modify id:<watchId> [metric] [target] [direction]
/unwatch id:<watchId>`,
    ephemeral: true
  });
};
