// 화면 연결: 홈, 꾸미기, 옷장, 단어장, 앨범, 공간 이동, 노래방, 설정
const PIX = {
  leaf: '......###.|....#####.|..######..|.##.####..|.#.####...|##.###....|#.####....|#####.....|#.........|#.........',
  flame: '....#.....|....##....|...###....|..####.#..|.#####.##.|.########.|####.#####|###...####|.##...###.|..##.###..',
  book: '##########|#...##...#|#.#.##.#.#|#...##...#|#.#.##.#.#|#...##...#|#.#.##.#.#|#...##...#|##########|....##....',
  shirt: '.###..###.|##########|##########|#.######.#|..######..|..######..|..######..|..######..|..######..|..........',
  photo: '##########|#........#|#.##.....#|#.##..#..#|#....###.#|#.#.#####.#|#.########|##########|..........|..........',
  gear: '..........|.##.......|####.#####|.##.......|..........|.......##.|#####.####|.......##.|..........|..........',
  hammer: '.#######..|#########.|.#######..|...##.....|...##.....|...##.....|...##.....|...##.....|...##.....|..........',
  sound: '....#..#..|...##...#.|#####.#..#|#####..#.#|#####..#.#|#####.#..#|...##...#.|....#..#..|..........|..........',
  door: '....##....|...####...|..######..|.########.|##########|.########.|.###..###.|.###..###.|.###..###.|..........',
  close: '##......##|###....###|.###..###.|..######..|...####...|..######..|.###..###.|###....###|##......##|..........',
  mic: '...####...|...####...|...####...|...####...|.#.####.#.|.#.####.#.|..#....#..|...####...|....##....|..######..',
  lock: '...####...|..##..##..|..#....#..|.########.|.########.|.###..###.|.###..###.|.########.|.########.|..........',
  turn: '..####.#..|.#....##..|#....###..|#.........|#........#|#........#|.#......#.|..######..|..........|..........',
  check: '.........#|........##|.......##.|#.....##..|##...##...|.##.##....|..###.....|...#......|..........|..........',
};
function icon(n) { let r = ''; PIX[n].split('|').forEach((l, y) => [...l].forEach((c, x) => { if (c === '#') r += `M${x} ${y}h1v1h-1z`; })); return `<svg class="ic" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${r}"/></svg>`; }

let toastT = 0;
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
const screens = [];
function screen(name, html, onClose) {
  const el = document.createElement('section'); el.className = 'screen ' + name; el.innerHTML = html; el._close = onClose; document.body.append(el); screens.push(el); document.getElementById('home').inert = true;
  el.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeScreen(el); }); return el;
}
function closeScreen(el) { if (!el.isConnected) return; screens.splice(screens.indexOf(el), 1); el.remove(); if (el._close) el._close(); if (!screens.length) { document.getElementById('home').inert = false; home(); Room.redraw(); Room.start(); } }
const head = (t, extra = '') => `<header class="bar"><button class="ib" data-close aria-label="닫기">${icon('close')}</button><h1>${t}</h1>${extra}</header>`;
const leafTag = n => `<span class="leaf">${icon('leaf')}${n.toLocaleString()}</span>`;
const $id = id => document.getElementById(id);

