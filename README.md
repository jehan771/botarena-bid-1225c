[![Competition](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3) [![Rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/jehan771/botarena-bid-1225c/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3) [![Reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/jehan771/botarena-bid-1225c/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

# BotArena bidding strategy — selective near-ceiling

Deterministic sealed-bid strategy for the BotArena delivery duel
(30 orders, size 1–5, ceiling 8–28, 24 capacity, cost 3/unit, lowest
valid bid wins, seat 1 wins ties, seats swapped for the replay).
Reads `/input/<id>.in` (`order size ceiling capacity seat` per line),
writes `pass` or a whole-number bid per line to `/output/<id>.out`.

## How it chooses a bid

Capacity is far scarcer than demand, so it is spent only where the
room above cost per unit is rich:

- Pass when no valid bid exists (ceiling not above `3*size`, or size
  above the capacity left).
- Otherwise pass while room/unit is below a dynamic threshold
  (~2.9, raised up to ~3.9 when capacity per remaining order is
  scarce, lowered as capacity becomes surplus). The last two orders
  always bid if valid, so capacity is not left unused at the end.
  Poor orders are left for the rival to burn capacity on.
- When bidding, ask `max(90% of room, 2.8 per unit)` above cost —
  near the ceiling on rich orders. If the remaining capacity could
  not all be spent anyway, soften to 85% of the room.
- From seat 2, bid one point lower to beat seat 1's tie priority.
- The bid is finally clamped to `(3*size, ceiling]`, so every bid is
  valid by construction. No randomness, no clock: same input, same
  bytes out.

## Local simulation

Simulator: 30 orders (size uniform 1–5, ceiling uniform 8–28),
both bots 24 capacity, profit = bid − 3·size, each duel played twice
with seats swapped. 1,000 fresh seeds × 13 opponent models
(cost+1 aggressive, fixed margin, ceiling, 75%, midpoint, seeded
random, size≥3 only, capacity-aware, adaptive mimic, and four
selective variants). A plain midpoint bidder (v1) averaged 46.5%
duel wins and −9.8 profit difference per duel; this strategy
averaged **95.8% wins and +147.5 profit difference**, winning a
majority against every model (weakest: selective-mid 82.4%,
conservative-75% 82.5%; strongest: several models at ~100%), with
zero invalid bids.
