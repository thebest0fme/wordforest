// 블록(복셀) 엔진: 모델 만들기 → 그림(스프라이트)으로 굽기
const PITCH = 0.5, CP = Math.cos(PITCH), SP = Math.sin(PITCH), VIEW = -Math.PI / 4;
const NORMAL = [[0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0]];
const SHADE = [1.06, .6, .96, .8, .86, .86];
const QUAD = [[[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
  [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]]];

class Vox {
  constructor() { this.m = new Map(); }
  has(x, y, z) { return this.m.has(x + ',' + y + ',' + z); }
  set(x, y, z, c) { this.m.set(x + ',' + y + ',' + z, [x, y, z, c]); }
  // r: 1 = 모서리를 둥글게, 2 = 꼭짓점만
  box(x0, y0, z0, x1, y1, z1, c, r) {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) {
      if (r) { const e = (x === x0 || x === x1) + (y === y0 || y === y1) + (z === z0 || z === z1); if (e >= (r === 1 ? 2 : 3)) continue; }
      const k = typeof c === 'function' ? c(x, y, z) : c; if (k) this.set(x, y, z, k);
    }
  }
  two(x0, y0, z0, x1, y1, z1, c, r) { this.box(x0, y0, z0, x1, y1, z1, c, r); this.box(-1 - x1, y0, z0, -1 - x0, y1, z1, c, r); }
  pair(x, y, z, c) { this.set(x, y, z, c); this.set(-1 - x, y, z, c); }
  ball(cx, cy, cz, r, c) {
    for (let x = Math.floor(cx - r); x <= cx + r; x++) for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let z = Math.floor(cz - r); z <= cz + r; z++)
      if ((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2 <= r * r) this.set(x, y, z, typeof c === 'function' ? c(x, y, z) : c);
  }
  rotated(r, w, d) {
    if (!r) return this;
    const v = new Vox();
    for (const [x, y, z, c] of this.m.values()) r === 1 ? v.set(z, y, w - 1 - x, c) : r === 2 ? v.set(w - 1 - x, y, d - 1 - z, c) : v.set(d - 1 - z, y, x, c);
    return v;
  }
  faces() {
    if (this.f) return this.f;
    const F = [];
    for (const [x, y, z, col] of this.m.values()) {
      const glow = col[0] === '*', v = parseInt(col.slice(glow ? 2 : 1), 16), h = (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % 7;
      for (let i = 0; i < 6; i++) {
        const n = NORMAL[i]; if (this.has(x + n[0], y + n[1], z + n[2])) continue;
        let l = 1;
        if (!glow) {
          let ao = 0;
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (a || b) { const p = n[0] ? [n[0], a, b] : n[1] ? [a, n[1], b] : [a, b, n[2]]; if (this.has(x + p[0], y + p[1], z + p[2])) ao++; }
          l = SHADE[i] * (1 - ao * .03) * (1 + (h - 3) * .007);
        }
        const q = s => Math.min(255, Math.round((v >> s & 255) * l));
        F.push([x, y, z, i, `rgb(${q(16)},${q(8)},${q(0)})`]);
      }
    }
    return this.f = F;
  }
}

function sprite(vox, yaw, u) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), list = [];
  const vis = NORMAL.map(n => (-n[0] * sy + n[2] * cy) * CP + n[1] * SP > 1e-3);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const f of vox.faces()) {
    if (!vis[f[3]]) continue;
    const x = f[0] + .5, y = f[1] + .5, z = f[2] + .5, zz = -x * sy + z * cy, X = x * cy + z * sy, Y = -y * CP + zz * SP;
    x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    list.push([zz * CP + y * SP, (f[0] * cy + f[2] * sy), -f[1] * CP + (-f[0] * sy + f[2] * cy) * SP, f[3], f[4]]);
  }
  list.sort((a, b) => a[0] - b[0]);
  const c = document.createElement('canvas'); if (!list.length) { c.width = c.height = 1; return { c, x: 0, y: 0 }; }
  x0 -= 1.2; y0 -= 1.2; c.width = Math.ceil((x1 - x0 + 1.4) * u); c.height = Math.ceil((y1 - y0 + 1.4) * u);
  const g = c.getContext('2d'); g.lineWidth = Math.max(.5, u * .1); g.lineJoin = 'round';
  const off = QUAD.map(q => q.map(([x, y, z]) => [x * cy + z * sy, -y * CP + (-x * sy + z * cy) * SP]));
  for (const [, X, Y, i, col] of list) {
    const q = off[i]; g.fillStyle = g.strokeStyle = col; g.beginPath();
    for (let k = 0; k < 4; k++) g[k ? 'lineTo' : 'moveTo']((X + q[k][0] - x0) * u, (Y + q[k][1] - y0) * u);
    g.closePath(); g.fill(); g.stroke();
  }
  return { c, x: x0 * u, y: y0 * u };
}

