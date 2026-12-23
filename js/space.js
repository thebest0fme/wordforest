// 우주 사진 24장. 제임스웹: esawebb.org (CC BY 4.0) / NASA: images.nasa.gov (NASA 공개 사진)
// n: 한글 제목, t: 공식 영어 제목, d: 설명, w: 관련 단어, c: 출처 문구(원문 그대로)
const PHOTOS = {
  weic2205a: { t: 'NIRCam Image of the “Cosmic Cliffs” in Carina', n: '용골자리의 우주 절벽', d: '산맥처럼 보이지만 별이 태어나는 거대한 가스 벽이에요. 가장 높은 봉우리가 약 7광년이나 돼요.', w: ['vast', 'emerge'], c: 'NASA, ESA, CSA, and STScI' },
  weic2209a: { t: 'Webb’s First Deep Field (NIRCam Image)', n: '웹의 첫 딥필드', d: '팔을 뻗어 든 모래알 하나만 한 하늘이에요. 그 안에 은하가 수천 개 담겨 있어요.', w: ['galaxy', 'distant'], c: 'NASA, ESA, CSA, and STScI' },
  weic2216b: { t: 'Webb Takes a Stunning, Star-Filled Portrait of the Pillars of Creation (Full View)', n: '창조의 기둥', d: '차가운 가스와 먼지로 된 기둥 속에서 새 별이 만들어지고 있어요. 붉은 점들이 갓 태어난 별이에요.', w: ['profound', 'transform'], c: 'NASA, ESA, CSA, STScI; J. DePasquale, A. Koekemoer, A. Pagan (STScI).' },
  weic2208a: { t: 'Stephan’s Quintet (NIRCam + MIRI Imaging)', n: '스테판 5중 은하', d: '은하 다섯 개가 모여 보이는 곳이에요. 그중 넷은 서로 중력으로 끌어당기며 춤추듯 움직여요.', w: ['collide', 'interact'], c: 'NASA, ESA, CSA, and STScI' },
  weic2207a: { t: 'Southern Ring Nebula (NIRCam and MIRI Images Side by Side)', n: '남쪽 고리 성운', d: '죽어 가는 별이 수천 년 동안 가스를 뿜어내 만든 고리예요. 같은 성운을 두 가지 카메라로 찍었어요.', w: ['emit', 'expand'], c: 'NASA, ESA, CSA, STScI, and the Webb ERO Production Team' },
  weic2212a: { t: 'Tarantula Nebula (NIRCam Image)', n: '타란툴라 성운', d: '거미줄을 닮은 별 공장이에요. 가운데에 어리고 뜨거운 별들이 푸르게 반짝여요.', w: ['nebula', 'abundant'], c: 'NASA, ESA, CSA, and STScI' },
  weic2219a: { t: 'Protostar L1527', n: '모래시계 속 아기별', d: '가운데 어두운 목 부분에 아기별이 숨어 있어요. 아직 주변 물질을 모으며 자라는 중이에요.', w: ['conceal', 'accumulate'], c: 'NASA, ESA, CSA, and STScI, J. DePasquale (STScI)' },
  weic2301a: { t: 'Webb Inspects NGC 346 (NIRCam Image)', n: '별 탄생지 NGC 346', d: '이웃 은하인 소마젤란은하에서 별이 활발히 태어나는 곳이에요.', w: ['particle', 'density'], c: 'NASA, ESA, CSA, STScI, A. Pagan (STScI)' },
  weic2316a: { t: 'Rho Ophiuchi cloud complex', n: '로 오피우키 성운', d: '지구에서 가장 가까운 별 탄생지 중 하나로 약 390광년 거리예요. 웹 망원경 1주년 기념 사진이에요.', w: ['celestial', 'luminous'], c: 'NASA, ESA, CSA, STScI, K. Pontoppidan (STScI), A. Pagan (STScI)' },
  weic2320a: { t: 'Webb captures detailed beauty of Ring Nebula (NIRCam and MIRI images)', n: '고리 성운', d: '거문고자리에 있는 별의 마지막 모습이에요. 먼 미래에 태양도 이런 고리를 남길지 몰라요.', w: ['eventually', 'inevitable'], c: 'ESA/Webb, NASA, CSA, M. Barlow, N. Cox, R. Wesson' },
  weic2332a: { t: 'Uranus close-up view (NIRCam)', n: '천왕성과 고리', d: '천왕성에도 고리가 있어요. 옆으로 누운 채 태양을 돌아서 고리가 과녁처럼 보여요.', w: ['orbit', 'rotate'], c: 'NASA, ESA, CSA, STScI' },
  weic2411a: { t: 'Horsehead Nebula (NIRCam image)', n: '말머리 성운의 갈기', d: '말머리 모양 성운의 윗부분을 아주 가까이에서 본 모습이에요. 언젠가는 흩어져 사라질 거예요.', w: ['fragment', 'vanish'], c: 'ESA/Webb, NASA, CSA, K. Misselt (University of Arizona) and A. Abergel (IAS/University Paris-Saclay, CNRS)' },

  'as08-14-2383': { nasa: 1, t: 'Apollo 8 Mission image, Earth over the horizon of the moon', n: '지구돋이', d: '1968년 12월 24일, 달을 돌던 아폴로 8호에서 찍은 사진이에요. 달의 지평선 위로 지구가 떠오르고 있어요.', w: ['horizon', 'magnificent'], c: 'NASA' },
  'as11-40-5878': { nasa: 1, t: 'Close-up view of astronauts footprint in lunar soil', n: '달에 남긴 발자국', d: '1969년 아폴로 11호 우주비행사가 달에 남긴 발자국이에요. 달에는 바람이 없어서 아주 오래 남아 있을 거예요.', w: ['lunar', 'intact'], c: 'NASA' },
  'as17-148-22727': { nasa: 1, t: 'View of the Earth seen by the Apollo 17 crew traveling toward the moon', n: '푸른 구슬 지구', d: '1972년 달로 가던 아폴로 17호에서 본 지구예요. 아프리카와 남극 대륙이 보여요.', w: ['fragile', 'sphere'], c: 'NASA' },
  PIA17172: { nasa: 1, t: 'The Day the Earth Smiled', n: '지구가 미소 지은 날', d: '2013년 카시니 탐사선이 토성 그림자 속에서 찍었어요. 고리 너머 배경에 아주 작은 점으로 지구도 있어요.', w: ['immense', 'illuminate'], c: 'NASA/JPL-Caltech/SSI' },
  PIA23645: { nasa: 1, t: 'Pale Blue Dot Revisited', n: '창백한 푸른 점', d: '보이저 1호가 약 60억 km 밖에서 돌아본 지구예요. 햇살 속의 작은 점 하나가 우리가 사는 곳이에요.', w: ['solitude', 'vulnerable'], c: 'NASA/JPL-Caltech' },
  PIA19952: { nasa: 1, t: 'The Rich Color Variations of Pluto', n: '명왕성의 다채로운 색', d: '2015년 뉴허라이즌스 탐사선이 찍은 명왕성이에요. 지형 차이가 잘 보이도록 색을 강조했어요.', w: ['remote', 'vivid'], c: 'NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute' },
  PIA19920: { nasa: 1, t: 'Curiosity Self-Portrait at Big Sky Drilling Site', n: '화성 탐사차의 셀카', d: '화성 탐사차 큐리오시티가 로봇 팔 끝의 카메라로 찍은 셀카예요. 사진 수십 장을 이어 붙였어요.', w: ['terrestrial', 'autonomous'], c: 'NASA/JPL-Caltech/MSSS' },
  PIA04921: { nasa: 1, t: 'Andromeda Galaxy', n: '안드로메다은하', d: '우리은하의 이웃인 안드로메다은하를 자외선으로 본 모습이에요. 푸른 고리에서 젊은 별들이 빛나요.', w: ['galaxy', 'massive'], c: 'NASA/JPL/California Institute of Technology' },
  PIA12348: { nasa: 1, t: 'Great Observatories Unique Views of the Milky Way', n: '은하수의 중심', d: '허블, 스피처, 찬드라 세 우주망원경이 함께 본 우리은하의 중심부예요.', w: ['dense', 'intricate'], c: 'NASA/JPL-Caltech/ESA/CXC/STScI' },
  PIA22946: { nasa: 1, t: 'Jupiter Marble', n: '대리석 같은 목성', d: '주노 탐사선이 가까이 지나며 찍은 목성이에요. 붉은 소용돌이가 유명한 대적점이에요.', w: ['dynamic', 'enormous'], c: 'Enhanced image by Kevin M. Gill (CC-BY) based on images provided courtesy of NASA/JPL-Caltech/SwRI/MSSS' },
  PIA15985: { nasa: 1, t: 'Hubble Captures View of Mystic Mountain', n: '신비의 산', d: '허블 우주망원경이 본 용골자리 성운의 가스 기둥이에요. 높이가 약 3광년이고 주변 별빛에 조금씩 깎여 나가요.', w: ['bizarre', 'carve'], c: 'NASA/ESA/STScI' },
  PIA03149: { nasa: 1, t: 'Handle-shaped Prominence', n: '태양의 거대한 불꽃', d: '1999년 SOHO 위성이 찍은 태양이에요. 손잡이 모양으로 솟은 것이 홍염이라는 거대한 가스 구름이에요.', w: ['erupt', 'intense'], c: 'ESA/NASA/SOHO' },
};
const photoURL = id => PHOTOS[id].nasa ? `https://images-assets.nasa.gov/image/${id}/${id}~large.jpg` : `https://cdn.esawebb.org/archives/images/screen/${id}.jpg`;
const photoPage = id => PHOTOS[id].nasa ? `https://images.nasa.gov/details/${id}` : `https://esawebb.org/images/${id}/`;
const creditLine = id => `출처: <a href="${photoPage(id)}" target="_blank" rel="noopener">${esc(PHOTOS[id].c)}</a> (${PHOTOS[id].nasa ? 'NASA 공개 사진' : 'ESA/Webb, CC BY 4.0'})`;