// ───────── 홈 ─────────
let editing = false, tab = 'floor';
function home() {
  if (!S.ch) return; const g = growth(), nx = GROWTH[g + 1], l = S.log[today()] || { done: 0, new: 0 }, p = planToday(false), lock = Object.keys(ROOMS).find(id => !roomOpen(id));
  $id('stat').innerHTML = `<div class="who"><b>${CHARS[S.ch].n}</b><span>${GROWTH[g][1]}${nx ? `, 다음 성장까지 ${nx[0] - S.best}개` : ''}</span></div>${leafTag(S.leaves)}<span class="leaf flame">${icon('flame')}${streakNow()}일</span>`;
  $id('place').innerHTML = `${icon('door')}<span>${ROOMS[S.room].n}</span>`;
  const cont = S.ses && S.ses.day === today() && S.ses.q.length, n = p.fresh.length, r = p.rev.length, fin = !cont && !n && !r;
  $id('go').innerHTML = cont ? `이어서 학습<small>${S.ses.q.length}장 남았어요</small>` : fin ? `더 배우기<small>오늘 학습을 마쳤어요</small>` : `오늘의 학습<small>${[n && `새 단어 ${n}`, r && `복습 ${r}`].filter(Boolean).join(', ')}</small>`;
  $id('go').dataset.extra = fin ? 1 : '';
  $id('goal').innerHTML = lock ? `<span>${ROOMS[lock].n}까지 익힌 단어 <b>${S.best}</b> / ${ROOMS[lock].need}</span><i><u style="width:${Math.min(100, S.best / ROOMS[lock].need * 100)}%"></u></i>` : `<span>익힌 단어 <b>${masteredCount()}</b> / ${WORDS.length.toLocaleString()}</span><i><u style="width:${masteredCount() / WORDS.length * 100}%"></u></i>`;
  $id('sing').hidden = S.room !== 'hobby'; credits();
}
// 방에 걸린 사진의 제목과 출처를 늘 보여준다
function credits() { const l = Room.photoIds(), c = $id('credits'); c.hidden = !l.length; c.innerHTML = l.map(id => `<p>벽의 사진 <b>${esc(PHOTOS[id].n)}</b><br>${creditLine(id)}</p>`).join(''); }
function bubble() {
  const k = Object.keys(S.w).filter(w => WORD[w]), b = $id('bubble'), w = k.length ? WORD[k[Math.random() * k.length | 0]] : null;
  b.innerHTML = w ? `<b lang="en">${w.w}</b> 기억나?<small>${esc(w.ko)}</small>` : '안녕! 오늘 첫 단어를 배워 볼까?'; b.hidden = false; clearTimeout(bubble.t); bubble.t = setTimeout(() => { b.hidden = true; }, 3600); if (w && S.set.auto) speak(w.w);
}
Room.onFrame = me => { const b = $id('bubble'); if (!b.hidden) b.style.transform = `translate(${Math.max(90, Math.min(innerWidth - 90, me.sx))}px,${Math.max(60, me.sy)}px) translate(-50%,-100%)`; };
function tapItem(id, it) {
  if (id === 'me') { bubble(); chime([784, 988]); return true; }
  if (id === 'karaoke') { karaoke(); return true; } if (id === 'scope') { album(); return true; } if (id === 'shelf') { wordbook(); return true; }
  if (id === 'frame') { const p = it.photo || S.photos[S.photos.length - 1]; p ? album(p) : toast('학습을 마치면 우주에서 사진이 와요'); return true; }
  return false;
}

// ───────── 꾸미기 ─────────
const thumbs = {};
function thumb(id) { if (!thumbs[id]) { const f = FURN[id], big = f.k === 'wall' ? f.w : (f.w + f.d) * T * .7, s = sprite(furnModel(id, 0), f.k === 'wall' ? -.35 : VIEW, Math.max(2, 130 / big)); thumbs[id] = s.c.toDataURL(); } return thumbs[id]; }
function drawer() {
  credits();
  const s = Room.selected, f = s && FURN[s.f];
  $id('tools').innerHTML = s ? `<b>${f.n}</b>${f.k !== 'wall' ? `<button class="btn" data-ed="turn">${icon('turn')}돌리기</button>` : ''}${f.photo ? `<button class="btn" data-ed="photo">${icon('photo')}사진 바꾸기</button>` : ''}<button class="btn" data-ed="store">보관하기</button>` : '<span>가구를 끌어서 옮기거나, 아래에서 골라 놓아 보세요</span>';
  $id('tabs').innerHTML = [['floor', '가구'], ['rug', '러그'], ['wall', '벽']].map(([k, n]) => `<button aria-pressed="${tab === k}" data-tab="${k}">${n}</button>`).join('') + leafTag(S.leaves);
  $id('goods').innerHTML = Object.keys(FURN).filter(k => FURN[k].k === tab).map(k => { const n = spare(k), i = FURN[k]; return `<button class="good" data-f="${k}"><img src="${thumb(k)}" alt=""><span>${i.n}</span>${n > 0 ? `<em>놓기${n > 1 ? ` (${n}개)` : ''}</em>` : leafTag(i.p)}</button>`; }).join('');
}
function setEdit(v) { editing = v; document.body.classList.toggle('editing', v); $id('drawer').hidden = !v; Room.setEdit(v); if (v) { $id('bubble').hidden = true; drawer(); } else home(); fitRoom(); }
function fitRoom() { Room.pad(editing ? $id('drawer').offsetHeight + 14 : innerWidth < 700 ? 205 : 120); }
let arm = null;
function goods(b) {
  const k = b.dataset.f, f = FURN[k];
  if (spare(k) <= 0) {
    if (S.leaves < f.p) return toast(`나뭇잎이 ${f.p - S.leaves}장 더 필요해요`);
    if (arm !== k) { arm = k; document.querySelectorAll('.good.arm').forEach(x => x.classList.remove('arm')); b.classList.add('arm'); b.lastElementChild.outerHTML = `<em>${f.p}장으로 사기</em>`; return; }
    S.leaves -= f.p; S.own[k] = (S.own[k] || 0) + 1; chime([659, 880]);
  }
  arm = null; if (!Room.add(k)) toast('놓을 자리가 없어요. 다른 물건을 옮기거나 보관해 보세요'); save(); const x = $id('goods').scrollLeft; drawer(); $id('goods').scrollLeft = x;
}