// ───────────── 캐릭터 ─────────────
const CHARS = {
  luna: { n: '루나', d: '달 토끼. 차분한 책벌레', tip: '이마의 달이 오늘 밤 달 모양과 같아요', base: '#ece8fb', light: '#ffffff', inner: '#f2b3c8', iris: '#8f7be8', cloth: '#7a6fd0', dark: '#5a50ad' },
  kome: { n: '코메', d: '혜성 여우. 호기심 많은 모험가', tip: '연속 학습일이 늘면 혜성 꼬리가 길어져요', base: '#ee9670', light: '#fff1e4', inner: '#7a3a2a', iris: '#3f8fdb', cloth: '#2f6fae', dark: '#225487' },
  ringo: { n: '링고', d: '토성 고양이. 시크하지만 다정함', tip: '3일 학습하면 만날 수 있어요', days: 3, base: '#98dcc6', light: '#e6f8f0', inner: '#f2b3c8', iris: '#1d9e85', cloth: '#cf5a80', dark: '#a33e62' },
  sol: { n: '솔', d: '항성 곰. 무대를 좋아하는 응원단장', tip: '7일 학습하면 만날 수 있어요', days: 7, base: '#f6c26c', light: '#fff0d2', inner: '#b9772a', iris: '#c4662a', cloth: '#4a90d0', dark: '#336fa6' },
};
const INK = '#2b2550', GOLD = '#ffc64f';
const moonPhase = (t = Date.now()) => (((t - 947182440000) / 86400000 / 29.530588853) % 1 + 1) % 1;