function photoFigure(id) {
  const p = PHOTOS[id];
  return `<figure class="photo"><img src="${photoURL(id)}" alt="${esc(p.n)}" onerror="this.closest('figure').classList.add('off')"><p class="offline">인터넷에 연결되면 사진이 나타나요</p>
    <figcaption><h2>${esc(p.n)}</h2><p class="orig" lang="en">${esc(p.t)}</p><p>${esc(p.d)}</p><p class="tags">${p.w.map(w => `<button class="tag" data-say="${w}"><b>${w}</b> ${esc(WORD[w].ko.split(/[,;]/)[0])}</button>`).join('')}</p>
    <p class="credit">${creditLine(id)}</p></figcaption></figure>`;
}

// 학습을 마친 뒤 가끔: 금색 거울(제임스웹)이나 전파(NASA)가 나타난 뒤 실제 사진이 펼쳐진다
function webbDue() {
  const left = Object.keys(PHOTOS).filter(id => !S.photos.includes(id)); if (!left.length) return null;
  if (!S.photoOwed && Math.random() > .4) return null;
  S.photoOwed = 0; const id = S.photos.length ? left[Math.random() * left.length | 0] : 'weic2205a'; S.photos.push(id); save(); return id;
}
function webbShow(id, done) {
  const nasa = PHOTOS[id].nasa, cells = []; for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) if (Math.abs(q + r) <= 2 && (q || r)) cells.push([q * 1.5, (r + q / 2) * Math.sqrt(3)]);
  const pts = Array.from({ length: 6 }, (_, i) => `${(.94 * Math.cos(i * Math.PI / 3)).toFixed(3)},${(.94 * Math.sin(i * Math.PI / 3)).toFixed(3)}`).join(' ');
  const mirror = cells.map(([x, y], i) => `<g transform="translate(${x} ${y.toFixed(3)})"><polygon points="${pts}" style="animation-delay:${(.25 + i * .07).toFixed(2)}s"/></g>`).join('');
  const waves = [0, 1, 2, 3, 4].map(i => `<circle r="${.7 + i * .95}" style="animation-delay:${i * .25}s"/>`).join('') + '<rect x="-.35" y="-.35" width=".7" height=".7"/>';
  const el = document.createElement('div'); el.className = 'webb'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '우주에서 온 사진');
  el.innerHTML = `<div class="webb-mirror"><svg viewBox="-5 -5 10 10" aria-hidden="true">${nasa ? waves : mirror}</svg><p>${nasa ? 'NASA에서 전파가 도착했어요' : '제임스웹 망원경에서 신호가 왔어요'}</p></div>
    <div class="webb-photo">${photoFigure(id)}<button class="btn gold big" data-x>앨범에 간직하기</button></div>`;
  document.body.append(el); chime(nasa ? [880, 880, 1175, 880, 1319] : [523, 659, 784, 1047, 1319], .16);
  const t = setTimeout(() => el.classList.add('open'), 2600);
  el.addEventListener('click', e => { if (e.target.closest('[data-say]')) return speak(e.target.closest('[data-say]').dataset.say); if (e.target.closest('[data-x]')) { clearTimeout(t); el.remove(); done && done(); } else if (!e.target.closest('a')) el.classList.add('open'); });
}