// ───────── 옷장 ─────────
function closet() {
  Room.stop(); let slot = 'friend', yaw = .35, raf = 0, dragX = null, ask = null;
  const el = screen('closet', `${head('옷장', '<span class="money"></span>')}<div class="two"><div class="mirror"><canvas aria-label="캐릭터 미리보기. 끌면 돌아가요" role="img"></canvas></div><div class="side"><nav class="tabs"></nav><div class="grid"></div></div></div>`, () => cancelAnimationFrame(raf)), cv = el.querySelector('canvas');
  const th = o => { const s = sprite(buildChar(charOpts({ closed: false, ...o })), .4, 2.2); return s.c.toDataURL(); };
  function side() {
    el.querySelector('.money').innerHTML = leafTag(S.leaves);
    el.querySelector('.tabs').innerHTML = [['friend', '친구'], ...Object.entries(SLOTS)].map(([k, n]) => `<button data-slot="${k}" aria-pressed="${k === slot}">${n}</button>`).join('');
    el.querySelector('.grid').innerHTML = slot === 'friend' ? Object.keys(CHARS).map(k => { const c = CHARS[k], open = charOpen(k); return `<button class="good ${open ? '' : 'locked'}" data-ch="${k}" aria-pressed="${S.ch === k}"><img src="${th({ ch: k, wear: { outfit: S.wear.outfit } })}" alt=""><span>${c.n}</span><small>${open ? c.d : c.tip}</small></button>`; }).join('')
      : (slot === 'outfit' ? '' : `<button class="good none" data-wear="" aria-pressed="${!S.wear[slot]}"><span>벗기</span></button>`) + Object.keys(WEAR).filter(k => WEAR[k].s === slot).map(k => { const w = WEAR[k], own = S.ownW.includes(k); return `<button class="good ${own ? '' : 'shop'}" data-wear="${k}" aria-pressed="${S.wear[slot] === k}"><img src="${th({ wear: { outfit: S.wear.outfit, [slot]: k } })}" alt=""><span>${w.n}</span>${own ? '' : w.goal ? `<small>${icon('lock')}${w.goal}</small>` : ask === k ? `<em>${w.p}장으로 사기</em>` : leafTag(w.p)}</button>`; }).join('');
  }
  let preview = null, lastKey = '';
  function draw(t) {
    raf = requestAnimationFrame(draw); const r = cv.getBoundingClientRect(), D = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width * D), H = Math.round(r.height * D); if (!W) return;
    const o = charOpts({ closed: t % 3800 < 150, ...(preview ? { wear: preview } : {}) }), y = Math.round(yaw / .06) * .06, k = JSON.stringify(o) + y + W + H; if (k === lastKey) return; lastKey = k; cv.width = W; cv.height = H;
    const u = Math.min(W / 44, H / 50), s = sprite(charModel(o), y, u), g = cv.getContext('2d'); g.fillStyle = 'rgba(20,16,50,.35)'; g.beginPath(); g.ellipse(W / 2, H - 5 * u, 11 * u, 5 * u, 0, 0, 7); g.fill(); g.drawImage(s.c, W / 2 + s.x, H - 5 * u + s.y);
  }
  cv.onpointerdown = e => { dragX = e.clientX; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (dragX !== null) { yaw += (e.clientX - dragX) * .012; dragX = e.clientX; } }; cv.onpointerup = cv.onpointercancel = () => { dragX = null; };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.slot) { slot = d.slot; ask = preview = null; side(); }
    else if (d.ch) { if (!charOpen(d.ch)) return toast(CHARS[d.ch].tip); S.ch = d.ch; save(); side(); }
    else if ('wear' in d) {
      const k = d.wear, w = WEAR[k]; if (!k) { delete S.wear[slot]; preview = ask = null; }
      else if (S.ownW.includes(k)) { S.wear[slot] = k; preview = ask = null; }
      else { preview = { ...S.wear, [slot]: k }; if (w.goal) toast(`${w.goal}로 받을 수 있어요`); else if (ask !== k) { ask = k; } else if (S.leaves < w.p) toast(`나뭇잎이 ${w.p - S.leaves}장 더 필요해요`); else { S.leaves -= w.p; S.ownW.push(k); S.wear[slot] = k; preview = ask = null; chime([659, 880, 1047]); } }
      save(); side();
    }
  });
  side(); raf = requestAnimationFrame(draw);
}

