// 학습 화면: 플래시카드, 4지선다, 결과
const Study = (() => {
  const WAIT = 7000;   // 틀렸을 때 풀이를 보여 주는 시간
  let el, busy = false, buddyT = 0, seen = 0, timer = 0, gift = null;
  const $ = s => el.querySelector(s);
  // 누를 버튼(foot)은 스크롤 영역 밖에 두어 화면 크기와 상관없이 늘 보인다
  const show = (body, foot) => { $('#card').innerHTML = body; $('#card').scrollTop = 0; $('#foot').innerHTML = foot; };
  // 소리는 학습 진행을 절대 막지 않게 따로 처리한다
  const sound = f => setTimeout(() => { try { f(); } catch (e) { console.warn('소리 재생 실패', e); } }, 0);

  function buddy(pose, closed) {
    const c = $('#buddy'); if (!c) return; const r = c.getBoundingClientRect(), D = Math.min(2, devicePixelRatio || 1); if (!r.width) return;
    c.width = r.width * D; c.height = r.height * D; const u = Math.min(c.width / 44, c.height / 48), s = charSprite(charOpts({ pose, closed: !!closed }), .4, u); c.getContext('2d').drawImage(s.c, c.width / 2 + s.x, c.height - 5 * u + s.y);
  }
  function react(kind, text) {
    const b = $('.buddy'); if (!b) return; clearTimeout(buddyT); b.classList.remove('jump', 'sad'); void b.offsetWidth; b.classList.add(kind === 'good' ? 'jump' : 'sad'); buddy(kind === 'good' ? 'cheer' : 'idle', kind !== 'good');
    $('.say').textContent = text; $('.say').hidden = !text; buddyT = setTimeout(() => { buddy('idle'); if ($('.say')) $('.say').hidden = true; }, 1800);
  }
  const pick = a => a[Math.random() * a.length | 0];
  const sayBtn = (t, label) => `<button class="speak" data-say="${esc(t)}" aria-label="${label}">${icon('sound')}</button>`;

  function open(extra) {
    if (!startSession(extra)) return toast('오늘 할 단어를 모두 마쳤어요');
    Room.stop(); el = screen('study', `<header class="bar"><button class="ib" data-close aria-label="학습 멈추기">${icon('close')}</button><div class="prog" role="progressbar" aria-label="오늘 학습 진행"><i></i></div><b class="left"></b></header>
      <div class="deck"><div class="buddy"><p class="say" hidden></p><canvas id="buddy" aria-hidden="true"></canvas></div><div class="panel"><main id="card"></main><div id="foot"></div></div></div>`, close);
    el.addEventListener('click', click); next(); requestAnimationFrame(() => buddy('idle'));
  }
  const showGift = () => { const id = gift; gift = null; if (id) webbShow(id); };
  function close() { clearTimeout(timer); showGift(); clearTimeout(buddyT); if ('speechSynthesis' in window) speechSynthesis.cancel(); save(); }

  function next() {
    clearTimeout(timer); if (!el || !el.isConnected) return; busy = false; const s = S.ses; if (!s) return; if (!s.q.length) return result();
    const p = Math.max(.02, 1 - s.q.length / Math.max(s.total, s.q.length)); $('.prog i').style.width = p * 100 + '%'; $('.prog').setAttribute('aria-valuenow', Math.round(p * 100)); $('.left').textContent = s.q.length + '장';
    const t = s.q[0]; t.t === 'L' ? card(t) : quiz(t);
  }

  function card(t) {
    const x = WORD[t.w]; seen = 0;
    show(`<article class="card" tabindex="-1"><p class="kind">${t.seen ? '다시 한번' : `새 단어, ${LEVELS[x.lv]}`}</p><h1 lang="en">${x.w}</h1><p class="ipa">[${x.ipa}] ${sayBtn(x.w, '단어 발음 듣기')}</p>
      <div class="hint"><p class="lab">이 문장을 보고 뜻을 떠올려 보세요</p><p class="en" lang="en">${markWord(x.hint, x.w)} ${sayBtn(x.hint, '힌트 문장 듣기')}</p></div>
      <div class="back" hidden><p class="mean"><span class="pos">${POS[x.pos]}</span>${esc(x.ko)}</p>${formsHtml(x.w)}<div class="ex"><p class="en" lang="en">${markWord(x.ex, x.w)} ${sayBtn(x.ex, '예문 듣기')}</p><p class="ko">${esc(x.exKo)}</p></div></div></article>`, '<div class="acts"><button class="btn gold big" data-flip>뜻 보기</button></div>');
    swipe($('.card')); if (S.set.auto) sound(() => speak(x.w));
  }
  function flip() {
    if (seen) return; seen = 1; $('.back').hidden = false; $('.card').classList.add('flipped');
    $('#foot').innerHTML = `<div class="acts"><button class="btn big" data-rate="0">몰랐어요<small>곧 다시 보여줘요</small></button><button class="btn big" data-rate="1">헷갈려요<small>한 번 더 볼게요</small></button><button class="btn gold big" data-rate="2">알아요<small>퀴즈로 확인해요</small></button></div>`;
    const m = $('#card'), low = ($('.forms') || $('.mean')).getBoundingClientRect().bottom + 10 - m.getBoundingClientRect().bottom; if (low > 0) m.scrollTop += low;   // 작은 화면에서도 뜻과 변화형이 바로 보이게
  }
  function rate(g) { if (busy || !seen) return; busy = true; rateCard(g); if (g === 2) react('good', ''); next(); }
  function swipe(c) {
    let x0 = null, dx = 0; c.addEventListener('pointerdown', e => { if (!e.target.closest('button')) { x0 = e.clientX; dx = 0; } });
    c.addEventListener('pointermove', e => { if (x0 === null || !seen) return; dx = e.clientX - x0; c.style.transform = `translateX(${dx}px) rotate(${dx / 60}deg)`; });
    const end = e => { if (x0 === null) return; x0 = null; c.style.transform = ''; if (!seen) { if (e.type === 'pointerup') flip(); } else if (e.type === 'pointerup' && Math.abs(dx) > 110) rate(dx > 0 ? 2 : 0); };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end); c.addEventListener('pointerleave', end);
  }

  function quiz(t) {
    const x = WORD[t.w], st = S.w[t.w] ? S.w[t.w].s : 0, exact = new RegExp(`\\b${x.w}\\b`, 'i'), opts = shuffle([x, ...distractors(x)]);
    let kind = t.t === 'R' ? (st >= 3 && exact.test(x.ex) ? 'fill' : st === 2 ? 'word' : 'mean') : t.miss ? 'mean' : Math.random() < .5 ? 'mean' : 'word';
    const q = kind === 'mean' ? `<h1 lang="en">${x.w}</h1><p class="ipa">[${x.ipa}] ${sayBtn(x.w, '단어 발음 듣기')}</p>` : kind === 'word' ? `<h1 class="ask">${esc(x.ko)}</h1><p class="ipa">${POS[x.pos]}</p>` : `<p class="en fill" lang="en">${esc(x.ex).replace(exact, '<u>&emsp;&emsp;&emsp;&emsp;</u>')}</p><p class="ko">${esc(x.exKo)}</p>`;
    const lab = { mean: '알맞은 뜻을 고르세요', word: '알맞은 단어를 고르세요', fill: '빈칸에 들어갈 단어를 고르세요' }[kind];
    show(`<article class="card quiz" tabindex="-1"><p class="kind">${t.t === 'R' ? '복습' : t.t === 'P' || t.miss ? '틀린 문제 다시 풀기' : '확인 퀴즈'}</p>${q}<p class="lab">${lab}</p><div class="fb" aria-live="polite">${kind === 'mean' ? '<button class="link" data-hint>힌트 문장 보기</button>' : ''}</div></article>`, `<div class="opts">${opts.map(o => `<button class="opt" data-w="${o.w}" ${kind === 'mean' ? '' : 'lang="en"'}>${kind === 'mean' ? esc(o.ko) : o.w}</button>`).join('')}</div>`);
    if (S.set.auto && kind === 'mean') sound(() => speak(x.w));
  }
  function choose(b) {
    if (busy) return; busy = true; const t = S.ses.q[0], x = WORD[t.w], o = WORD[b.dataset.w], ok = o === x, hinted = !!$('.fb .en'), talks = !!$('[data-say]'), r = answerQuiz(ok, hinted);
    $('.opts').classList.add('done'); el.querySelectorAll('.opt').forEach(q => { q.setAttribute('aria-disabled', 'true'); if (q.dataset.w === t.w) q.classList.add('yes'); else if (q === b) q.classList.add('no'); });
    clearTimeout(timer);
    if (ok) {
      const cb = S.ses.combo; if (!r.nova) timer = setTimeout(next, 1100);
      react('good', r.nova ? '초신성이다!' : r.master ? '이제 완전히 익혔어요!' : cb >= 5 && cb % 5 === 0 ? `${cb}개 연속 정답!` : pick(['좋아요!', '맞았어요!', '바로 그거예요!', '']));
      sound(() => { chime(cb % 5 === 0 ? [659, 784, 1047, 1319] : [784, 1047]); if (!talks) speak(x.w); }); if (r.nova) nova(next);
    } else {
      $('.fb').innerHTML = `<div class="fix"><p><b lang="en">${x.w}</b> ${esc(x.ko)}</p>${formsHtml(x.w)}<p class="en" lang="en">${markWord(x.ex, x.w)}</p><p class="ko">${esc(x.exKo)}</p><p class="picked">고른 답: <b lang="en">${o.w}</b> ${esc(o.ko)}</p></div>`;
      $('#foot').insertAdjacentHTML('beforeend', '<div class="acts"><button class="btn gold big nextb" data-next><span>다음 문제</span><small>곧 자동으로 넘어가요</small></button></div>');
      timer = setTimeout(next, WAIT); $('.nextb').style.setProperty('--wait', WAIT + 'ms');   // 누르지 않아도 넘어간다
      $('#card').scrollTop += $('.fix').getBoundingClientRect().top - $('#card').getBoundingClientRect().top - 8; react('sad', '끝나기 전에 다시 나와요'); sound(() => { chime([330, 262], .12); speak(x.w); });
    }
  }
  // 풀이를 천천히 읽고 싶을 때: 카드를 누르면 자동으로 넘어가지 않는다
  function hold() { const b = $('.nextb'); if (!b || b.classList.contains('held')) return; clearTimeout(timer); b.classList.add('held'); b.querySelector('small').textContent = '다 읽으면 눌러 주세요'; }
  function nova(done) {
    const first = !S.ownW.includes('nova'); if (first) S.ownW.push('nova'); save(); const n = document.createElement('div'); n.className = 'nova';
    n.innerHTML = `${Array.from({ length: 40 }, (_, i) => `<i style="--a:${i * 9}deg;--d:${30 + i * 17 % 60}vmin;--c:${['#ffd45e', '#ff8f6b', '#f2a0bf', '#fff3c4'][i % 4]}"></i>`).join('')}<div><h2>초신성!</h2><p>여러 번 틀렸던 단어를 드디어 익혔어요.<br>나뭇잎 30장${first ? '과 초신성 망토' : ''}를 받았어요.</p><button class="btn gold big">좋아요</button></div>`;
    document.body.append(n); chime([392, 523, 659, 784, 1047, 1568], .1); n.querySelector('button').onclick = () => { n.remove(); done(); };
  }

  function result() {
    const r = finishSession(), acc = r.ok + r.no ? Math.round(r.ok / (r.ok + r.no) * 100) : 100, photo = webbDue(); $('.prog i').style.width = '100%'; $('.left').textContent = '완료';
    const NEWS = { char: id => `${CHARS[id].n}를 만났어요. 옷장에서 함께할 친구를 바꿀 수 있어요.`, wear: id => `${WEAR[id].n}을 받았어요.`, song: id => `노래방에 새 곡 '${SONGS[id].n}'이 생겼어요.`, room: id => `새 공간 '${ROOMS[id].n}'이 열렸어요!` };
    const next1 = Object.keys(ROOMS).find(id => !roomOpen(id));
    show(`<article class="card done" tabindex="-1"><h1>${r.first ? '오늘의 학습 끝!' : '한 번 더 해냈어요!'}</h1><dl class="sum"><div><dt>새 단어</dt><dd>${r.fresh}</dd></div><div><dt>복습</dt><dd>${r.rev}</dd></div><div><dt>정답률</dt><dd>${acc}%</dd></div><div><dt>나뭇잎</dt><dd>+${r.leaves}</dd></div></dl>
      ${r.news.map(([k, id]) => `<p class="news">${esc(NEWS[k](id))}</p>`).join('')}
      <p class="ko">${streakNow()}일 연속 학습 중. 익힌 단어 ${masteredCount()}개${next1 ? `, '${ROOMS[next1].n}'까지 ${ROOMS[next1].need - S.best}개 남았어요` : ''}.</p>
      ${r.missed.length ? `<p class="lab">다시 볼 단어</p><p class="tags">${r.missed.slice(0, 12).map(w => `<button class="tag" data-say="${w}"><b>${w}</b> ${esc(WORD[w].ko.split(/[,;]/)[0])}</button>`).join('')}</p>` : ''}</article>`, `<div class="acts"><button class="btn big" data-more>새 단어 10개 더</button><button class="btn gold big" data-close>방으로 돌아가기</button></div>`);
    react('good', '수고했어요!'); sound(() => chime([523, 659, 784, 1047], .12));
    gift = photo; if (photo) timer = setTimeout(showGift, 1500);
  }

  function click(e) {
    const b = e.target.closest('button'); if (!b) { if (e.target.closest('.card')) hold(); return; } const d = b.dataset;
    if (d.say) { hold(); speak(d.say); } else if ('flip' in d) flip(); else if (d.rate) rate(+d.rate); else if (b.classList.contains('opt')) choose(b); else if ('next' in d) next();
    else if ('hint' in d) { const x = WORD[S.ses.q[0].w]; $('.fb').innerHTML = `<p class="en" lang="en">${markWord(x.hint, x.w)}</p>`; }
    else if ('more' in d) { clearTimeout(timer); showGift(); if (startSession(true)) next(); else toast('준비된 단어를 모두 배웠어요. 내일 복습에서 만나요'); }
  }
  addEventListener('keydown', e => {
    if (!el || !el.isConnected || e.target.closest('input,select,textarea') || document.querySelector('.webb,.nova')) return; const n = +e.key;
    if (e.key === ' ' || e.key === 'Enter') { const b = $('[data-flip]') || $('[data-next]'); if (b && document.activeElement !== b && !e.target.closest('button')) { e.preventDefault(); b.click(); } }
    else if (n >= 1 && n <= 4) { const o = el.querySelectorAll('.opt'); if (o.length) o[n - 1].click(); else if (seen && n < 4) rate(n - 1); }
  });
  addEventListener('resize', () => { if (el && el.isConnected) buddy('idle'); });
  return { open };
})();
