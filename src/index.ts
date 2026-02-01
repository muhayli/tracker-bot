import "dotenv/config";
import { loadConfig, Wallet } from "./config.js";
import { fetchUserTrades, formatTradeMessage, Trade } from "./polymarket.js";
import { TelegramBot } from "./telegram.js";

const POLL_INTERVAL = 10_000; // 10 seconds

const lastSeenTx = new Map<string, Set<string>>();

function getEnvOrThrow(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

async function checkWallet(wallet: Wallet, bot: TelegramBot): Promise<void> {
  try {
    const trades = await fetchUserTrades(wallet.address);

    if (!lastSeenTx.has(wallet.address)) {
      const seen = new Set(trades.map((t) => t.transactionHash));
      lastSeenTx.set(wallet.address, seen);
      console.log(`[${wallet.label}] Initialized with ${seen.size} recent trades`);
      return;
    }

    const seen = lastSeenTx.get(wallet.address)!;
    const newTrades = trades.filter((t) => !seen.has(t.transactionHash));

    for (const trade of newTrades.reverse()) {
      seen.add(trade.transactionHash);

      const message = formatTradeMessage(trade, wallet.label);
      console.log(`[${wallet.label}] ${trade.side} $${trade.size} @ ${trade.price}`);
      await bot.sendMessage(message);
    }
  } catch (error) {
    console.error(`[${wallet.label}] Error:`, error);
  }
}

async function pollAll(wallets: Wallet[], bot: TelegramBot): Promise<void> {
  await Promise.all(wallets.map((w) => checkWallet(w, bot)));
}

async function main() {
  const botToken = getEnvOrThrow("TELEGRAM_BOT_TOKEN");
  const chatId = getEnvOrThrow("TELEGRAM_CHAT_ID");

  const config = loadConfig();
  const bot = new TelegramBot(botToken, chatId);

  console.log("Polymarket Wallet Tracker");
  console.log(`Tracking ${config.wallets.length} wallet(s):`);
  for (const wallet of config.wallets) {
    console.log(`  - ${wallet.label}: ${wallet.address}`);
  }
  console.log(`\nPolling every ${POLL_INTERVAL / 1000}s\n`);

  // Initial check
  await pollAll(config.wallets, bot);

  // Poll loop
  setInterval(() => pollAll(config.wallets, bot), POLL_INTERVAL);
}

main().catch(console.error);