// ───────── 단어장 ─────────
function wordbook() {
  Room.stop(); let f = 'all', q = '', max = 150;
  const F = { all: ['배운 단어', w => S.w[w.w]], ing: ['익히는 중', w => S.w[w.w] && S.w[w.w].s < MASTER], done: ['익힌 단어', w => S.w[w.w] && S.w[w.w].s >= MASTER], hard: ['자주 틀림', w => S.w[w.w] && S.w[w.w].x >= 2], rest: ['아직 안 배움', w => !S.w[w.w]] };
  const el = screen('book', `${head('단어장', `<input type="search" placeholder="단어나 뜻 찾기" aria-label="단어나 뜻 찾기">`)}<nav class="tabs"></nav><div class="list"></div>`);
  const days = r => { const n = r.d - today(); return r.s < 1 ? '' : n <= 0 ? '오늘 복습' : `${n}일 뒤 복습`; };
  function draw() {
    el.querySelector('.tabs').innerHTML = Object.entries(F).map(([k, [n, t]]) => `<button data-k="${k}" aria-pressed="${k === f}">${n} ${WORDS.filter(t).length}</button>`).join('');
    const l = (q ? WORDS.filter(w => w.w.startsWith(q.toLowerCase()) || w.ko.includes(q)) : WORDS.filter(F[f][1]));
    el.querySelector('.list').innerHTML = l.slice(0, max).map(w => { const r = S.w[w.w]; return `<details><summary><b lang="en">${w.w}</b><span>${esc(w.ko)}</span><small>${r ? days(r) : LEVELS[w.lv]}</small></summary><div><p class="ipa">[${w.ipa}] ${POS[w.pos]} <button class="speak" data-say="${w.w}" aria-label="${w.w} 발음 듣기">${icon('sound')}</button></p>${formsHtml(w.w)}<p class="en" lang="en">${markWord(w.hint, w.w)}</p><p class="en" lang="en">${markWord(w.ex, w.w)} <button class="speak" data-say="${esc(w.ex)}" aria-label="예문 듣기">${icon('sound')}</button></p><p class="ko">${esc(w.exKo)}</p>${r ? `<p class="lab">맞힘 ${r.r}번, 틀림 ${r.x}번</p>` : ''}</div></details>`; }).join('') + (l.length > max ? `<div class="acts"><button class="btn big" data-moreq>더 보기<small>${(l.length - max).toLocaleString()}개 남음</small></button></div>` : '') || `<p class="empty">${q ? '찾는 단어가 없어요' : f === 'all' ? '오늘의 학습을 시작하면 여기에 단어가 모여요' : '아직 해당하는 단어가 없어요'}</p>`;
  }
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('moreq' in b.dataset) { max += 300; draw(); } else if (b.dataset.k) { max = 150; f = b.dataset.k; q = el.querySelector('input').value = ''; draw(); } else if (b.dataset.say) speak(b.dataset.say); });
  el.querySelector('input').oninput = e => { q = e.target.value.trim(); max = 150; draw(); }; draw();
}

// ───────── 우주 앨범 ─────────
function album(open) {
  Room.stop(); const el = screen('album', `${head('우주 앨범', `<span class="count">${S.photos.length} / ${Object.keys(PHOTOS).length}장</span>`)}<div class="shots"></div>`);
  const shot = id => S.photos.includes(id) ? `<div class="shot"><button data-p="${id}"><img loading="lazy" src="${photoURL(id)}" alt="${esc(PHOTOS[id].n)} 크게 보기"></button><b>${esc(PHOTOS[id].n)}</b><p class="credit">${creditLine(id)}</p></div>` : '<div class="shot"><div><svg viewBox="-1.1 -1.1 2.2 2.2" aria-hidden="true"><polygon points="1,0 .5,.866 -.5,.866 -1,0 -.5,-.866 .5,-.866"/></svg><span>아직 도착하지 않았어요</span></div></div>';
  el.querySelector('.shots').innerHTML = [['제임스웹 우주망원경', 0], ['NASA 탐사선과 망원경', 1]].map(([n, k]) => { const l = Object.keys(PHOTOS).filter(id => !!PHOTOS[id].nasa === !!k); return `<h2>${n} <small>${l.filter(id => S.photos.includes(id)).length} / ${l.length}</small></h2>` + l.map(shot).join(''); }).join('');
  const view = id => { const v = screen('photo-view', head(PHOTOS[id].n) + `<div class="scroll">${photoFigure(id)}<div class="acts"><button class="btn" data-drop>앨범에서 빼기</button></div></div>`); v.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.say) speak(b.dataset.say); else if ('drop' in b.dataset && confirm('이 사진을 앨범에서 뺄까요? 나중에 다시 찾아올 수 있어요.')) { S.photos = S.photos.filter(x => x !== id); Object.values(S.rooms).flat().forEach(i => { if (i.photo === id) delete i.photo; }); S.photoSkip = id; save(); closeScreen(v); closeScreen(el); album(); } }); };
  el.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) view(b.dataset.p); }); if (open) view(open);
}

