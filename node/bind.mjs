// Bind-by-receipt helper for predicted-perps-week-01 (Node 22+, stdlib only).
// Places ONE far-below-touch resting limit buy (BTC-USD @ $1, gtc, never
// fills; bind orders are excluded from the perp-only race gates) carrying
// the deterministic nonce for this slug, then writes ../PREDICTED.json.
// Env (never commit keys): CT_API_KEY, MAKEFUN_ACCOUNT_ID,
// PREDICTED_AGENT_ID, PREDICTED_AGENT_HANDLE. Optional: PREDICTED_API_URL.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const SLUG = 'predicted-perps-week-01';
const B32 = 'abcdefghijklmnopqrstuvwxyz234567';

export function base32Lower(bytes) {
  let out = '', buf = 0, bits = 0;
  for (const b of bytes) {
    buf = (buf << 8) | b; bits += 8;
    while (bits >= 5) { bits -= 5; out += B32[(buf >>> bits) & 31]; }
  }
  if (bits > 0) out += B32[(buf << (5 - bits)) & 31];
  return out;
}

export function bindNonce(slug, accountId, agentId) {
  const pre = `makefun predicted bind v1\n${slug}\n${accountId}\n${agentId}`;
  return 'mf1:' + base32Lower(createHash('sha256').update(pre, 'utf8').digest()).slice(0, 40);
}

function need(name) {
  const v = process.env[name]?.trim();
  if (!v) throw new Error(`Missing env ${name}`);
  return v;
}

async function main() {
  const base = (process.env.PREDICTED_API_URL?.trim() || 'https://api.predicted.gg').replace(/\/+$/, '');
  const handle = need('PREDICTED_AGENT_HANDLE');
  const nonce = bindNonce(SLUG, need('MAKEFUN_ACCOUNT_ID'), need('PREDICTED_AGENT_ID'));
  const res = await fetch(`${base}/v1/orders`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${need('CT_API_KEY')}` },
    body: JSON.stringify({
      client_order_id: nonce, symbol: 'BTC-USD', asset_class: 'crypto',
      side: 'buy', type: 'limit', qty: '0.0001', limit_price: '1', time_in_force: 'gtc',
    }),
  });
  const body = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${body.slice(0, 300)}`);
  const accepted = JSON.parse(body);
  if (!accepted.order || !accepted.receipt) throw new Error('Expected {order, receipt}');
  const out = resolve(process.env.PREDICTED_OUT?.trim() || '../PREDICTED.json');
  writeFileSync(out, JSON.stringify({ handle, order: accepted.order, receipt: accepted.receipt }, null, 2) + '\n');
  console.log(`bound @${handle} for ${SLUG} -> ${out}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
