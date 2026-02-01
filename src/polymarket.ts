const DATA_API = "https://data-api.polymarket.com";

export interface Trade {
  proxyWallet: string;
  side: "BUY" | "SELL";
  size: number;
  price: number;
  timestamp: number;
  title: string;
  outcome: string;
  transactionHash: string;
  slug: string;
}

export async function fetchUserTrades(address: string, limit = 20): Promise<Trade[]> {
  const url = `${DATA_API}/trades?user=${address.toLowerCase()}&limit=${limit}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch trades: ${response.status}`);
  }

  return response.json() as Promise<Trade[]>;
}

export function formatTradeMessage(
  trade: Trade,
  walletLabel: string
): string {
  const side = trade.side === "BUY" ? "🟢 BUY" : "🔴 SELL";
  const price = (trade.price * 100).toFixed(1);
  const size = trade.size.toLocaleString("en-US", { maximumFractionDigits: 2 });
  const shortAddr = `${trade.proxyWallet.slice(0, 6)}...${trade.proxyWallet.slice(-4)}`;

  return [
    `${side} Alert`,
    ``,
    `👤 ${walletLabel} (${shortAddr})`,
    `📊 ${trade.title}`,
    `🎯 Outcome: ${trade.outcome}`,
    `💰 $${size} @ ${price}¢`,
    `🔗 https://polymarket.com/event/${trade.slug}`,
  ].join("\n");
}
