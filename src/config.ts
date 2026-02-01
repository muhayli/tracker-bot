import { readFileSync } from "fs";
import { join } from "path";

export interface Wallet {
  address: string;
  label: string;
}

export interface Config {
  wallets: Wallet[];
}

export function loadConfig(): Config {
  const configPath = join(process.cwd(), "wallets.json");
  const raw = readFileSync(configPath, "utf-8");
  return JSON.parse(raw) as Config;
}
