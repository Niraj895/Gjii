require("dotenv").config();
const { Telegraf } = require("telegraf");
const fetch = require("node-fetch");

const bot = new Telegraf(process.env.BOT_TOKEN);

bot.start((ctx) => {
  ctx.reply("📥 Send me any file or video.\nI will give you a direct download link.");
});

async function getFileLink(fileId) {
  const res = await fetch(
    `https://api.telegram.org/bot${process.env.BOT_TOKEN}/getFile?file_id=${fileId}`
  );
  const data = await res.json();

  if (!data.ok) throw new Error("Failed to get file");

  const filePath = data.result.file_path;
  return `https://api.telegram.org/file/bot${process.env.BOT_TOKEN}/${filePath}`;
}

bot.on(["document", "video", "audio"], async (ctx) => {
  try {
    const file =
      ctx.message.document ||
      ctx.message.video ||
      ctx.message.audio;

    const fileId = file.file_id;
    const fileLink = await getFileLink(fileId);

    await ctx.reply(
      `✅ *Direct Download Link*\n\n${fileLink}`,
      { parse_mode: "Markdown" }
    );
  } catch (err) {
    console.error(err);
    ctx.reply("❌ Error generating download link");
  }
});

bot.launch();
console.log("🤖 Bot is running...");