// o: { ch, wear:{outfit,hat,face,neck,back,hand}, closed, pose:'idle'|'walk1'|'walk2'|'cheer', tail:0~1 }
function buildChar(o) {
  const c = CHARS[o.ch], v = new Vox(), w = o.wear || {}, pose = o.pose || 'idle';
  const { box, two, pair, ball, set } = new Proxy(v, { get: (t, k) => t[k].bind(t) });

  // 등에 메는 것
  if (w.back === 'cape' || w.back === 'nova') {
    const nova = w.back === 'nova';
    for (let y = 2; y <= 13; y++) { const s = y > 10 ? 5 : y > 6 ? 6 : 7; for (let x = -s; x < s; x++) { const h = ((x + 20) * 31 + y * 17) % 23; set(x, y, -5 - (y < 6), h === 0 ? '#fff3c4' : h === 5 ? (nova ? '#ffd45e' : '#c9b8ff') : nova ? (y < 5 ? '#ffb13d' : y < 9 ? '#ec6a3c' : '#a8325a') : (y < 5 ? '#7a4fa8' : y < 9 ? '#51409a' : '#38327c')); } }
  }
  if (w.back === 'bag') { box(-5, 4, -7, 4, 12, -4, '#b8574f', 1); box(-3, 4, -8, 2, 8, -8, '#9a443f', 2); set(-1, 7, -9, GOLD); set(0, 7, -9, GOLD); }
  if (w.back === 'wings') for (let x = 1; x <= 12; x++) for (let y = 2; y <= 20; y++) {
    const up = (x - 7) ** 2 / 30 + (y - 14) ** 2 / 26 <= 1, lo = (x - 5) ** 2 / 16 + (y - 6) ** 2 / 14 <= 1; if (!up && !lo) continue;
    const e = up ? (x - 7) ** 2 / 30 + (y - 14) ** 2 / 26 > .62 : (x - 5) ** 2 / 16 + (y - 6) ** 2 / 14 > .6; pair(x, y, -5, e ? '#6a5bc4' : up ? '#9fd8f5' : '#f2b3d6');
  }

  // 꼬리
  if (o.ch === 'luna') ball(-.5, 6, -6, 2.6, c.light);
  if (o.ch === 'kome') {
    const L = .62 + .38 * (o.tail === undefined ? .3 : o.tail);
    for (let i = 0; i <= 60; i++) { const t = i / 60, r = 1.5 + 2.6 * Math.sin(Math.PI * Math.min(1, t * .95 + .05)); ball(1 + 18 * t * L, 5 + 18 * Math.pow(t, 1.4) * L, -7 - 3 * Math.sin(Math.PI * t), r, t < .28 ? c.base : t < .46 ? '#c3a5b8' : t < .66 ? '#86b8ee' : t < .84 ? '#b9dbfa' : '#f0f8ff'); }
    [[20, 29, -8], [15, 30, -9], [23, 24, -7], [21, 16, -8]].forEach(p => set(Math.round(p[0] * L), Math.round(p[1] * L), p[2], '#fff1b8'));
  }
  if (o.ch === 'ringo') for (let i = 0; i <= 50; i++) { const t = i / 50; ball(-1 - 11 * Math.sin(t * 1.7), 5 + 14 * t * t, -6 - 2 * Math.sin(3 * t), 1.3, (i >> 3) % 2 && t > .3 ? '#6cc2a8' : c.base); }
  if (o.ch === 'sol') ball(-.5, 6, -5.5, 2.1, c.base);

  // 옷
  const out = w.outfit || 'hoodie';
  const main = { space: '#eef1f8', school: '#343b6b', pajama: '#a9c8ef', nebula: '#5b3f94', hanbok: '#fbe3ea' }[out] || c.cloth;
  const dk = { space: '#b9c3da', school: '#272c55', pajama: '#7ea6da', nebula: '#d8629a', hanbok: '#e2577a' }[out] || c.dark;
  const shoe = { space: '#5b8fd8', school: '#3b2b45', hanbok: '#e2577a' }[out];
  const lz = pose === 'walk1' ? 2 : pose === 'walk2' ? -2 : 0;
  [[1, lz], [-5, -lz]].forEach(([x, dz]) => {
    box(x, 0, -2 + dz, x + 3, 3, 2 + dz, out === 'pajama' ? main : c.base, 2); box(x, 0, 3 + dz, x + 3, 1, 3 + dz, shoe || c.light);
    if (shoe) box(x, 0, -2 + dz, x + 3, 1, 2 + dz, shoe);
    if (out === 'school') box(x, 2, -2 + dz, x + 3, 2, 2 + dz, '#fbfbff');
  });
  box(-5, 4, -3, 4, 13, 3, main, 1);
  if (pose === 'cheer') { two(5, 10, -1, 9, 12, 2, main, 1); two(9, 10, -1, 11, 16, 2, main, 1); two(9, 17, -1, 11, 17, 2, dk); two(9, 18, -1, 11, 19, 2, c.base, 2); }
  else [[5, -lz], [-8, lz]].forEach(([x, dz]) => { const z = dz / 2 | 0; box(x, 6, -2 + z, x + 2, 12, 1 + z, main, 1); box(x, 5, -2 + z, x + 2, 5, 1 + z, dk); box(x, 3, -2 + z, x + 2, 4, 1 + z, c.base, 2); });

  if (out === 'hoodie') { box(-5, 4, -3, 4, 4, 3, dk, 1); box(-3, 5, 4, 2, 7, 4, dk); [10, 11, 12].forEach(y => pair(1, y, 4, '#ffffff')); box(-5, 11, -5, 4, 14, -4, dk, 1); set(-1, 9, 3, GOLD); set(0, 9, 3, GOLD); }
  if (out === 'school') {
    box(-6, 3, -4, 5, 6, 4, (x, y, z) => { const a = (x + z + 40) % 4 === 0, b = y === 4; return a && b ? '#f1c5d2' : a || b ? '#a9537a' : '#6d3a68'; }, 1);
    for (let y = 8; y <= 13; y++) { const s = Math.min(3, (y - 7) / 2 | 0); for (let x = -1 - s; x <= s; x++) set(x, y, 3, '#fbfbff'); }
    two(1, 11, 4, 2, 12, 4, '#e0506f'); box(-1, 11, 4, 0, 11, 4, '#b5345a'); pair(1, 10, 4, '#c23f62'); set(-4, 10, 3, GOLD);
  }
  if (out === 'space') {
    box(-5, 7, -3, 4, 7, 3, '#5b8fd8', 1); box(-3, 9, 4, 2, 11, 4, '#d3daea'); set(-2, 10, 4, '#ef6b7b'); set(-1, 10, 4, GOLD); set(1, 10, 4, '#5fd0a5');
    if (!w.back) box(-4, 5, -6, 3, 12, -4, '#cfd6e6', 1); box(-6, 13, -4, 5, 14, 4, '#d3daea', 1);
  }
  if (out === 'nebula') {
    for (let y = 2; y <= 7; y++) { const s = 5 + ((8 - y) / 3 | 0), t = y; box(-1 - s, y, -s + 1, s, y, s - 1, (x, yy, z) => { const h = ((x + 30) * 7 + (z + 30) * 13 + yy * 5) % 19; return h === 0 ? '#fff3c4' : h === 4 ? '#9fd8f5' : t < 4 ? '#e58ab4' : t < 6 ? '#a35bb0' : '#6f4aa6'; }, 1); }
    box(-5, 8, -3, 4, 8, 3, GOLD, 1); [[-3, 11], [2, 10], [0, 12]].forEach(p => set(p[0], p[1], 3, '#fff3c4'));
  }
  if (out === 'pajama') { [[-4, 6], [2, 11], [-2, 9], [3, 7], [-4, 12]].forEach(p => set(p[0], p[1], 3, '#fff6c9')); box(-1, 5, 4, 0, 12, 4, (x, y) => x === 0 && y % 3 === 0 ? '#ffffff' : null); two(1, 12, 4, 3, 13, 4, '#e6f0fc'); }
  if (out === 'hanbok') {
    for (let y = 1; y <= 9; y++) { const s = y > 7 ? 5 : y > 4 ? 6 : 7; box(-1 - s, y, -s + 2, s, y, s - 2, y === 1 ? '#f7c6d3' : '#e2577a', 1); }
    for (let i = 0; i < 4; i++) { set(i, 13 - i, 4, '#ffffff'); set(-1 - i, 13 - i, 4, '#ffffff'); } box(-1, 5, 6, 0, 9, 6, '#6a5bc4'); box(1, 9, 5, 3, 9, 5, '#6a5bc4');
  }

  // 머리
  box(-8, 14, -6, 7, 26, 6, c.base, 1);
  if (o.ch === 'kome') for (let x = -7; x <= 6; x++) for (let y = 15; y <= 18; y++) if (y < 16.5 + Math.abs(x + .5) * .35) set(x, y, 6, c.light);
  if (o.ch === 'ringo') { [-3, 0, 3].forEach(x => { for (let z = -3; z <= 2; z++) set(x - (x > 0), 26, z, '#6cc2a8'); }); two(7, 18, -3, 7, 18, 1, '#6cc2a8'); }
  if (o.ch === 'sol') box(-3, 15, 7, 2, 18, 7, c.light, 2); else box(-2, 15, 7, 1, 17, 7, c.light, 2);

  // 모자 (귀가 모자를 뚫고 나온다)
  if (w.hat === 'beret') { for (let x = -8; x <= 7; x++) for (let z = -6; z <= 7; z++) { const d = Math.hypot(x + .5, z); if (d < 8.2) set(x, 27, z, '#b03a52'); if (d < 7) set(x, 28, z, '#c74a62'); if (d < 4) set(x, 29, z, '#d65d73'); } set(-1, 30, 0, '#b03a52'); set(-1, 31, 0, '#b03a52'); }
  if (w.hat === 'straw') { for (let x = -13; x <= 12; x++) for (let z = -12; z <= 12; z++) { const d = Math.hypot(x + .5, z); if (d < 12.3) set(x, 27, z, (x + z) & 1 ? '#ecca82' : '#dfb96c'); if (d < 7.3) { set(x, 28, z, '#6a5bc4'); set(x, 29, z, (x + z) & 1 ? '#ecca82' : '#dfb96c'); set(x, 30, z, '#ecca82'); } } }
  if (w.hat === 'beanie') { box(-9, 24, -7, 8, 26, 7, (x, y, z) => (x + z) & 1 ? '#f0f3ff' : '#cfd8f3', 1); box(-8, 26, -6, 7, 28, 6, '#5b8fd8', 1); box(-6, 29, -4, 5, 29, 4, '#5b8fd8', 1); ball(-.5, 31, 0, 2.2, '#ffffff'); }

  // 귀와 장식
  if (o.ch === 'luna') {
    two(2, 27, -1, 5, 38, 1, c.base, 1); two(3, 28, 1, 4, 36, 1, c.inner); two(2, 26, -1, 5, 27, 1, c.base);
    const p = o.moon === undefined ? moonPhase() : o.moon, k = Math.cos(2 * Math.PI * p);
    [[21, 2], [22, 2.8], [23, 3], [24, 2.8], [25, 2]].forEach(([y, s]) => { for (let x = -3; x <= 2; x++) { const q = x + .5; if (Math.abs(q) > s) continue; set(x, y, 6, (p < .5 ? q > s * k : q < -s * k) ? GOLD : '#c9c0ea'); } });
  }
  if (o.ch === 'kome' || o.ch === 'ringo') {
    const t = o.ch === 'kome' ? c.inner : c.base;
    two(2, 26, -2, 7, 27, 1, c.base); two(3, 28, -2, 7, 29, 1, c.base); two(4, 30, -1, 7, 31, 1, c.base); two(5, 32, -1, 6, 33, 0, t); two(4, 27, 1, 6, 28, 1, c.inner); two(5, 29, 1, 6, 30, 1, c.inner);
  }
  if (o.ch === 'ringo' || w.hat === 'ring') for (let i = 0; i < 360; i += 2) { const a = i * Math.PI / 180, up = o.ch === 'ringo' && w.hat === 'ring' ? 4 : 0;[12, 13].forEach((r, k) => { const x = Math.round(r * Math.cos(a) - .5), z = Math.round(r * Math.sin(a) - .5); set(x, Math.round(27 + x * .22), z, k ? '#f3b765' : (i / 2) % 30 === 0 ? '#ffffff' : '#ffdb94'); if (up) set(x, Math.round(31 - x * .22), z, k ? '#8f7be8' : '#c9b8ff'); }); }
  if (o.ch === 'sol') {
    for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * Math.PI + Math.PI / 14; for (let r = 7; r <= (i % 2 ? 12.5 : 14.5); r += .4) { const s = r > 11.5 ? 0 : 1; for (let k = -s; k <= s; k++) { const x = Math.round(-.5 + r * Math.cos(a) - k * Math.sin(a)), y = Math.round(20.5 + r * Math.sin(a) + k * Math.cos(a)); if (y >= 11) for (let z = -4; z <= -2; z++) if (!v.has(x, y, z)) set(x, y, z, r > 11 ? '#ffd45e' : i % 2 ? '#f08a3c' : '#f7a53f'); } } }
    two(4, 25, -1, 8, 30, 1, c.base, 1); two(5, 26, 1, 7, 28, 1, c.inner);
  }
  if (w.hat === 'phones') { two(8, 17, -2, 9, 22, 2, '#f4f1ff', 2); two(10, 18, -1, 10, 21, 1, '#ff8fb0', 2); two(8, 23, -1, 8, 26, 0, '#5a50ad'); two(6, 27, -1, 8, 27, 0, '#5a50ad'); box(-7, 28, -1, 6, 28, 0, '#5a50ad'); }
  if (w.hat === 'ribbon') { const X = 6; for (let i = 1; i <= 4; i++) for (let y = -i; y <= i; y++) { if (Math.abs(y) > 3) continue; set(X + i, 25 + y, 7, '#f27aa2'); set(X - i, 25 + y, 7, '#f27aa2'); } box(X - 1, 24, 7, X + 1, 26, 8, '#cf4d7a', 2); }

  // 얼굴
  for (const x of [3, 4, 5]) for (const X of [x, -1 - x]) {
    if (o.closed) set(X, 19, 6, INK); else { set(X, 21, 6, INK); set(X, 20, 6, INK); set(X, 19, 6, INK); set(X, 18, 6, c.iris); }
  }
  if (!o.closed) { set(3, 21, 6, '#ffffff'); set(-6, 21, 6, '#ffffff'); set(5, 18, 6, '#ffffff'); set(-4, 18, 6, '#ffffff'); }
  two(5, 16, 6, 6, 16, 6, o.ch === 'kome' ? '#f7a99b' : o.ch === 'sol' ? '#f2946b' : '#f5a8bf');
  box(-1, 17, 7, 0, 17, 7, o.ch === 'luna' ? '#e889a6' : INK);
  pair(1, 16, 7, '#8a5a74'); box(-1, 15, 7, 0, 15, 7, '#8a5a74'); box(-1, 16, 7, 0, 16, 7, pose === 'cheer' ? '#d4566a' : c.light);

  const rim = (col, lens) => {
    for (const X of [0, 1]) for (let x = 2; x <= 6; x++) for (let y = 17; y <= 22; y++) { const e = (x === 2 || x === 6) + (y === 17 || y === 22), px = X ? -1 - x : x; if (e === 1) set(px, y, 7, col); else if (!e && lens) set(px, y, 7, lens); }
    for (let x = -2; x <= 1; x++) set(x, 20, 7, col); two(8, 20, -1, 8, 20, 6, col);
  };
  if (w.face === 'glasses') rim('#a03a63');
  if (w.face === 'shades') rim('#2b2550', '#453f78');
  if (w.face === 'star') { const s = [[4, 23], [3, 22], [4, 22], [5, 22], [1, 21], [2, 21], [6, 21], [7, 21], [2, 20], [6, 20], [2, 19], [6, 19], [2, 18], [6, 18], [1, 17], [3, 17], [5, 17], [7, 17]]; s.forEach(([x, y]) => pair(x, y, 7, GOLD)); set(-1, 20, 7, GOLD); set(0, 20, 7, GOLD); pair(1, 20, 7, GOLD); two(8, 20, -1, 8, 20, 6, GOLD); }

  if (w.neck === 'scarf') { box(-6, 13, -4, 5, 14, 4, (x, y, z) => ((x + z + 40) >> 1) % 3 ? '#e4687f' : '#fff0d8', 1); box(3, 5, 5, 5, 12, 5, (x, y) => y > 5 ? '#d3566e' : '#fff0d8'); }
  if (w.neck === 'pendant') { [[-4, 13], [-3, 12], [-2, 11], [3, 13], [2, 12], [1, 11]].forEach(p => set(p[0], p[1], 4, '#ffe9a8')); [[-1, 11], [0, 11], [-2, 10], [-1, 10], [0, 10], [1, 10], [-1, 9], [0, 9]].forEach(p => set(p[0], p[1], 5, GOLD)); }

  // 손에 드는 것
  const hx = pose === 'cheer' ? 10 : 6, hy = pose === 'cheer' ? 18 : 3;
  if (w.hand === 'mic') { box(hx, hy, 2, hx, hy + 4, 2, '#4a4668'); ball(hx, hy + 6, 2, 1.5, '#c8c6da'); }
  if (w.hand === 'book') { box(hx - 2, hy, 2, hx + 2, hy + 6, 4, (x, y, z) => z === 3 && x > hx - 2 ? '#fff6e2' : '#4f9c79'); set(hx, hy + 4, 5, GOLD); set(hx, hy + 3, 5, GOLD); set(hx - 1, hy + 3, 5, GOLD); set(hx + 1, hy + 3, 5, GOLD); }
  if (w.hand === 'wand') { box(hx, hy - 2, 2, hx, hy + 9, 2, '#e6dcff'); const y = hy + 12;[[0, 2], [0, 1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, -1], [0, -1], [1, -1], [-1, -2], [1, -2]].forEach(p => set(hx + p[0], y + p[1], 2, '*#ffd45e')); }
  return v;
}

const charCache = new Map();
function charModel(o) {
  const k = JSON.stringify(o); let v = charCache.get(k);
  if (!v) { v = buildChar(o); if (charCache.size > 60) charCache.delete(charCache.keys().next().value); charCache.set(k, v); }
  return v;
}
const spriteCache = new Map();
function charSprite(o, yaw, u) {
  const k = JSON.stringify(o) + yaw.toFixed(2) + '|' + u.toFixed(2); let s = spriteCache.get(k);
  if (!s) { s = sprite(charModel(o), yaw, u); if (spriteCache.size > 80) spriteCache.delete(spriteCache.keys().next().value); spriteCache.set(k, s); }
  return s;
}
