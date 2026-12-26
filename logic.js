// A ball, a bucket, and whatever is lying around the house.
export const W = 1000, H = 600, R = 14, G = 900, STEP = 1 / 240, LIMIT = 11;
export const KIT = { plank: { name: 'Plank', len: 150 }, rope: { name: 'Clothes line', len: 130 }, fan: { name: 'Table fan', reach: 330 }, goat: { name: 'Goat' } }, rad = Math.PI / 180;
export const ends = (i) => { const l = KIT[i.kind].len / 2, c = Math.cos(i.a * rad) * l, s = Math.sin(i.a * rad) * l; return [i.x - c, i.y - s, i.x + c, i.y + s]; };
export const newRun = (level, items) => ({ x: level.ball[0], y: level.ball[1], vx: level.push ?? 0, vy: 0, t: 0, end: null, spin: 0, kick: 0, in: 0, events: [], items: items.map((i) => ({ ...i, hit: 0 })), walls: [...level.walls.map((w) => ({ s: w, bounce: 0.3 })), ...items.filter((i) => i.kind === 'plank').map((i) => ({ s: ends(i), bounce: 0.2 })), ...items.flatMap((i, k) => (i.kind === 'rope' ? [{ s: ends(i), rope: k }] : []))], goal: level.goal });
export function step(b, dt = STEP) {
  b.events = []; if (b.end) return b; b.t += dt; b.kick = Math.max(0, b.kick - dt); let ax = 0, ay = G;
  for (const f of b.items) if (f.kind === 'fan') { const c = Math.cos(f.a * rad), s = Math.sin(f.a * rad), dx = b.x - f.x, dy = b.y - f.y, along = dx * c + dy * s, side = Math.abs(-dx * s + dy * c); if (along > 0 && along < KIT.fan.reach && side < 42 + along * 0.22) { const k = 1900 * (1 - along / (KIT.fan.reach * 1.25)); ax += c * k; ay += s * k; f.hit = 0.1; } }
  b.vx += ax * dt; b.vy += ay * dt; b.vx *= 1 - 0.12 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.spin += (b.vx * dt) / R;
  for (const g of b.items) { g.hit = Math.max(0, g.hit - dt); if (g.kind === 'goat' && !b.kick && Math.abs(b.x - g.x) < 44 + R && Math.abs(b.y - g.y) < 28 + R) { const d = Math.cos(g.a * rad) < 0 ? -1 : 1; b.vx = d * 430; b.vy = -500; b.kick = 0.5; g.hit = 0.4; b.events.push('goat'); } }
  for (const w of b.walls) { const [x1, y1, x2, y2] = w.s, dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy))), px = x1 + dx * t, py = y1 + dy * t, d = Math.hypot(b.x - px, b.y - py); if (d >= R + 3 || d < 1e-9) continue; const nx = (b.x - px) / d, ny = (b.y - py) / d, v = b.vx * nx + b.vy * ny; b.x = px + nx * (R + 3); b.y = py + ny * (R + 3); if (v >= 0) continue; const out = w.rope !== undefined ? Math.min(640, Math.max(330, -v * 1.02)) : -v * w.bounce > 24 ? -v * w.bounce : 0; b.vx += nx * (out - v); b.vy += ny * (out - v); if (w.rope !== undefined) { b.items[w.rope].hit = 0.3; b.events.push('rope'); } else if (-v > 90) b.events.push('knock'); else { b.vx *= 1 - 0.5 * dt; } }
  const [gx, gy, gw, gh] = b.goal; b.in = b.x > gx && b.x < gx + gw && b.y > gy && b.y < gy + gh ? b.in + dt : 0; if (b.in > 0.12) { b.end = 'won'; b.events.push('won'); } else if (b.y > H + 50 || b.x < -50 || b.x > W + 50) b.end = 'gone'; else if (b.t > LIMIT) b.end = 'stuck'; return b;
}
export const simulate = (level, items) => { const b = newRun(level, items); while (!b.end) step(b); return b; };
// The bucket is part of the walls: two sides and a bottom around the goal.
const bucket = (x, y) => ({ goal: [x - 34, y - 48, 68, 46], walls: [[x - 42, y - 62, x - 32, y], [x - 32, y, x + 32, y], [x + 32, y, x + 42, y - 62]] }), floor = [0, 590, 1000, 590];
const make = (name, say, ball, b, walls, items, extra = {}) => ({ name, say, ball, goal: b.goal, bucket: true, walls: [...b.walls, ...walls], items, ...extra });
export const LEVELS = [
  make('Tap is broken', 'The bucket is over there. The water is over here. Use the plank.', [250, 90], bucket(480, 588), [floor], ['plank']),
  make('Chai glass', 'Papa will not get up. Send the ball to his bucket from the shelf.', [130, 150], bucket(610, 588), [floor, [60, 180, 250, 250]], ['plank', 'plank']),
  make('Clothes line', 'It bounces. Do not ask why.', [180, 80], bucket(620, 420), [floor, [560, 422, 690, 422]], ['rope']),
  make('Summer afternoon', 'The fan has only one speed: storm.', [140, 200], bucket(860, 330), [floor, [60, 260, 420, 260], [800, 332, 930, 332]], ['fan', 'plank'], { push: 60 }),
  make('Ask the goat', 'The goat helps everyone. Roughly.', [200, 60], bucket(800, 400), [floor, [740, 402, 870, 402], [520, 590, 520, 440]], ['goat']),
  make('Over the wall', 'The neighbour has our bucket. And our wall.', [160, 80], bucket(840, 588), [floor, [500, 590, 500, 250]], ['rope', 'goat']),
  make('Upstairs', 'The lift is out of order, naturally.', [820, 480], bucket(330, 330), [floor, [700, 520, 940, 520], [270, 332, 400, 332]], ['fan', 'goat'], { push: -40 }),
  make('Full jugaad', 'Everything you own, for one ball.', [90, 60], bucket(900, 210), [floor, [840, 212, 965, 212], [430, 590, 430, 330], [700, 0, 700, 130]], ['goat', 'rope', 'fan', 'plank']),
];
// One way that works for each puzzle. There are others.
export const ANSWERS = [
  [['plank', 258, 235, 45]],
  [['plank', 552, 222, -45], ['plank', 362, 379, 15]],
  [['rope', 213, 325, 30]],
  [['fan', 194, 337, 300], ['plank', 700, 249, 0]],
  [['goat', 249, 124, 0]],
  [['rope', 205, 288, 0], ['goat', 197, 111, 0]],
  [['fan', 762, 520, 255], ['goat', 171, 450, 180]],
  [['goat', 386, 93, 0], ['rope', 68, 419, 75], ['fan', 53, 160, 285], ['plank', 766, 267, 45]],
].map((l) => l.map(([kind, x, y, a]) => ({ kind, x, y, a })));
export const area = (l, i) => i.x > 40 && i.x < W - 40 && i.y > 40 && i.y < H - 30 && Math.hypot(i.x - l.ball[0], i.y - l.ball[1]) > 45 && !(i.x > l.goal[0] - 50 && i.x < l.goal[0] + l.goal[2] + 50 && i.y > l.goal[1] - 60 && i.y < l.goal[1] + l.goal[3] + 30);
