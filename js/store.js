// 저장, 간격 반복, 오늘의 학습 구성, 보상
const DEMO = typeof location !== 'undefined' && /[?&]demo/.test(location.search);   // 미리보기: 실제 기록과 따로 저장
const KEY = DEMO ? 'wordforest-demo' : 'wordforest-v1';
const INTERVAL = [0, 1, 3, 7, 16, 35, 90];     // 단계별 다음 복습까지 며칠
const MASTER = 3;                              // 3일 뒤 복습까지 통과하면 '익힌 단어'
const REVIEW_MAX = 60;                         // 밀린 복습은 하루에 이만큼씩 나눠서
const GROWTH = [[0, '별먼지'], [30, '아기별'], [150, '빛나는 별'], [400, '별자리']];

const freshState = () => ({
  v: 1, ch: null, wear: { outfit: 'hoodie', face: 'glasses' }, ownW: ['hoodie', 'glasses'], own: {}, rooms: {}, room: 'study',
  leaves: 0, w: {}, log: {}, streak: { n: 0, max: 0, last: -9 }, days: 0, best: 0, photos: [], photoOwed: 1, songs: ['pop'], seenRooms: ['study'], sky: { day: 0, n: 0 },
  set: { goal: 20, auto: true, rate: .9, lv: 1 }, ses: null,
});
let S = freshState();

const today = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 60000 - 4 * 3600000) / 86400000);   // 새벽 4시에 날짜가 바뀐다
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } }
function load() {
  try { const t = localStorage.getItem(KEY); if (t) S = migrate(JSON.parse(t)); } catch (e) { S = freshState(); }
  if (DEMO && !S.ch) demoState();
  if (S.ses) { S.ses.q = S.ses.q.filter(t => WORD[t.w]); S.ses.missed = (S.ses.missed || []).filter(w => WORD[w]); if (!S.ses.q.length) S.ses = null; }   // 목록에서 빠진 단어는 건너뛴다
  giveRoom('study');
}
function migrate(o) { const f = freshState(); if (!o || o.v !== 1 || typeof o.w !== 'object') throw new Error('기록 형식이 달라요'); return { ...f, ...o, set: { ...f.set, ...o.set }, streak: { ...f.streak, ...o.streak } }; }
function demoState() {
  S.ch = 'luna'; S.leaves = 2000; S.streak = { n: 7, max: 14, last: today() - 1 }; S.days = 7;
  WORDS.slice(0, 130).forEach((x, i) => { S.w[x.w] = { s: i < 110 ? 3 : 1, d: today() + (i % 9), r: 3, x: i % 11 === 0 ? 3 : 0, t: today() - 10 }; });
  for (let i = 1; i < 45; i++) if (i % 6 !== 4) { const a = i * 7 % 110, nw = WORDS.slice(a, a + 5 + i % 3 * 5).map(x => x.w), rw = WORDS.slice(a + 15, a + 18 + i % 5 * 5).map(x => x.w); S.log[today() - i] = { new: nw.length, rev: rw.length, ok: 20, no: i % 5, done: 1, nw, rw }; }
  S.best = 110; S.photos = ['weic2205a', 'weic2209a', 'as08-14-2383', 'PIA17172']; S.songs = ['pop', 'walk', 'waltz'];
}

function giveRoom(id) {
  if (S.rooms[id]) return;
  const R = ROOMS[id]; S.rooms[id] = [];
  for (const [f, x, z, r] of R.init) { S.own[f] = (S.own[f] || 0) + 1; S.rooms[id].push({ f, x, z, r }); }
  for (const [f, wall, t, y] of R.wallInit) { S.own[f] = (S.own[f] || 0) + 1; S.rooms[id].push({ f, wall, t, y }); }
}
const placed = f => Object.values(S.rooms).reduce((n, l) => n + l.filter(i => i.f === f).length, 0);
const spare = f => (S.own[f] || 0) - placed(f);