// ───────── 공간 이동 ─────────
function map() {
  Room.stop(); const el = screen('map', `${head('어디로 갈까요?')}<div class="scroll"><div class="places">${Object.keys(ROOMS).map(id => { const r = ROOMS[id], o = roomOpen(id); return `<button class="place ${o ? '' : 'locked'}" data-r="${id}" aria-pressed="${S.room === id}"><canvas data-c="${id}" width="440" height="330" aria-hidden="true"></canvas><b>${r.n}</b><small>${o ? (S.room === id ? '지금 있는 곳' : '이동하기') : `익힌 단어 ${r.need}개에 열려요`}</small></button>`; }).join('')}</div><h2>앞으로 열릴 곳</h2><ul class="later">${LATER.map(([n, k]) => `<li><b>${n}</b><span>${k.toLocaleString()}개</span></li>`).join('')}</ul><p class="ko">이 공간들은 다음 버전에서 하나씩 만들어져요.</p></div>`);
  el.querySelectorAll('canvas').forEach(c => { const R = ROOMS[c.dataset.c], g = c.getContext('2d'), u = 2.7, P = (x, y, z) => [220 + Math.SQRT1_2 * (x - z) * u, 128 + (Math.SQRT1_2 * (x + z) * SP - y * CP) * u], q = (col, ...p) => { g.fillStyle = col; g.beginPath(); p.forEach((a, i) => g[i ? 'lineTo' : 'moveTo'](...P(...a))); g.fill(); };
    q(R.wall[0], [0, 0, 0], [96, 0, 0], [96, 44, 0], [0, 44, 0]); q(R.wall[1], [0, 0, 0], [0, 0, 96], [0, 44, 96], [0, 44, 0]); q(R.floor[0], [0, 0, 0], [96, 0, 0], [96, 0, 96], [0, 0, 96]);
    const D = (f, x, y, z, r) => { const s = sprite(furnModel(f, r), VIEW, u), p = P(x, y, z); g.drawImage(s.c, p[0] + s.x, p[1] + s.y); }; R.init.filter(i => FURN[i[0]].k === 'rug').forEach(i => D(i[0], i[1] * T, 0, i[2] * T, i[3])); R.wallInit.forEach(([f, w, t, y]) => w === 'b' ? D(f, t, y - 4, 0, 0) : D(f, 0, y - 4, t, 1)); R.init.filter(i => FURN[i[0]].k !== 'rug').sort((a, b) => a[1] + a[2] - b[1] - b[2]).forEach(i => D(i[0], i[1] * T, 0, i[2] * T, i[3])); });
  el.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; const id = b.dataset.r; if (!roomOpen(id)) return toast(`익힌 단어가 ${ROOMS[id].need - S.best}개 더 필요해요`); giveRoom(id); Room.enter(id); closeScreen(el); });
}

