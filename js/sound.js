// 발음(기기 내장 음성), 효과음, 노래방 멜로디
let voice = null;
function pickVoice() {
  const v = speechSynthesis.getVoices().filter(x => /^en[-_]/i.test(x.lang)), us = v.filter(x => /en[-_]US/i.test(x.lang));
  voice = [/natural|premium|enhanced/i, /samantha|ava|allison|google us|aria|jenny/i].map(r => us.find(x => r.test(x.name))).find(Boolean) || us[0] || v[0] || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', pickVoice); }
function speak(text, rate) {
  if (!('speechSynthesis' in window)) return toast('이 기기에서는 발음을 들을 수 없어요');
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; if (voice) u.voice = voice; u.rate = rate || S.set.rate; speechSynthesis.speak(u);
}

let AC = null;
function audio() { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; if (!AC) AC = new C(); if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, at, len, vol = .12, type = 'triangle', out) {
  const a = AC, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .015); g.gain.exponentialRampToValueAtTime(.001, at + len); o.connect(g).connect(out || a.destination); o.start(at); o.stop(at + len + .02); return o;
}
function chime(notes, gap = .09) { const a = audio(); if (a) notes.forEach((f, i) => tone(f, a.currentTime + .02 + i * gap, .5, .09)); }

// 직접 만든 짧은 멜로디. [음, 박자] (0은 쉼표), 음은 가온다 기준 반음 수
const SONGS = {
  pop: { n: '별똥별 팝', d: '처음부터 부를 수 있어요', bpm: 118, beat: 4, chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]],
    m: [[7, 1], [9, .5], [7, .5], [4, 1], [0, 1], [4, .5], [7, .5], [9, 1], [12, 2], [14, .5], [12, .5], [9, 1], [5, 1], [9, 1], [11, 1], [9, .5], [11, .5], [14, 2], [16, 1], [14, .5], [12, .5], [7, 1], [12, 1], [16, .5], [14, .5], [12, 1], [9, 2], [12, .5], [9, .5], [5, 1], [9, .5], [12, .5], [14, 1], [11, 1], [14, .5], [16, .5], [12, 2]] },
  walk: { n: '숲속 산책', d: '3일 연속 학습하면 열려요', bpm: 92, beat: 4, chords: [[0, 4, 7], [4, 7, 11], [5, 9, 12], [0, 4, 7]],
    m: [[4, 1.5], [2, .5], [4, 1], [7, 1], [11, 1.5], [9, .5], [7, 2], [9, 1], [12, 1], [11, .5], [9, .5], [7, 1], [4, 3], [0, 1], [4, 1.5], [5, .5], [7, 1], [12, 1], [14, 1], [11, 1], [7, 2], [9, .5], [11, .5], [12, 1], [9, 1], [5, 1], [4, 1], [2, 1], [0, 2]] },
  waltz: { n: '무중력 왈츠', d: '10문제 이상을 모두 맞히면 열려요', bpm: 132, beat: 3, float: 1, chords: [[-3, 0, 4], [5, 9, 12], [0, 4, 7], [7, 11, 14]],
    m: [[9, 2], [12, 1], [16, 2], [14, 1], [12, 2], [9, 1], [5, 3], [7, 2], [12, 1], [16, 2], [19, 1], [17, 2], [14, 1], [11, 3], [9, 1], [11, 1], [12, 1], [16, 3], [17, 1], [16, 1], [12, 1], [9, 3], [7, 1], [12, 1], [14, 1], [16, 2], [12, 1], [14, 2], [11, 1], [12, 3]] },
};
function playSong(id) {
  const a = audio(); if (!a) return null; const s = SONGS[id], b = 60 / s.bpm, out = a.createGain(); out.gain.value = .8; out.connect(a.destination);
  const f = n => 261.63 * Math.pow(2, n / 12), t0 = a.currentTime + .15, len = s.m.reduce((x, m) => x + m[1], 0);
  for (let rep = 0; rep < 2; rep++) {
    let t = t0 + rep * len * b; for (const [n, d] of s.m) { tone(f(n), t, d * b * 1.05, .13, 'triangle', out); if (rep) tone(f(n + 12), t, d * b * .7, .035, 'square', out); t += d * b; }
    for (let k = 0; k < len; k++) { const c = s.chords[(k / s.beat | 0) % s.chords.length], at = t0 + (rep * len + k) * b; if (k % s.beat === 0) tone(f(c[0] - 12), at, b * 1.6, .13, 'sine', out); else { tone(f(c[1]), at, b * .5, .045, 'triangle', out); tone(f(c[2]), at, b * .5, .045, 'triangle', out); } }
  }
  return { beat: b, start: t0, end: t0 + 2 * len * b, stop() { out.gain.cancelScheduledValues(0); out.gain.value = 0; out.disconnect(); } };
}