const learnedCount = () => Object.keys(S.w).length;
const masteredCount = () => Object.keys(S.w).filter(k => WORD[k] && S.w[k].s >= MASTER).length;
const growth = () => { let g = 0; GROWTH.forEach(([n], i) => { if (S.best >= n) g = i; }); return g; };
const charOpen = id => !CHARS[id].days || S.days >= CHARS[id].days;
const roomOpen = id => S.best >= ROOMS[id].need;
const logToday = () => { const l = S.log[today()] = S.log[today()] || { new: 0, rev: 0, ok: 0, no: 0, done: 0 }; l.nw = l.nw || []; l.rw = l.rw || []; return l; };   // nw, rw: 그날 새로 배운 단어와 복습한 단어
const dayWords = k => { const l = S.log[k] || {}; return { nw: (l.nw || Object.keys(S.w).filter(w => S.w[w].t === k)).filter(w => WORD[w]), rw: (l.rw || []).filter(w => WORD[w]) }; };
const dueWords = () => { const d = today(); return Object.keys(S.w).filter(k => WORD[k] && S.w[k].d <= d).sort((a, b) => S.w[a].d - S.w[b].d || S.w[a].s - S.w[b].s); };
const streakNow = () => S.streak.last >= today() - 1 ? S.streak.n : 0;
const charOpts = extra => ({ ch: S.ch, wear: S.wear, tail: Math.min(1, S.streak.max / 14), moon: S.ch === 'luna' ? Math.round(moonPhase() * 16) / 16 % 1 : 0, ...extra });

// 오늘의 학습: 복습 → (새 단어 10장 → 4지선다)를 반복
// 고른 단계부터 나오고, 그 위 단계를 다 배우면 아래 단계로 돌아온다
// 같은 단계 안에서는 학습을 새로 짤 때마다 섞는다. 카드만 보고 꺼도 다음 날 같은 단어로 시작하지 않는다
const freshWords = () => { const l = [1, 2, 3].flatMap(v => shuffle(WORDS.filter(x => x.lv === v && !S.w[x.w]))); return [...l.filter(x => x.lv >= S.set.lv), ...l.filter(x => x.lv < S.set.lv)]; };
function planToday(extra) {
  const l = logToday(), due = dueWords(), over = Math.max(0, due.length + l.rev - REVIEW_MAX), goal = Math.max(5, S.set.goal - Math.ceil(over / 2));   // 복습이 많이 밀린 날은 새 단어를 줄인다
  const n = extra ? 10 : Math.max(0, goal - l.new);
  return { rev: due.slice(0, Math.max(0, extra ? REVIEW_MAX : REVIEW_MAX - l.rev)), fresh: freshWords().slice(0, n).map(x => x.w) };
}
function startSession(extra) {
  if (S.ses && S.ses.day === today() && S.ses.q.length) return S.ses;
  const { rev, fresh } = planToday(extra), q = shuffle(rev.slice()).map(w => ({ t: 'R', w }));   // 오늘 할 복습은 급한 것부터 고르고, 나오는 순서만 섞는다
  for (let i = 0; i < fresh.length; i += 10) {
    const part = fresh.slice(i, i + 10);
    part.forEach(w => q.push({ t: 'L', w })); shuffle(part.slice()).forEach(w => q.push({ t: 'Q', w }));
  }
  S.ses = q.length ? { day: today(), q, total: q.length, ok: 0, no: 0, leaves: 0, combo: 0, missed: [], fresh: fresh.length, rev: rev.length } : null;
  save(); return S.ses;
}
function gain(n) { S.leaves += n; if (S.ses) S.ses.leaves += n; }
// 틀린 문제는 이번 퀴즈가 끝나기 전에(다음 새 단어 묶음으로 넘어가기 전에) 다시 낸다
function back(task) { const i = S.ses.q.findIndex(x => x.t === 'L'); S.ses.q.splice(i < 0 ? S.ses.q.length : i, 0, task); }

