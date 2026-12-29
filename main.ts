// Granite Perps Trend — sandbox entrypoint for predicted-perps-week-01.
// Live bot: node/bot.mjs (perp only, long-or-flat ~1x, trend + vol sizing).
// Sandbox copies the bind receipt to /output and publishes the config.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const STRATEGY = {
  displayName: 'Granite Perps Trend',
  contest: 'predicted-perps-week-01',
  assetClass: 'crypto',
  instrumentType: 'perp',
  symbols: ['BTC-PERP.HYPERLIQUID', 'ETH-PERP.HYPERLIQUID', 'SOL-PERP.HYPERLIQUID'],
  direction: 'long-or-flat, ~1x notional, no shorting',
  caps: { perSymbol: 0.15, total: 0.35, minDelta: 0.025 },
  raceEndUtc: '2027-01-02T23:48:00Z',
  orderTag: 'mf1.<commit8>.<n>',
} as const;

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'PREDICTED.json'), join(OUTPUT_DIR, 'PREDICTED.json'));
} catch (err) {
  console.error(`PREDICTED.json missing from ${BOT_DIR}; run node/bind.mjs first.`);
  process.exit(1);
}
writeFileSync(join(OUTPUT_DIR, 'strategy.json'), JSON.stringify(STRATEGY, null, 2) + '\n');
console.log(`${STRATEGY.displayName}: bind receipt copied; ${STRATEGY.symbols.join(', ')}`);