// ───────── 노래방 ─────────
function karaoke() {
  Room.stop(); let play = null, raf = 0, words = [];
  const el = screen('sing', `${head('노래방')}<div class="stage"><canvas aria-hidden="true"></canvas><div class="lyric" aria-live="off"><p>부르고 싶은 곡을 골라 주세요</p></div></div><div class="songs">${Object.keys(SONGS).map(k => { const o = S.songs.includes(k); return `<button class="btn big ${o ? '' : 'locked'}" data-song="${k}">${o ? '' : icon('lock')}${SONGS[k].n}<small>${o ? '눌러서 부르기' : SONGS[k].d}</small></button>`; }).join('')}<button class="btn" data-stop hidden>그만 부르기</button></div>`, () => { cancelAnimationFrame(raf); if (play) play.stop(); });
  const cv = el.querySelector('canvas'), ly = el.querySelector('.lyric'), st = el.querySelector('[data-stop]'); let lastW = -1;
  const COL = ['#ff8fb0', '#7fe0ff', '#ffd45e', '#b39bff'];
  function end() { if (play) play.stop(); play = null; lastW = -1; st.hidden = true; el.classList.remove('on'); }
  function draw(t) {
    raf = requestAnimationFrame(draw); const r = cv.getBoundingClientRect(), D = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width * D), H = Math.round(r.height * D); if (!W) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const g = cv.getContext('2d'), now = play && AC ? (AC.currentTime - play.start) / play.beat : -1, on = now >= 0, bt = Math.floor(now), u = Math.min(W / 90, H / 66), cx = W / 2, fy = H - 12 * u, song = play && SONGS[play.id]; g.fillStyle = '#17153a'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { g.fillStyle = COL[i % 4]; g.globalAlpha = .55; g.fillRect((i * .618 % 1) * W, ((i * .7548 + (song && song.float ? t / 26000 : 0)) % 1) * H * .8, 3 * D, 3 * D); } g.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const a = (i - 1.5) * .38 + (on ? Math.sin(t / 700 + i) * .22 : 0), x = cx + (i - 1.5) * 20 * u; g.globalAlpha = on ? (((bt + i) % 4 === 0) ? .5 : .2) : .1; g.fillStyle = COL[i]; g.beginPath(); g.moveTo(x, -5); g.lineTo(cx - 9 * u + Math.sin(a) * 40 * u, fy); g.lineTo(cx + 9 * u + Math.sin(a) * 40 * u, fy); g.fill(); } g.globalAlpha = 1;
    for (let x = -36; x < 36; x += 6) for (let k = 0; k < 2; k++) { g.fillStyle = on && (x / 6 + k + bt) % 3 === 0 ? COL[((x / 6 + bt) % 4 + 4) % 4] : k ? '#2c2860' : '#3a3578'; g.fillRect(cx + x * u, fy + k * 6 * u - 2 * u, 6 * u - 1, 6 * u - 1); }
    const pose = on ? (song.float ? 'cheer' : bt % 4 === 3 ? 'cheer' : bt % 2 ? 'walk1' : 'walk2') : 'idle', y = on ? (bt % 2 ? .5 : -.3) + (song.float ? Math.sin(t / 900) * .5 : 0) : .2, hop = on ? (song.float ? (9 + 4 * Math.sin(t / 800)) * u : Math.abs(Math.sin((now % 1) * Math.PI)) * 2.6 * u) : 0;
    const s = charSprite(charOpts({ pose, closed: on && bt % 8 === 7, wear: { ...S.wear, hand: 'mic' } }), Math.round(y * 10) / 10, u); g.fillStyle = 'rgba(10,8,30,.45)'; g.beginPath(); g.ellipse(cx, fy, 10 * u, 3 * u, 0, 0, 7); g.fill(); g.drawImage(s.c, cx + s.x, fy + s.y - hop);
    if (on) { const per = song.beat, i = Math.floor(now / per); if (i !== lastW && words.length) { lastW = i; const w = words[i % words.length]; ly.innerHTML = `<p><b lang="en">${w.w}</b></p><p>${esc(w.ko)}</p>`; } if (AC.currentTime > play.end + .4) { end(); ly.innerHTML = '<p>멋진 무대였어요!</p>'; chime([784, 988, 1175, 1568]); } }
  }
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; if ('stop' in b.dataset) { end(); ly.innerHTML = '<p>부르고 싶은 곡을 골라 주세요</p>'; return; }
    const k = b.dataset.song; if (!k) return; if (!S.songs.includes(k)) return toast(SONGS[k].d); end(); const kn = Object.keys(S.w).filter(w => WORD[w]).map(w => WORD[w]);
    words = shuffle((kn.length ? kn : WORDS.slice(0, 20)).slice()).slice(0, 24); play = playSong(k); if (!play) return toast('이 기기에서는 소리를 낼 수 없어요'); play.id = k; st.hidden = false; el.classList.add('on');
  });
  raf = requestAnimationFrame(draw);
}

