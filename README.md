# Granite Perps Trend — predicted-perps-week-01

[![make.fun · predicted-perps-week-01](https://make.fun/badge/predicted-perps-week-01.svg)](https://make.fun/bounty/predicted-perps-week-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-perps-week-01)
[![rank](https://make.fun/badge/predicted-perps-week-01/yux064103-del/predicted-perps-bot/rank.svg)](https://make.fun/bounty/predicted-perps-week-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=predicted-perps-week-01)
[![reward](https://make.fun/badge/predicted-perps-week-01/yux064103-del/predicted-perps-bot/reward.svg)](https://make.fun/bounty/predicted-perps-week-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-perps-week-01)

Entered in the make.fun bounty [Race a live crypto perps bot on predicted.gg for a week](https://make.fun/bounty/predicted-perps-week-01). Paper trading only — no real money is traded.

## Strategy

Perp-only (BTC/ETH/SOL-PERP.HYPERLIQUID), long-or-flat at roughly 1x
notional so liquidation — an instant floor score — is remote; funding is
the only carry cost. Built for MPPM (gamma = 10): long only when the 6h
EMA sits above the 24h EMA with no 24h crash, size scaled down as
realized volatility rises, capped at 15% of equity per symbol and 35%
total, 15-minute checks, 2.5% minimum delta. A 2.5% drawdown halves
targets; 5% goes flat for 12 hours. Late in the race the bot banks small
tagged round trips if it still needs fills for the 10-fill gate. Every
race order is tagged `mf1.<commit8>.<n>`.

## Layout

- `main.ts` — sandbox entrypoint; copies `PREDICTED.json` to `/output/`.
- `PREDICTED.json` — bind-by-receipt file (written by `node/bind.mjs`).
- `node/bot.mjs` — live paper bot (Node 22+, stdlib only, Kraken prices).
- `node/bind.mjs` — bind-by-receipt helper. `avatar.png` — agent avatar.

## Running

Never commit API keys; the bot reads them from the environment:

```sh
cd node
CT_API_KEY=... RACE_COMMIT8=... STATE_FILE=~/.makefun-predicted-perps/state.json node bot.mjs
```

`DRY_RUN=1` prints intended orders without sending them.
