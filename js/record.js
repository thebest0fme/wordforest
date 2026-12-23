// 학습 기록: 최근 7일 막대와 한 달 달력. 날짜를 누르면 그날 본 단어가 나온다
const Record = (() => {
  const WD = '일월화수목금토', date = k => new Date(k * 86400000), dayNo = (y, m, n) => Date.UTC(y, m, n) / 86400000;
  const seen = k => { const l = S.log[k]; return l ? l.new + l.rev : 0; };
  const label = k => { const t = date(k); return `${t.getUTCMonth() + 1}월 ${t.getUTCDate()}일 ${WD[t.getUTCDay()]}요일`; };
  const daysIn = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  let mode = 'week', pick = 0, ym = [0, 0];

  function open() { pick = today(); ym = [date(pick).getUTCFullYear(), date(pick).getUTCMonth()]; }
  function week() {
    const d = today(), l = Array.from({ length: 7 }, (_, i) => d - 6 + i), max = Math.max(10, ...l.map(seen));
    return `<div class="week">${l.map(k => `<button data-day="${k}" aria-pressed="${k === pick}" aria-label="${label(k)} ${seen(k)}개"><span>${seen(k) || ''}</span><i style="height:${seen(k) / max * 84}px"></i><b>${k === d ? '오늘' : WD[date(k).getUTCDay()]}</b></button>`).join('')}</div>`;
  }
  function month() {
    const d = today(), [y, m] = ym, first = dayNo(y, m, 1), l = Array.from({ length: daysIn(y, m) }, (_, i) => first + i), now = date(d), last = y === now.getUTCFullYear() && m === now.getUTCMonth();
    const cell = k => { const c = seen(k), lv = !c ? 0 : c < 15 ? 1 : c < 40 ? 2 : 3; return `<button data-day="${k}" class="lv${lv}${k === d ? ' now' : ''}" aria-pressed="${k === pick}" aria-label="${label(k)} ${c}개" ${k > d ? 'disabled' : ''}><b>${date(k).getUTCDate()}</b>${c ? `<span>${c}<small>개</small></span>` : ''}</button>`; };
    return `<div class="mhead"><button class="btn" data-mon="-1" aria-label="이전 달">‹</button><b>${y}년 ${m + 1}월</b><button class="btn" data-mon="1" aria-label="다음 달" ${last ? 'disabled' : ''}>›</button></div>
      <div class="dow" aria-hidden="true">${[...WD].map(x => `<span>${x}</span>`).join('')}</div><div class="days">${'<span></span>'.repeat(date(first).getUTCDay())}${l.map(cell).join('')}</div>
      <p class="ko">이달에 ${l.filter(seen).length}일 학습했고, 단어를 모두 ${l.reduce((a, k) => a + seen(k), 0).toLocaleString()}번 봤어요. 색이 있는 칸의 '개'가 그날 본 단어 수예요.</p>`;
  }
  function day() {
    const l = S.log[pick], w = dayWords(pick), tags = a => `<p class="tags">${a.map(x => `<button class="tag" data-say="${x}"><b>${x}</b> ${esc(WORD[x].ko.split(/[,;]/)[0])}</button>`).join('')}</p>`;
    if (!seen(pick)) return `<div class="dayv"><h3>${label(pick)}</h3><p class="ko">이날은 학습 기록이 없어요</p></div>`;
    return `<div class="dayv"><h3>${label(pick)}</h3><p class="ko">새 단어 ${l.new}개, 복습 ${l.rev}개, 정답률 ${l.ok + l.no ? Math.round(l.ok / (l.ok + l.no) * 100) : 100}%</p>${w.nw.length ? `<h4>새로 배운 단어</h4>${tags(w.nw)}` : ''}${w.rw.length ? `<h4>복습한 단어</h4>${tags(w.rw)}` : ''}</div>`;
  }
  const html = () => `<h2>학습 기록</h2><div class="tabs"><button data-mode="week" aria-pressed="${mode === 'week'}">최근 7일</button><button data-mode="month" aria-pressed="${mode === 'month'}">한 달 달력</button></div>${mode === 'week' ? week() : month()}${day()}`;
  // 눌린 버튼을 처리했으면 true
  function click(v) {
    if (v.mode) { mode = v.mode; open(); }
    else if (v.day) pick = +v.day;
    else if (v.mon) {
      const t = new Date(Date.UTC(ym[0], ym[1] + +v.mon, 1)), d = today(); ym = [t.getUTCFullYear(), t.getUTCMonth()];
      const first = dayNo(...ym, 1), n = daysIn(...ym); pick = d >= first && d < first + n ? d : Array.from({ length: n }, (_, i) => first + n - 1 - i).find(seen) || first;   // 그달에 마지막으로 학습한 날
    } else return false;
    return true;
  }
  return { open, html, click };
})();
