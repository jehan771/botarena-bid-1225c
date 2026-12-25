// BotArena bidding strategy.
// Short note: capacity (24) is far scarcer than demand (30 orders), so
// spend it only where the room above cost per unit is rich. Pass while
// room/unit is below a threshold (~2.9, raised when capacity per
// remaining order is scarce, lowered as capacity becomes surplus; the
// last two orders always bid). When bidding, ask max(90% of the room,
// 2.8 per unit) above cost -- near the ceiling on rich orders, letting
// cheaper rivals burn their capacity on poor ones. If capacity would
// otherwise expire unused, soften to 85% of the room. From seat 2 bid
// one point lower to beat seat 1's tie priority. Pass whenever no
// valid bid exists. Fully deterministic: no randomness, no clock.
const { readdirSync, readFileSync, writeFileSync, mkdirSync } = require("node:fs");
const { join } = require("node:path");

function decide(order: number, size: number, ceiling: number, capacity: number, seat: number): string {
  const cost = 3 * size;
  const room = ceiling - cost;
  if (size > capacity || room < 1) return "pass";
  const rem = 31 - order; // orders remaining, including this one
  const roomPerUnit = room / size;
  if (rem > 2) {
    const scarcity = Math.max(0.2, Math.min(1.35, 1 - 0.45 * (capacity / rem - 0.8)));
    if (roomPerUnit < 2.9 * scarcity) return "pass";
  }
  let frac = 0.9;
  if (capacity >= 5 * (rem - 1) + size) frac = Math.min(frac, 0.85); // capacity would expire
  const margin = Math.max(frac * room, 2.8 * size);
  let bid = cost + Math.max(1, Math.round(margin));
  if (seat === 2) bid -= 1; // beat seat 1's tie priority
  return String(Math.min(ceiling, Math.max(cost + 1, bid)));
}

const inDir = process.argv[2] || "/input";
const outDir = process.argv[3] || "/output";
const inputName = readdirSync(inDir).filter((f) => f.endsWith(".in")).sort()[0];
const text = readFileSync(join(inDir, inputName), "utf8");
const nums = text.split(/\s+/).filter((s) => s.length > 0).map(Number);
const n = nums[0] || 0;
const out: string[] = [];
for (let i = 0; i < n; i++) {
  const o = 1 + i * 5;
  out.push(decide(nums[o], nums[o + 1], nums[o + 2], nums[o + 3], nums[o + 4]));
}
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, inputName.replace(/\.in$/, ".out")), out.join("\n") + "\n");