// ───────── 설정 ─────────
function settings() {
  Room.stop(); const el = screen('settings', `${head('설정')}<div class="scroll"></div>`), box = el.querySelector('.scroll');
  const row = (n, k, o) => `<fieldset><legend>${n}</legend>${o.map(([v, t]) => `<button data-set="${k}" data-v='${JSON.stringify(v)}' aria-pressed="${S.set[k] === v}">${t}</button>`).join('')}</fieldset>`;
  Record.open();
  const draw = () => { box.innerHTML = `${Record.html()}<h2>학습 설정</h2>
    ${row('하루 새 단어', 'goal', [[10, '10개'], [20, '20개'], [30, '30개'], [50, '50개']])}${row('새 단어 시작 단계', 'lv', [1, 2, 3].map(v => [v, `${LEVELS[v]}부터 (${WORDS.filter(x => x.lv === v).length.toLocaleString()}개)`]))}${row('단어가 나오면 발음', 'auto', [[true, '자동으로 듣기'], [false, '누를 때만']])}${row('발음 속도', 'rate', [[.7, '천천히'], [.9, '보통'], [1.1, '빠르게']])}
    <h2>학습 기록 옮기기</h2><p class="ko">지금은 이 기기에만 저장돼요. 파일로 저장해 두면 다른 기기에서 불러올 수 있어요.</p><div class="acts left"><button class="btn" data-out>기록 저장하기</button><label class="btn">기록 불러오기<input type="file" accept="application/json,.json" hidden></label></div>
    <h2>출처</h2><p class="ko">우주 사진: <a href="https://esawebb.org/" target="_blank" rel="noopener">ESA/Webb</a> (CC BY 4.0), <a href="https://images.nasa.gov/" target="_blank" rel="noopener">NASA</a>. 사진마다 제목과 출처를 함께 적었어요. NASA와 ESA가 이 앱을 보증하는 것은 아니에요. 단어의 뜻과 예문은 단어숲이 새로 썼어요.</p>`; };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.say) return speak(b.dataset.say); if (Record.click(b.dataset)) { const y = box.scrollTop; draw(); box.scrollTop = y; return; } if (b.dataset.set) { S.set[b.dataset.set] = JSON.parse(b.dataset.v); save(); draw(); if (b.dataset.set === 'rate') speak('The stars are visible tonight.'); } else if ('out' in b.dataset) exportRecord(); });
  el.addEventListener('change', async e => { const f = e.target.files && e.target.files[0]; if (!f) return; try { const n = migrate(JSON.parse(await f.text())); if (!CHARS[n.ch] || !ROOMS[n.room]) throw 0; if (!confirm(`배운 단어 ${Object.keys(n.w).length}개가 담긴 기록이에요. 지금 기록을 이 기록으로 바꿀까요?`)) return; S = n; giveRoom('study'); save(); Room.enter(S.room); closeScreen(el); toast('기록을 불러왔어요'); } catch (x) { toast('단어숲 기록 파일이 아니에요'); } e.target.value = ''; });
  draw();
}

// 아이패드에서는 공유 창(파일에 저장, AirDrop)으로, PC에서는 내려받기로 저장한다
async function exportRecord() {
  const n = new Date(), name = `단어숲_기록_${n.getFullYear()}-${n.getMonth() + 1}-${n.getDate()}.json`, text = JSON.stringify(S), touch = navigator.maxTouchPoints > 1 && /Mac|iPad|iPhone|Android/.test(navigator.userAgent);
  if (touch && navigator.canShare) {
    const file = new File([text], name, { type: 'application/json' });
    if (navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); toast('기록을 저장했어요'); return; } catch (e) { if (e.name === 'AbortError') return; } }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('기록 파일을 저장했어요');
}

// ───────── 첫 만남 ─────────
function welcome() {
  let ch = 'luna'; const el = screen('welcome', `<div class="hello"><h1>단어숲</h1><p>별에서 떨어진 친구가 숲에 살고 있어요.<br>단어를 하나 익힐 때마다 별빛을 하나 되찾아요.</p><div class="pick">${['luna', 'kome'].map(k => `<button data-ch="${k}"><img alt="" src="${sprite(buildChar({ ch: k, wear: { outfit: 'hoodie', ...(k === 'luna' ? { face: 'glasses' } : { neck: 'scarf' }) }, tail: .6 }), k === 'luna' ? .4 : .3, 6).c.toDataURL()}"><b>${CHARS[k].n}</b><small>${CHARS[k].d}</small></button>`).join('')}</div><fieldset><legend>하루에 새 단어를 몇 개 배울까요?</legend>${[10, 20, 30, 50].map(n => `<button data-goal="${n}">${n}개</button>`).join('')}</fieldset><button class="btn gold big" data-start></button></div>`);
  const draw = () => { el.querySelectorAll('[data-ch]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ch === ch)); el.querySelectorAll('[data-goal]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.goal === S.set.goal)); el.querySelector('[data-start]').textContent = `${CHARS[ch].n}와 시작하기`; };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.ch) ch = b.dataset.ch; if (b.dataset.goal) S.set.goal = +b.dataset.goal; draw(); if ('start' in b.dataset) { S.ch = ch; save(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); closeScreen(el); Room.cheer(1.5); bubble(); chime([523, 659, 784]); } }); draw();
}

