require("dotenv").config();
const { REST, Routes } = require("discord.js");

const metricChoices = [
  { name: "rap", value: "rap" },
  { name: "value", value: "value" },
  { name: "best price", value: "best_price" }
];

const dirChoices = [
  { name: "above", value: "above" },
  { name: "below", value: "below" }
];

const commands = [
  {
    name: "watch",
    description: "Watch a Rolimon item and alert when it crosses your target (auto re-arms)",
    options: [
      { name: "item", description: "Rolimon link or item id", type: 3, required: true },
      { name: "metric", description: "Metric to watch", type: 3, required: true, choices: metricChoices },
      { name: "target", description: "Target number", type: 4, required: true },
      { name: "direction", description: "Crossing direction", type: 3, required: false, choices: dirChoices }
    ]
  },
  {
    name: "modify",
    description: "Modify an existing watch (re-arms it)",
    options: [
      { name: "id", description: "Watch ID from /list", type: 4, required: true },
      { name: "metric", description: "New metric", type: 3, required: false, choices: metricChoices },
      { name: "target", description: "New target number", type: 4, required: false },
      { name: "direction", description: "New direction", type: 3, required: false, choices: dirChoices }
    ]
  },
  { name: "list", description: "List your watches (link + image + current price + alert)" },
  {
    name: "unwatch",
    description: "Remove a watch",
    options: [{ name: "id", description: "Watch ID from /list", type: 4, required: true }]
  },
  { name: "help", description: "Show help" }
];

async function main() {
  const rest = new REST({ version: "10" }).setToken(process.env.BOT_TOKEN);
  await rest.put(
    Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
    { body: commands }
  );
  console.log("✅ Slash commands registered (guild).");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