// 플래시카드 평가: 0 몰랐어요, 1 헷갈려요, 2 알아요
function rateCard(g) {
  const s = S.ses, t = s.q.shift(), quiz = s.q.find(x => x.t === 'Q' && x.w === t.w);
  if (g === 2 || (g === 1 && t.seen)) { if (g === 2 && quiz && !t.seen) quiz.known = 1; if (!t.seen) gain(1); }   // 두 번째도 헷갈리면 퀴즈로 넘어간다
  else { // 이번 묶음의 퀴즈가 시작되기 전에 다시 보여준다
    const lim = s.q.findIndex(x => x.t !== 'L'); s.q.splice(Math.min(g === 0 ? 3 : 6, lim < 0 ? s.q.length : lim), 0, { ...t, seen: (t.seen || 0) + 1 });
  }
  save();
}
// 4지선다 결과. 돌려주는 값: { master, nova }
function answerQuiz(right, hinted) {
  const s = S.ses, t = s.q.shift(), l = logToday(), d = today(), out = {}; let r = S.w[t.w];
  if (right) { s.ok++; l.ok++; s.combo++; } else { s.no++; l.no++; s.combo = 0; if (!s.missed.includes(t.w)) s.missed.push(t.w); }
  if (t.t === 'Q') {
    if (right) {
      const st = t.known && !t.miss && !hinted ? 2 : 1;
      if (!r) { S.w[t.w] = { s: st, d: d + INTERVAL[st], r: 1, x: t.miss || 0, t: d }; l.new++; l.nw.push(t.w); }
      gain(t.miss ? 1 : 2);
    } else back({ ...t, miss: (t.miss || 0) + 1 });
  } else if (t.t === 'R') {
    l.rev++; if (!l.rw.includes(t.w)) l.rw.push(t.w);
    if (right) {
      r.r++; if (!hinted) { r.s = Math.min(INTERVAL.length - 1, r.s + 1); if (r.s === MASTER) { out.master = 1; if (r.x >= 3 && !r.nova) { r.nova = 1; out.nova = 1; gain(30); } } }
      r.d = d + INTERVAL[r.s]; gain(2);
    } else { r.x++; r.s = Math.max(1, r.s - 2); r.d = d + 1; back({ t: 'P', w: t.w }); }
  } else if (!right) back(t);     // P: 틀린 복습 단어를 맞힐 때까지 한 번 더
  S.best = Math.max(S.best, masteredCount());
  save(); return out;
}
// 학습을 마쳤을 때
function finishSession() {
  const s = S.ses, l = logToday(), d = today(), news = [], first = !l.done, before = { ...S.streak };
  l.done++; gain(first ? 20 : 5); if (!s.no && s.ok >= 10) gain(10);
  if (first) {
    S.days++; S.streak.n = before.last === d - 1 ? before.n + 1 : 1; S.streak.last = d; S.streak.max = Math.max(S.streak.max, S.streak.n);
    for (const id in CHARS) if (CHARS[id].days === S.days) news.push(['char', id]);
    if (S.streak.n >= 7 && !S.ownW.includes('star')) { S.ownW.push('star'); news.push(['wear', 'star']); }
  }
  if (S.streak.n >= 3 && !S.songs.includes('walk')) { S.songs.push('walk'); news.push(['song', 'walk']); }
  if (!s.no && s.ok >= 10 && !S.songs.includes('waltz')) { S.songs.push('waltz'); news.push(['song', 'waltz']); }
  for (const id in ROOMS) if (roomOpen(id) && !S.seenRooms.includes(id)) { S.seenRooms.push(id); giveRoom(id); news.push(['room', id]); }
  const sum = { ok: s.ok, no: s.no, leaves: s.leaves, missed: s.missed, fresh: s.fresh, rev: s.rev, first, news };
  S.ses = null; save(); return sum;
}
if (typeof module !== 'undefined') module.exports = { get S() { return S; }, set S(v) { S = v; }, freshState, startSession, rateCard, answerQuiz, finishSession, today, planToday, dueWords, giveRoom, INTERVAL, masteredCount, streakNow };
