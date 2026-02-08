require("dotenv").config();
const { Client, GatewayIntentBits } = require("discord.js");
const { startPoller } = require("./poller");

const handleWatch = require("./commands/watch");
const handleUnwatch = require("./commands/unwatch");
const handleList = require("./commands/list");
const handleHelp = require("./commands/help");
const handleModify = require("./commands/modify");

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once("ready", () => {
  console.log("Bot ready");
  startPoller(client, process.env.POLL_SECONDS);
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  try {
    if (interaction.commandName === "watch") return await handleWatch(interaction);
    if (interaction.commandName === "unwatch") return await handleUnwatch(interaction);
    if (interaction.commandName === "list") return await handleList(interaction);
    if (interaction.commandName === "modify") return await handleModify(interaction);
    if (interaction.commandName === "help") return await handleHelp(interaction);
  } catch (e) {
    console.error(e);
    if (!interaction.replied) await interaction.reply({ content: "❌ Error. Check logs.", ephemeral: true });
  }
});

client.login(process.env.BOT_TOKEN);