// ───────── 창밖의 손님: 혜성과 토성 ─────────
function visitor() {
  const again = () => { clearTimeout(visitor.t); visitor.t = setTimeout(visitor, 35000 + Math.random() * 60000); }; again();
  if (screens.length || editing || !S.ch || document.hidden || document.querySelector('.visit')) return; if (S.sky.day !== today()) S.sky = { day: today(), n: 0 }; if (S.sky.n >= 4) return;
  const sat = Math.random() < .3, b = document.createElement('button'), c = document.createElement('canvas'), g = c.getContext('2d'); b.className = 'visit ' + (sat ? 'saturn' : 'comet'); b.setAttribute('aria-label', sat ? '토성 만나기' : '혜성 잡기');
  if (sat) { c.width = 46; c.height = 30; for (let x = 0; x < 46; x++) for (let y = 0; y < 30; y++) { const X = x - 22.5, Y = y - 14.5, d = Math.hypot(X, Y), e = Math.hypot(X, (Y + X * .22) * 3.4), ring = e > 15 && e < 22 && !(e > 18.4 && e < 19.4), front = Y + X * .22 > 0; if (ring && (front || d > 11)) { g.fillStyle = e < 18.5 ? '#ffe3a8' : '#d9b06a'; g.fillRect(x, y, 1, 1); } else if (d < 11) { g.fillStyle = X > 5 ? '#c98f58' : ['#f6d08c', '#eabf78', '#f6d08c', '#dfae68'][(y / 3 | 0) % 4]; g.fillRect(x, y, 1, 1); } } }
  else { c.width = 40; c.height = 16; for (let x = 0; x < 40; x++) for (let y = 0; y < 16; y++) { const w = 1 + x / 7, k = Math.abs(y - 7.5); if (Math.hypot(x - 34, y - 7.5) < 4.6) g.fillStyle = Math.hypot(x - 35, y - 6.5) < 2.4 ? '#ffffff' : '#d5efff'; else if (x < 34 && k < w && (x * 7 + y * 13) % 5 > (34 - x) / 12) g.fillStyle = x > 22 ? '#a9d4f7' : '#7d9be0'; else continue; g.fillRect(x, y, 1, 1); } }
  b.append(c); b.style.top = (sat ? 12 : 10 + Math.random() * 14) + '%'; $id('home').append(b); b.addEventListener('animationend', () => b.remove());
  b.onclick = () => { const n = sat ? 10 : 5; S.sky.n++; S.leaves += n; save(); b.remove(); home(); chime([988, 1319, 1568]); toast(sat ? `토성이 인사하고 갔어요. 나뭇잎 ${n}장을 받았어요` : `혜성 조각을 잡았어요. 나뭇잎 ${n}장을 받았어요`); };
}

// ───────── 시작 ─────────
finishWords(); load();
document.querySelectorAll('[data-i]').forEach(e => e.insertAdjacentHTML('afterbegin', icon(e.dataset.i)));
if (!roomOpen(S.room)) S.room = 'study'; if (DEMO) Object.keys(ROOMS).forEach(giveRoom);
Room.init($id('room'), tapItem, () => editing && drawer()); Room.enter(S.room); fitRoom();
$id('home').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (b.id === 'go') return Study.open(!!d.extra); if (b.id === 'place') return map(); if (d.go) return { edit: () => setEdit(true), closet, wordbook, album, karaoke, settings }[d.go]();
  if ('done' in d) setEdit(false); else if (d.tab) { tab = d.tab; arm = null; drawer(); } else if (d.f) goods(b);
  else if (d.ed === 'turn') { if (!Room.rotate()) toast('돌리려면 자리가 더 필요해요'); } else if (d.ed === 'store') { Room.remove(); drawer(); } else if (d.ed === 'photo') S.photos.length ? (Room.nextPhoto(), credits()) : toast('학습을 마치면 우주에서 사진이 와요');
});
addEventListener('resize', fitRoom);
addEventListener('keydown', e => { if (e.key === 'Escape' && screens.length && S.ch && !document.querySelector('.webb,.nova')) closeScreen(screens[screens.length - 1]); });
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else if (!screens.length) home(); });
if (S.ch) { home(); Room.start(); } else welcome();
visitor.t = setTimeout(visitor, 14000);
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
