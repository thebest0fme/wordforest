// 방 그리기, 캐릭터 돌아다니기, 가구 배치
const Room = (() => {
  const N = 8, SIZE = N * T, WALL = 48, K = Math.SQRT1_2;
  let cv, g, W = 0, H = 0, D = 1, u = 4, ox = 0, oy = 0, base = null, items = [], raf = 0, last = 0;
  let edit = false, sel = null, drag = null, me = { x: 4, z: 5, path: [], f: Math.PI / 4, wait: 2, cheer: 0 }, onTap = () => {}, onSelect = () => {};
  const pad = { top: 70, bottom: 120 }, photos = {}, sprites = new Map();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const P = (x, y, z) => [ox + K * (x - z) * u, oy + (K * (x + z) * SP - y * CP) * u];
  const poly = (c, col, ...pts) => { c.fillStyle = c.strokeStyle = col; c.lineWidth = .6; c.beginPath(); pts.forEach((p, i) => { const q = P(...p); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); c.closePath(); c.fill(); c.stroke(); };
  const shade = (hex, k) => { const v = parseInt(hex.slice(1), 16), q = s => Math.min(255, Math.round((v >> s & 255) * k)); return `rgb(${q(16)},${q(8)},${q(0)})`; };
  const foot = i => { const f = FURN[i.f]; return i.r % 2 ? [f.d, f.w] : [f.w, f.d]; };
  const spr = i => { const r = FURN[i.f].k === 'wall' ? (i.wall === 'l' ? 1 : 0) : i.r, k = i.f + r + '|' + u.toFixed(2); let s = sprites.get(k); if (!s) sprites.set(k, s = sprite(furnModel(i.f, r), VIEW, u)); return s; };
  const origin = i => FURN[i.f].k === 'wall' ? (i.wall === 'b' ? [i.t, i.y, 0] : [0, i.y, i.t]) : [i.x * T, FURN[i.f].k === 'rug' ? 0 : 0, i.z * T];
  const put = (c, i) => { const s = spr(i), p = P(...origin(i)); c.drawImage(s.c, p[0] + s.x, p[1] + s.y); if (FURN[i.f].photo) photo(c, i); };

  function photo(c, i) {
    const id = i.photo || S.photos[S.photos.length - 1]; if (!id) return;
    let im = photos[id]; if (!im) { im = photos[id] = new Image(); im.onload = () => { base = null; }; im.src = photoURL(id); }
    if (!im.complete || !im.naturalWidth) return;
    const f = FURN[i.f], b = i.wall === 'b', w = f.w - 4, h = f.h - 4, at = (a, y) => b ? P(i.t + a, i.y + y, 1) : P(1, i.y + y, i.t + f.w - a);
    const o = at(2, 2 + h), x = at(2 + w, 2 + h), y = at(2, 2), r = w / h, iw = im.naturalWidth, ih = im.naturalHeight, sw = Math.min(iw, ih * r), sh = sw / r;
    c.save(); c.transform((x[0] - o[0]) / 1000, (x[1] - o[1]) / 1000, (y[0] - o[0]) / 1000, (y[1] - o[1]) / 1000, o[0], o[1]); c.drawImage(im, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, 1000, 1000); c.restore();
  }

  function paintBase() {
    base = document.createElement('canvas'); base.width = W; base.height = H; const c = base.getContext('2d'), R = ROOMS[S.room];
    c.fillStyle = '#1b1a3d'; c.fillRect(0, 0, W, H);
    for (let i = 1; i < 110; i++) { const s = (i % 9 === 0 ? 5 : i % 3 === 0 ? 3 : 2) * D; c.fillStyle = i % 5 === 0 ? '#ffdf9a' : i % 4 === 0 ? '#a9d4f7' : '#8c86c4'; c.fillRect((i * .6180339 % 1) * W, (i * .7548776 % 1) * H, s, s); }
    const rnd = (a, b) => ((a * 7919 + b * 104729) >>> 0) % 5;
    for (let a = 0; a < SIZE; a += 6) for (let y = 0; y < WALL; y += 6) for (const side of [0, 1]) {
      const low = y < 6, col = shade(low ? R.base : R.wall[((a / 6 | 0) + (y / 6 | 0)) % 2], (side ? .9 : 1) * (1 + (rnd(a, y + side) - 2) * .008)), y1 = Math.min(WALL, y + 6);
      side ? poly(c, col, [0, y, a], [0, y, a + 6], [0, y1, a + 6], [0, y1, a]) : poly(c, col, [a, y, 0], [a + 6, y, 0], [a + 6, y1, 0], [a, y1, 0]);
      if (R.stars && !low && (a * 7 + y * 13 + side * 5) % 11 === 0) { const s = 1.2; side ? poly(c, '#ffe9a8', [0, y + 3, a + 3], [0, y + 3, a + 3 + s], [0, y + 3 + s, a + 3 + s], [0, y + 3 + s, a + 3]) : poly(c, '#ffe9a8', [a + 3, y + 3, 0], [a + 3 + s, y + 3, 0], [a + 3 + s, y + 3 + s, 0], [a + 3, y + 3 + s, 0]); }
    }
    poly(c, shade(R.base, 1.12), [0, WALL, 0], [SIZE, WALL, 0], [SIZE, WALL, -3], [-3, WALL, -3], [-3, WALL, SIZE], [0, WALL, SIZE]);
    const st = R.plank ? 6 : T;
    for (let z = 0; z < SIZE; z += st) for (let x = 0; x < SIZE; x += T) {
      const col = R.plank ? R.floor[((((x + (z / st % 2) * T) / 24 | 0) * 5 + z / st * 3) % 7) % 3] : R.floor[(x / T + z / T) % 2];
      poly(c, shade(col, 1 + (rnd(x, z) - 2) * .008), [x, 0, z], [x + T, 0, z], [x + T, 0, z + st], [x, 0, z + st]);
    }
    for (let a = 0; a < SIZE; a += 6) for (let k = 0; k < 2; k++) { const q = k ? '#463860' : shade(R.floor[0], .62), y = -k * 3; poly(c, q, [a, y, SIZE], [a + 6, y, SIZE], [a + 6, y - 3, SIZE], [a, y - 3, SIZE]); poly(c, shade(k ? '#51416c' : R.floor[0], k ? 1 : .72), [SIZE, y, a], [SIZE, y, a + 6], [SIZE, y - 3, a + 6], [SIZE, y - 3, a]); }
    items.filter(i => FURN[i.f].k === 'rug' && i !== sel).forEach(i => put(c, i)); items.filter(i => FURN[i.f].k === 'wall' && i !== sel).forEach(i => put(c, i));
  }

  // 뒤에서 앞 순서로 정렬
  function order() {
    const L = items.filter(i => FURN[i.f].k === 'floor').map(i => { const [w, d] = foot(i); return { i, x0: i.x, z0: i.z, x1: i.x + w, z1: i.z + d }; });
    if (!edit) L.push({ me: 1, x0: me.x + .22, z0: me.z + .22, x1: me.x + .78, z1: me.z + .78 });
    const e = 1e-6, before = (a, b) => (a.x1 <= b.x0 + e || a.z1 <= b.z0 + e) && !(b.x1 <= a.x0 + e || b.z1 <= a.z0 + e), out = [], left = L.slice();
    while (left.length) { let k = left.findIndex(a => !left.some(b => b !== a && before(b, a))); if (k < 0) k = left.reduce((m, a, i) => a.x0 + a.z0 + a.x1 + a.z1 < left[m].x0 + left[m].z0 + left[m].x1 + left[m].z1 ? i : m, 0); out.push(left.splice(k, 1)[0]); }
    return out;
  }
  const blocked = (x, z) => x < 0 || z < 0 || x >= N || z >= N || items.some(i => { if (FURN[i.f].k !== 'floor') return false; const [w, d] = foot(i); return x >= i.x && x < i.x + w && z >= i.z && z < i.z + d; });
  function route(tx, tz) {
    const s = [Math.round(me.x), Math.round(me.z)], seen = { [s]: null }, q = [s];
    while (q.length) { const c = q.shift(); if (c[0] === tx && c[1] === tz) { const p = []; for (let k = c; k && String(k) !== String(s); k = seen[k]) p.unshift(k); return p; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [c[0] + a, c[1] + b]; if (!(n in seen) && !blocked(...n)) { seen[n] = c; q.push(n); } } }
    return [];
  }
  function land() { const f = []; for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) if (!blocked(x, z)) f.push([x, z]); f.sort((a, b) => Math.hypot(a[0] - 4.5, a[1] - 5) - Math.hypot(b[0] - 4.5, b[1] - 5)); if (f[0]) { me.x = f[0][0]; me.z = f[0][1]; } me.path = []; me.f = Math.PI / 4; me.wait = 3; }

  function step(dt, t) {
    if (me.cheer > 0) { me.cheer -= dt; return; }
    if (me.path.length) {
      const [x, z] = me.path[0], dx = x - me.x, dz = z - me.z, d = Math.hypot(dx, dz), m = dt * 1.9;
      if (d > .01) me.f = Math.atan2(dx, dz); if (d <= m) { me.x = x; me.z = z; me.path.shift(); if (!me.path.length) { me.wait = 3 + Math.random() * 6; me.f = Math.PI / 4 + (Math.random() - .5) * .9; } } else { me.x += dx / d * m; me.z += dz / d * m; }
    } else if (!calm && (me.wait -= dt) < 0) { for (let k = 0; k < 12; k++) { const x = Math.random() * N | 0, z = Math.random() * N | 0; if (!blocked(x, z)) { me.path = route(x, z).slice(0, 7); if (me.path.length) break; } } me.wait = 4; }
  }
  function drawMe(t) {
    const walk = me.path.length && !(me.cheer > 0), pose = me.cheer > 0 ? 'cheer' : walk ? (t / 170 % 2 | 0 ? 'walk1' : 'walk2') : 'idle';
    const yaw = Math.round((me.f + VIEW) / .1) * .1, s = charSprite(charOpts({ pose, closed: !walk && t % 3800 < 150 }), yaw, u), p = P((me.x + .5) * T, 0, (me.z + .5) * T);
    const hop = me.cheer > 0 ? Math.abs(Math.sin(t / 130)) * 4 * u : walk ? Math.abs(Math.sin(t / 170 * Math.PI)) * .8 * u : calm ? 0 : (Math.sin(t / 650) + 1) * .15 * u;
    g.fillStyle = 'rgba(30,20,60,.25)'; g.beginPath(); g.ellipse(p[0], p[1], 8 * u, 4 * u, 0, 0, 7); g.fill();
    const lv = growth(), n = [3, 6, 10, 14][lv], specks = f => { for (let i = 0; i < n; i++) { const a = t / 2600 + i / n * 6.283, z = Math.sin(a); if ((z > 0) !== f) continue; const q = (i % 3 === 0 ? 1.5 : 1) * u; g.fillStyle = ['#ffe08a', '#b9dbfa', '#f2b3d6'][i % 3]; g.fillRect(p[0] + Math.cos(a) * 14 * u - q / 2, p[1] + (z * 5 - 12 - (i % 4) * 5) * u - hop, q, q); } };
    if (!calm) specks(false); g.drawImage(s.c, p[0] + s.x, p[1] + s.y - hop); if (!calm) specks(true);
    me.sx = p[0] / D; me.sy = (p[1] - 40 * u - hop) / D; me.box = [p[0] + s.x, p[1] + s.y, s];
  }
  function frame(t) {
    raf = requestAnimationFrame(frame); if (t - last < 32 || !W) return; const dt = Math.min(.1, (t - last) / 1000); last = t;
    if (!edit) step(dt, t); if (!base) paintBase(); g.drawImage(base, 0, 0);
    if (edit) grid();
    if (sel && FURN[sel.f].k !== 'floor') mark(sel);
    for (const o of order()) { if (o.me) drawMe(t); else if (o.i === sel) mark(o.i); else put(g, o.i); }
    if (Room.onFrame) Room.onFrame(me);
  }
  function grid() { g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = D; g.beginPath(); for (let i = 0; i <= N; i++) for (const [a, b] of [[[i * T, 0, 0], [i * T, 0, SIZE]], [[0, 0, i * T], [SIZE, 0, i * T]]]) { const p = P(...a), q = P(...b); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); } g.stroke(); }
  function mark(i) {
    const f = FURN[i.f], ok = fits(i);
    if (f.k !== 'wall') { const [w, d] = foot(i), a = [[i.x, i.z], [i.x + w, i.z], [i.x + w, i.z + d], [i.x, i.z + d]].map(([x, z]) => P(x * T, 0, z * T)); g.fillStyle = ok ? 'rgba(255,210,122,.55)' : 'rgba(230,80,100,.7)'; g.beginPath(); a.forEach((p, k) => g[k ? 'lineTo' : 'moveTo'](p[0], p[1])); g.fill(); }
    g.globalAlpha = ok ? 1 : .55; put(g, i); g.globalAlpha = 1;
    if (f.k === 'wall') { const c = i.wall === 'b' ? [[i.t, i.y], [i.t + f.w, i.y], [i.t + f.w, i.y + f.h], [i.t, i.y + f.h]].map(([a, y]) => P(a, y, 2)) : [[i.t, i.y], [i.t + f.w, i.y], [i.t + f.w, i.y + f.h], [i.t, i.y + f.h]].map(([a, y]) => P(2, y, a)); g.strokeStyle = ok ? '#ffd27a' : '#e65064'; g.lineWidth = 3 * D; g.beginPath(); c.forEach((p, k) => g[k ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.stroke(); }
  }
  function fits(i) {
    const f = FURN[i.f];
    if (f.k === 'wall') return i.t >= 0 && i.t + f.w <= SIZE && i.y >= 6 && i.y + f.h <= WALL && !items.some(o => { if (o === i || o.wall !== i.wall) return false; const q = FURN[o.f]; return i.t < o.t + q.w && o.t < i.t + f.w && i.y < o.y + q.h && o.y < i.y + f.h; });
    const [w, d] = foot(i); if (i.x < 0 || i.z < 0 || i.x + w > N || i.z + d > N) return false;
    return !items.some(o => { if (o === i || FURN[o.f].k !== f.k) return false; const [a, b] = foot(o); return i.x < o.x + a && o.x < i.x + w && i.z < o.z + b && o.z < i.z + d; });
  }
  function hit(px, py) {
    const test = (s, x, y) => { x = Math.round(px - x); y = Math.round(py - y); return x >= 0 && y >= 0 && x < s.c.width && y < s.c.height && s.c.getContext('2d').getImageData(x, y, 1, 1).data[3] > 40; };
    const O = order().reverse(); for (const o of O) { if (o.me) { if (me.box && test(me.box[2], me.box[0], me.box[1])) return 'me'; continue; } const s = spr(o.i), p = P(...origin(o.i)); if (test(s, p[0] + s.x, p[1] + s.y)) return o.i; }
    for (const k of ['wall', 'rug']) for (const i of items.slice().reverse()) if (FURN[i.f].k === k) { const s = spr(i), p = P(...origin(i)); if (test(s, p[0] + s.x, p[1] + s.y)) return i; }
    return null;
  }
  const floorAt = (px, py) => { const a = (px - ox) / u / K, b = (py - oy) / u / SP / K; return [(a + b) / 2 / T, (b - a) / 2 / T]; };
  const wallAt = (px, py) => { const a = (px - ox) / u / K; return a >= 0 ? { wall: 'b', t: a, y: (K * a * SP - (py - oy) / u) / CP } : { wall: 'l', t: -a, y: (-K * a * SP - (py - oy) / u) / CP }; };
  const xy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * D, (e.clientY - r.top) * D]; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function select(i) { if (sel && !fits(sel) && sel.old) Object.assign(sel, sel.old); if (sel) delete sel.old; sel = i; base = null; save(); onSelect(i); }
  function down(e) {
    const [px, py] = xy(e); if (!edit) { const h = hit(px, py); if (h === 'me') { me.cheer = 1.3; me.path = []; me.f = Math.PI / 4; onTap('me'); } else if (h && FURN[h.f].k !== 'rug' && onTap(h.f, h)) return; else { const [x, z] = floorAt(px, py).map(Math.floor); if (!blocked(x, z)) me.path = route(x, z); } return; }
    let h = hit(px, py); if (h === 'me') h = null; if (h !== sel) select(h); if (!h) return;
    h.old = { x: h.x, z: h.z, r: h.r, wall: h.wall, t: h.t, y: h.y }; const wall = FURN[h.f].k === 'wall', at = wall ? wallAt(px, py) : floorAt(px, py);
    drag = wall ? { wall, dt: at.wall === h.wall ? at.t - h.t : FURN[h.f].w / 2, dy: at.y - h.y } : { dx: at[0] - h.x, dz: at[1] - h.z }; cv.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if (!drag || !sel) return; const [px, py] = xy(e), f = FURN[sel.f];
    if (drag.wall) { const a = wallAt(px, py); sel.wall = a.wall; sel.t = clamp(Math.round((a.t - drag.dt) / 2) * 2, 0, SIZE - f.w); sel.y = clamp(Math.round((a.y - drag.dy) / 2) * 2, 6, WALL - f.h); }
    else { const a = floorAt(px, py), [w, d] = foot(sel); sel.x = clamp(Math.round(a[0] - drag.dx), 0, N - w); sel.z = clamp(Math.round(a[1] - drag.dz), 0, N - d); }
  }
  function up() { if (!drag) return; drag = null; if (sel && !fits(sel)) Object.assign(sel, sel.old); save(); }

  function layout() {
    const r = cv.getBoundingClientRect(); if (!r.width) return; D = Math.min(2, devicePixelRatio || 1); W = cv.width = Math.round(r.width * D); H = cv.height = Math.round(r.height * D);
    const b = pad.bottom * D, t = pad.top * D, h = H - b - t; u = Math.max(1.5, Math.min(W / 143, h / 113)); ox = W / 2; oy = t + (h - 113 * u) / 2 + WALL * CP * u + u; base = null; sprites.clear();
  }
  return {
    init(c, tap, onSel) { cv = c; g = c.getContext('2d'); onTap = tap; onSelect = onSel; cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); new ResizeObserver(layout).observe(cv); layout(); },
    enter(id) { S.room = id; items = S.rooms[id]; sel = null; base = null; land(); save(); },
    start() { if (!raf) raf = requestAnimationFrame(frame); }, stop() { cancelAnimationFrame(raf); raf = 0; },
    setEdit(v) { edit = v; select(null); if (!v) land(); base = null; }, pad(b) { pad.bottom = b; layout(); }, redraw() { base = null; }, cheer(s) { me.cheer = s; me.path = []; me.f = Math.PI / 4; },
    add(id) {
      const f = FURN[id], i = { f: id };
      if (f.k === 'wall') { for (const wall of ['b', 'l']) for (const y of [20, 14, 8, 26, 32]) for (let t = 4; t + f.w <= SIZE; t += 4) { Object.assign(i, { wall, t, y }); if (fits(i)) { items.push(i); select(i); return true; } } return false; }
      const spots = []; for (let r = 0; r < 2; r++) for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) spots.push([Math.hypot(x - 3.5, z - 3.5) + r * 9, x, z, r]); spots.sort((a, b) => a[0] - b[0]);
      for (const [, x, z, r] of spots) { Object.assign(i, { x, z, r }); if (fits(i)) { items.push(i); select(i); return true; } } return false;
    },
    rotate() { if (!sel || FURN[sel.f].k === 'wall') return false; const o = sel.r; for (let k = 1; k < 4; k++) { sel.r = (o + k) % 4; const [w, d] = foot(sel), x = sel.x, z = sel.z; sel.x = Math.min(x, N - w); sel.z = Math.min(z, N - d); if (fits(sel)) { base = null; save(); return true; } sel.x = x; sel.z = z; } sel.r = o; return false; },
    remove() { if (!sel) return; items.splice(items.indexOf(sel), 1); sel = null; base = null; save(); onSelect(null); },
    nextPhoto() { if (!sel || !S.photos.length) return; const k = S.photos.indexOf(sel.photo || S.photos[S.photos.length - 1]); sel.photo = S.photos[(k + 1) % S.photos.length]; base = null; save(); },
    photoIds() { return items.filter(i => FURN[i.f].photo).map(i => i.photo || S.photos[S.photos.length - 1]).filter((id, k, a) => id && a.indexOf(id) === k); },
    get selected() { return sel; }, get me() { return me; }, tileXY(x, z) { const p = P((x + .5) * T, 0, (z + .5) * T); return [p[0] / D, p[1] / D]; },
  };
})();
