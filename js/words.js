// 단어 데이터 읽기, 문장 속 단어 강조, 4지선다 보기 만들기
const UNITS = [];
const WORDS = [];          // 학습 순서대로 (묶음을 번갈아 섞음)
const WORD = {};           // 단어로 바로 찾기
const POS = { v: '동사', n: '명사', a: '형용사', ad: '부사' };

const LEVELS = { 1: '필수', 2: '수능', 3: '고난도' };
// 2024~2026년 수능·모의평가·학력평가 45회와 대조해 고친 목록 (2026-12-29)
// HOLD: 출제에서 뺀 단어. 데이터와 학습 기록은 남아 있으니, 되살리려면 여기서 지우기만 하면 된다
const HOLD = new Set(`equivocal obtrusive vacillate furtive castigate recapitulate invective bemoan subjugate tantalize remunerate taciturn circumscribe mollify morose
  inimical obsequious satiate diffident servile germane credulous perfunctory laconic parsimonious vilify extol obfuscate ponderous repudiate verbose
  proclivity ignominious estrange pugnacious repatriate evanescent encumber stymie teem ostracize assiduous platitude circumspect intransigent protract
  solicitous privation exhort preempt propitious obviate acquiesce temerity forbearance sagacious embezzle explicate extemporaneous recant indolent
  soporific equanimity reeducate remorseless forefather heatedly nobly soothingly compassionately understate perplexity indigenously underrate tediously`.split(/\s+/));
// MOVED: 단계를 옮긴 단어. 여기서 지우면 원래 단계로 돌아간다
const MOVED = {};
Object.entries({
  1: `means media particular specific discount impact percentage purchase growth regard factor digital submit researcher interaction generate connection
  perception identify upcoming expectation outcome consequence participation mental unexpected meaningful necessity enable capacity reinforce
  observation landscape diverse awareness decade feedback mechanism multiple route consistent regardless interpretation fundamental annual prove whereas
  notion potentially scale valuable external selection management ideal transportation navigate reaction encounter evolutionary significance dynamic
  expose innovation collective preparation investment overall impose circumstance variation unlikely proper evolution artistic norm monitor logical
  exceed sensory`,
  2: `cognition flourishing integration subsequently validity validate indifference paradigm accumulation intuitive reluctantly nuance subconscious doze
  purify humiliate paralyze oppress shiver fasten`,
}).forEach(([lv, t]) => t.split(/\s+/).forEach(w => { MOVED[w] = +lv; }));
function addWords(unit, text, lv = 2) {
  const list = text.trim().split('\n').filter(l => l.trim()).map(line => {
    const [w, ipa, pos, ko, hint, ex, exKo] = line.split('|').map(s => s.trim());
    return { w, ipa, pos, ko, hint, ex, exKo, unit, lv: MOVED[w] || lv };
  });
  UNITS.push({ name: unit, list });
}

// 필수 → 수능 → 고난도 순서. 같은 단계 안에서는 섞되, 기기마다 순서가 같도록 정해진 방식으로 섞는다
function finishWords() {
  let seed = 20261222; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const lv of [1, 2, 3]) {
    const l = []; for (const u of UNITS) for (const x of u.list) if (x.lv === lv && !WORD[x.w] && !HOLD.has(x.w)) { WORD[x.w] = x; l.push(x); }
    for (let i = l.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; }
    WORDS.push(...l);
  }
}

const IRREGULAR = { overcome: 'overcame', arise: 'arose', withdraw: 'withdrew', shrink: 'shrank|shrunk', seek: 'sought', bear: 'bore|borne', strike: 'struck', breed: 'bred', forbid: 'forbade', foresee: 'foresaw', overtake: 'overtook', undergo: 'underwent', underlie: 'underlay', withstand: 'withstood', tread: 'trod', weave: 'wove|woven', draw: 'drew|drawn', spring: 'sprang|sprung', tear: 'tore|torn', policeman: 'policemen', forgive: 'forgave', swear: 'swore', mislead: 'misled', craftsman: 'craftsmen', kneel: 'knelt', overthrow: 'overthrew', sting: 'stung', sweep: 'swept', uphold: 'upheld', withhold: 'withheld', foretell: 'foretold', forsake: 'forsook', cling: 'clung', flee: 'fled', strive: 'strove', criterion: 'criteria' };
function wordPattern(w) {
  const stem = w.length > 3 ?w.replace(/[ey]$/, '') : w;
  const extra = IRREGULAR[w] ? '|' + IRREGULAR[w] : '';
  return new RegExp(`\\b(${stem}[a-z]*${extra})\\b`, 'i');
}
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function markWord(sentence, w) {
  const m = sentence.match(wordPattern(w));
  if (!m) return esc(sentence);
  return esc(sentence.slice(0, m.index)) + '<b>' + esc(m[0]) + '</b>' + esc(sentence.slice(m.index + m[0].length));
}

// 뜻이 겹치는 단어는 보기에서 뺀다 (정답이 둘이 되지 않게)
// 우리말 뜻이 달라도 사실상 같은 말끼리 묶는다 (앞 두 글자 기준)
const SAME = {};
`줄이 줄어 감소 완화 약화 덜어 삭감 축소 격감 | 늘리 증가 증대 확대 급증 확장 팽창 | 끊임 지속 계속 영원 영속 꾸준 거듭 | 없애 제거 폐지 삭제 근절 박멸 없앤 | 막다 방해 저해 억제 지연 저지 가로 금지 제지 | 나누 분배 할당 배정 배분 | 바꾸 변경 수정 변화 전환 개정 변형 | 모으 축적 수집 쌓이 누적 모아 | 엄청 거대 막대 광대 어마 방대 상당 대단 굉장 | 아주 매우 몹시 대단 극심 심한 심각 | 중요 필수 결정 핵심 중추 주된 주요 | 분명 명백 뚜렷 명료 명확 확실 현저 | 모호 애매 막연 흐릿 불명 희미 | 숨기 감추 은폐 은밀 비밀 몰래 | 드러 밝히 폭로 공개 나타 | 비난 비판 규탄 혹평 꾸짖 질책 나무 책망 탓하 비방 폄하 견책 훈계 | 칭찬 찬사 칭송 극찬 찬미 | 화난 격분 격노 분노 분개 짜증 | 슬픔 비통 애도 우울 침울 음울 낙담 절망 비탄 쓸쓸 | 두려 공포 겁에 무서 불안 염려 걱정 | 놀라 깜짝 경악 놀람 놀라 | 기쁨 행복 즐거 황홀 희열 기뻐 | 잔인 잔혹 무자 가혹 무정 냉담 | 친절 다정 상냥 자애 인정 온화 관대 후한 너그 | 겸손 소박 검소 절약 | 거만 오만 건방 우쭐 자만 젠체 | 고집 완고 끈질 단호 확고 비타 | 변덕 충동 성급 즉흥 불규 | 신중 조심 세심 꼼꼼 주의 사려 면밀 방심 경계 | 게으 나태 무기 느릿 | 근면 부지 성실 | 빠른 신속 급속 민첩 재빠 즉각 | 싸움 다툼 분쟁 논란 논쟁 갈등 충돌 불화 대립 | 동의 합의 승인 허락 찬성 허가 | 거절 거부 부인 반대 거역 반항 불복 | 도움 돕다 지지 옹호 후원 | 속이 사기 기만 가짜 위조 날조 거짓 | 믿을 신뢰 확신 | 의심 회의 미심 불신 수상 | 똑똑 현명 영리 총명 기민 통찰 지혜 | 어리 무지 순진 잘속 | 약한 취약 허약 연약 노쇠 깨지 | 튼튼 강한 내구 견고 탄탄 | 부유 번영 번창 호화 사치 풍요 | 가난 빈곤 궁핍 극빈 결핍 부족 드문 | 풍부 충분 넉넉 많은 다수 수많 무수 | 이상 기이 기묘 특이 별난 괴짜 엉뚱 | 독특 고유 특유 | 지루 단조 따분 진부 식상 | 재미 흥미 | 부수 파괴 파멸 붕괴 무너 산산 황폐 전멸 철거 | 고치 수리 수선 정비 개조 보수 복원 | 시작 착수 개시 | 끝내 종료 중단 멈추 그치 정지 | 얻다 획득 습득 | 버리 포기 저버 단념 | 견디 참다 인내 버티 | 피하 회피 모면 | 묘사 서술 기술 표현 | 주장 단언 | 추측 추정 추론 예상 예측 예견 짐작 | 조사 검사 점검 수사 | 살다 거주 서식 | 옮기 운반 수송 전송 이동 | 섞다 섞이 혼합 융합 통합 결합 합치 합병 | 갈라 분리 분열 떼어 | 우연 뜻밖 예기 | 일시 임시 잠정 순간 순식 잠깐 덧없 | 오래 구식 낡은 고대 | 악의 사악 악한 극악 | 유독 해로 치명 독성 위험 유해 | 병이 질병 질환 전염 유행 | 전문 능숙 유능 노련 다재 숙련 | 서투 무능 어설 | 증거 증명 입증 증언 확증 | 규칙 법률 법령 조례 규정 | 정부 행정 정권 | 임명 지명 지정 | 평가 감정 판단 | 싫어 혐오 경멸 멸시 증오 조롱 비웃 | 좋아 애정 사랑 선호 애호 편애 | 열정 열렬 열심 열광 열성 | 애원 간청 호소 요청 | 장식 꾸미 | 침략 침해 침입 침범 | 진정 달래 위로 위안 안심 완화 | 고난 역경 시련 고통 곤경 | 불법 부정 위법 | 조화 균형 평형 | 간결 간단 짧은 | 복잡 정교 | 비밀 기밀 은밀`.split('|').forEach((g, i) => g.trim().split(/\s+/).forEach(t => { SAME[t] = (SAME[t] || []).concat('#' + i); }));
const KT = {};   // 같은 계산을 되풀이하지 않게 저장
function koTokens(ko) {
  return KT[ko] || (KT[ko] = ko.replace(/\([^)]*\)/g, ' ').split(/[,;·~\s]+/).filter(t => t.length > 1).map(t => t.slice(0, 2)).flatMap(t => SAME[t] ? [t, ...SAME[t]] : [t]));
}
// 뜻풀이가 달라도 사실상 같은 말인 묶음
const NEAR = [ ['abandon', 'discard', 'eliminate'], ['alter', 'modify', 'transform', 'convert'], ['attain', 'obtain', 'acquire', 'accomplish'],
  ['apparent', 'explicit'], ['ambiguous', 'vague', 'obscure', 'faint'], ['crucial', 'essential', 'critical'],
  ['hinder', 'interrupt', 'interfere'], ['persuade', 'convince'], ['compassion', 'sympathy', 'empathy'], ['grief', 'despair'], ['modest', 'humble'],
  ['wage', 'revenue', 'profit'], ['rational', 'sensible'], ['cautious', 'considerate'], ['vanish', 'diminish', 'decline', 'shrink'],
  ['emerge', 'occur', 'arise'], ['launch', 'initiate'], ['dispute', 'controversy', 'conflict'], ['perspective', 'insight'], ['endure', 'bear', 'persist'],
  ['prohibit', 'exclude'], ['violate', 'offend'], ['preserve', 'conserve', 'maintain', 'retain'], ['distribute', 'allocate', 'assign'], ['rotate', 'revolve', 'circulate'], ['intimidate', 'threaten'], ['humiliate', 'offend'], ['enthusiastic', 'passionate', 'eager', 'ambitious'], ['infer', 'assume', 'estimate', 'speculate'], ['constant', 'steady', 'permanent', 'frequent'], ['cease', 'interrupt'], ['utilize', 'exploit', 'employ', 'consume'], ['deny', 'reject', 'decline'],
  ['asset', 'property'], ['erupt', 'emit'], ['indifferent', 'hostile'], ['timid', 'cautious', 'reluctant'], ['constitute', 'compose', 'construct'], ['perceive', 'detect', 'spot', 'observe'],
  ['colleague', 'companion', 'acquaintance'], ['demonstrate', 'illustrate', 'clarify', 'define'], ['instinct', 'intuition'], ['temperament', 'trait'], ['regulate', 'coordinate', 'manipulate'],
  ['acknowledge', 'confess'], ['advocate', 'promote'], ['permit', 'permanent'], ['demolish', 'collapse'], ['legislation', 'policy', 'treaty'], ['enhance', 'promote'], ['expense', 'finance'], ['transmit', 'convey'], ['diligent', 'steady'], ['prejudice', 'bias', 'stereotype'], ['grasp', 'comprehend'], ['shortage', 'scarce'], ['engage', 'involve', 'intervene'], ['reform', 'revolution'], ['abundant', 'vast'], ['fragment', 'particle'], ['philosophy', 'ethics'], ['theme', 'subject'], ['nurture', 'instruct'], ['motivate', 'inspire', 'provoke', 'trigger'], ['literature', 'narrative'], ['surplus', 'profit'],
  ['agony', 'anguish', 'misery', 'distress', 'grief', 'despair', 'dismay'], ['furious', 'rage', 'outrage', 'irritate'], ['mock', 'scorn', 'contempt', 'despise', 'loathe'], ['bewilder', 'perplex', 'astonish', 'startle'], ['lament', 'mourn'], ['yearn', 'crave', 'aspire'], ['ponder', 'contemplate', 'deliberate'], ['harsh', 'stern', 'rigid', 'grim'], ['gloomy', 'bleak', 'desolate', 'grim'], ['benevolent', 'humane', 'compassion', 'generous', 'affectionate'], ['condemn', 'accuse', 'scold'], ['forbid', 'ban', 'prohibit', 'restrict'], ['dedicate', 'devote'], ['neglect', 'disregard', 'overlook'], ['arouse', 'evoke', 'stimulate', 'provoke', 'trigger', 'motivate', 'elicit', 'induce'], ['obsess', 'fascinate', 'intrigue', 'tempt'], ['courteous', 'considerate', 'decent'], ['candid', 'blunt', 'sincere'], ['vigor', 'dynamic'], ['alert', 'cautious', 'attentive', 'suspicious'], ['weary', 'fatigue', 'drowsy'], ['remorse', 'conscience'], ['prestige', 'reputation', 'dignity', 'esteem'], ['foster', 'nurture', 'cultivate', 'nourish'],
  ['immense', 'enormous', 'massive', 'vast'], ['fatal', 'acute', 'chronic'], ['cure', 'remedy', 'therapy'], ['epidemic', 'plague', 'outbreak'], ['deplete', 'exhaust'], ['flourish', 'thrive', 'prosper'], ['generate', 'radiate', 'emit', 'discharge'], ['toxic', 'venom'], ['inhabit', 'dwell', 'reside'], ['prescribe', 'designate', 'specify'], ['deficiency', 'deficit', 'shortage'], ['contagious', 'infection'], ['fuse', 'merge', 'blend', 'integrate', 'incorporate', 'converge', 'mingle'], ['barren', 'sterile'], ['ignite', 'combustion'], ['implant', 'transplant', 'inject'], ['debris', 'fragment'], ['durable', 'robust'], ['decay', 'deteriorate', 'corrupt', 'crumble'], ['disorder', 'chaos'],
  ['compulsory', 'mandatory', 'imperative'], ['compel', 'impose', 'enforce'], ['comply', 'obey', 'adhere', 'heed'], ['amend', 'revise', 'modify', 'alter', 'reform'], ['abolish', 'eliminate', 'terminate'], ['consent', 'consensus', 'unanimous'], ['fraud', 'counterfeit'], ['inspect', 'investigate', 'scrutinize', 'analyze', 'probe', 'inquiry'], ['legacy', 'heritage', 'estate', 'asset'], ['corporation', 'enterprise'], ['impartial', 'neutral', 'objective'], ['alliance', 'coalition'], ['sanction', 'penalty', 'fine'], ['appoint', 'nominate', 'designate'], ['lucrative', 'profit'], ['tyranny', 'dictator', 'regime'], ['delegate', 'diplomat', 'ambassador'], ['endorse', 'advocate'], ['obligation', 'liable'], ['pension', 'subsidy', 'insurance'], ['restrain', 'suppress', 'inhibit', 'confine', 'oppress', 'restrict'], ['exile', 'asylum', 'banish'], ['riot', 'rebel', 'revolution'],
  ['assert', 'contend', 'proclaim'], ['assess', 'evaluate', 'estimate'], ['anticipate', 'foresee', 'speculate', 'presume', 'assume', 'deduce', 'infer'], ['depict', 'portray', 'articulate'], ['discern', 'perceive', 'distinguish', 'differentiate', 'detect'], ['authentic', 'genuine', 'valid', 'legitimate'], ['verify', 'demonstrate'], ['refute', 'contradict'], ['indicate', 'signify', 'symbolize', 'imply', 'manifest', 'embody'], ['formulate', 'devise', 'compose'], ['notion', 'concept', 'perception', 'perspective', 'outlook', 'insight'], ['rationale', 'premise', 'principle', 'criterion'], ['inherent', 'intrinsic', 'innate'], ['integral', 'indispensable', 'essential', 'crucial'], ['tedious', 'monotonous', 'mundane', 'mediocre'], ['tentative', 'temporary'], ['misconception', 'illusion', 'fallacy', 'bias', 'prejudice'], ['conventional', 'convention', 'ritual'], ['envision', 'conceive'], ['coincide', 'simultaneously'], ['prompt', 'immediate'], ['undermine', 'impair', 'degrade'], ['chronicle', 'archive'],
  ['commence', 'initiate', 'launch', 'embark'], ['impede', 'obstruct', 'disrupt', 'hinder', 'interrupt', 'interfere'], ['alleviate', 'relieve', 'soothe', 'diminish'], ['flee', 'retreat', 'recede'], ['shatter', 'demolish', 'devastate'], ['surpass', 'exceed', 'outweigh', 'overtake', 'excel', 'overcome'], ['endure', 'withstand', 'bear', 'undergo'], ['persist', 'prolong', 'linger'], ['halt', 'cease', 'terminate', 'expire'], ['cling', 'adhere', 'attach'], ['scatter', 'disperse', 'distribute'], ['vanish', 'fade', 'perish'], ['reinforce', 'intensify', 'enhance'], ['evade', 'avert'], ['ascend', 'soar', 'leap'], ['descend', 'plunge'], ['enclose', 'encompass', 'incorporate'], ['invade', 'intrude', 'violate', 'breach'], ['restore', 'revive', 'retrieve', 'mend', 'reverse'], ['roam', 'hover', 'glide'], ['entitle', 'qualify', 'eligible', 'enable'], ['overwhelm', 'dazzle', 'conquer'], ['divert', 'distract', 'deviate'], ['magnify', 'expand', 'amplify', 'exaggerate'], ['originate', 'derive'], ['implement', 'fulfill', 'conduct', 'accomplish', 'enforce'], ['strive', 'endeavor'], ['monitor', 'observe', 'surveillance'], ['exert', 'inflict', 'impose'], ['submerge', 'immerse'], ['facilitate', 'accelerate', 'hasten', 'promote'], ['seize', 'grasp'], ['deprive', 'withdraw'],
  ['ample', 'adequate', 'abundant', 'lavish'], ['absurd', 'bizarre', 'peculiar', 'eccentric'], ['adverse', 'detrimental', 'toxic'], ['delicate', 'fragile', 'brittle', 'vulnerable', 'feeble', 'subtle'], ['magnificent', 'exquisite', 'elegant', 'outstanding', 'superior'], ['conspicuous', 'prominent', 'distinct', 'apparent', 'explicit', 'vivid', 'visible', 'tangible'], ['desperate', 'frantic', 'futile', 'vain'], ['flexible', 'versatile'], ['eternal', 'perpetual', 'permanent', 'immortal', 'infinite', 'constant'], ['meager', 'scarce', 'inferior'], ['tranquil', 'solemn'], ['spontaneous', 'voluntary', 'autonomous', 'arbitrary', 'impulsive', 'deliberate'], ['prevalent', 'dominant'], ['sophisticated', 'intricate', 'elaborate', 'delicate', 'exquisite', 'subtle'], ['naive', 'ignorant'], ['remote', 'distant', 'isolate'], ['fierce', 'intense', 'acute', 'hostile'], ['formidable', 'overwhelm'], ['drastic', 'erratic'], ['crude', 'primitive', 'coarse', 'clumsy'], ['dense', 'compact'], ['identical', 'equivalent'], ['invaluable', 'intrinsic'], ['obsolete', 'redundant'], ['comprehensive', 'profound'], ['plausible', 'feasible', 'valid'], ['candid', 'naive'], ['sheer', 'intact'], ['contemporary', 'current'], ['opaque', 'obscure', 'vague'],
  // 2026-12-29 기출 보강 단어
  ['reduce', 'diminish', 'decline', 'shrink', 'lessen'], ['avoid', 'evade', 'avert'], ['obvious', 'apparent', 'explicit', 'evident', 'manifest', 'conspicuous'], ['seek', 'pursue', 'aspire'], ['attempt', 'endeavor', 'strive'], ['prevent', 'hinder', 'prohibit', 'avert', 'inhibit'], ['rapid', 'swift', 'prompt'], ['satisfy', 'fulfill', 'gratify'], ['influence', 'impact'], ['affect', 'influence'], ['separate', 'distinct', 'isolate'], ['divide', 'split', 'distribute'], ['describe', 'depict', 'portray', 'characterize', 'illustrate'], ['reveal', 'disclose', 'expose', 'unveil'], ['precise', 'accurate', 'exact'], ['recognize', 'acknowledge', 'perceive', 'identify', 'admit'], ['admit', 'confess', 'acknowledge'], ['emotion', 'sentiment'], ['achieve', 'attain', 'accomplish', 'fulfill'], ['argue', 'assert', 'contend', 'insist', 'claim'], ['cooperation', 'collaboration', 'coordination'], ['benefit', 'advantage', 'profit', 'merit'], ['merely', 'solely', 'simply'], ['ultimately', 'eventually'], ['constantly', 'continually', 'continuously', 'consistently', 'steadily'], ['frequently', 'constantly', 'continually'], ['significantly', 'considerably', 'substantially', 'remarkably'], ['attitude', 'manner'], ['refuse', 'reject', 'decline', 'deny'], ['harm', 'damage', 'injury'], ['disturb', 'interrupt', 'disrupt', 'interfere'], ['wisdom', 'insight'], ['context', 'circumstance'], ['relation', 'connection', 'relationship', 'interaction'], ['assist', 'aid', 'support'], ['propose', 'recommend', 'suggest'], ['starve', 'famine'], ['fulfillment', 'satisfaction', 'accomplishment'], ['inherently', 'fundamentally', 'essentially'], ['predominantly', 'primarily', 'mainly', 'largely', 'mostly'], ['visualize', 'envision', 'conceive'], ['encourage', 'inspire', 'motivate', 'promote'], ['necessarily', 'inevitably'], ['confirm', 'verify'], ['element', 'component', 'factor', 'ingredient'], ['consist', 'comprise', 'compose', 'constitute'], ['rarely', 'scarcely', 'seldom', 'barely'], ['gradually', 'steadily'], ['intentionally', 'deliberately', 'purposely', 'consciously'], ['ancestor', 'forefather', 'predecessor'], ['participate', 'engage', 'involve', 'attend'], ['establish', 'found', 'institute'], ['belief', 'conviction', 'faith'], ['strategy', 'tactic'], ['explore', 'investigate', 'probe'], ['connect', 'attach', 'associate', 'link'], ['replace', 'substitute'], ['adjust', 'adapt', 'modify', 'regulate'], ['remain', 'linger', 'persist', 'stay'], ['categorize', 'classify', 'sort'], ['uncertain', 'ambiguous', 'doubtful'], ['consideration', 'compassion'], ['vulnerability', 'weakness'], ['endanger', 'threaten', 'jeopardize'], ['depend', 'rely'], ['organize', 'arrange', 'prepare'], ['demand', 'request', 'requirement'], ['delay', 'suspension'], ['explicitly', 'clearly', 'obviously', 'apparently'], ['efficacy', 'effectiveness', 'efficiency'], ['express', 'convey'], ['communicate', 'convey', 'transmit'], ['conceptual', 'abstract', 'theoretical'], ['empathize', 'sympathize'], ['sensitive', 'delicate', 'keen'], ['artificial', 'synthetic'], ['operate', 'manage', 'function'], ['represent', 'symbolize', 'signify', 'indicate'], ['criticize', 'condemn', 'accuse', 'denounce'], ['survive', 'endure'], ['prefer', 'favor'], ['imagination', 'fantasy'], ['structure', 'framework'], ['gap', 'discrepancy', 'disparity'], ['disadvantage', 'drawback', 'defect', 'flaw'], ['environment', 'surroundings', 'habitat'], ['thereby', 'thus', 'hence', 'accordingly'], ['serve', 'provide', 'supply', 'offer'],
  ['accept', 'accommodate', 'adopt', 'embrace'], ['prevent', 'preclude', 'deter'], ['publish', 'publicize', 'proclaim', 'issue'], ['divide', 'separate', 'diverge', 'segregate'], ['unconsciously', 'subconsciously', 'inadvertently'], ['disturb', 'distract', 'bother'], ['reveal', 'divulge'], ['explore', 'examine'], ['merely', 'purely', 'only'], ['significantly', 'severely', 'greatly', 'enormously', 'exceedingly'], ['survive', 'subsist'], ['connect', 'combine'], ['compete', 'contend', 'confront'], ['harm', 'hazard'], ['delay', 'procrastinate'], ['attempt', 'endeavor'], ['frustrated', 'discouraged', 'desperate'],
];
const NEARSET = {};
NEAR.forEach(g => g.forEach(a => g.forEach(b => { if (a !== b) (NEARSET[a] = NEARSET[a] || new Set()).add(b); })));

function sameStart(a, b) { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; }

// 품사가 같고 철자가 비슷한 단어를 우선으로 오답 보기 3개
function distractors(word) {
  const mine = new Set(koTokens(word.ko)), used = new Set(mine), out = [];
  const pool = WORDS.filter(x => x !== word && x.pos === word.pos && !(NEARSET[word.w] && NEARSET[word.w].has(x.w)))
    .map(x => ({ x, s: sameStart(x.w, word.w) * 1.5 + (x.w.slice(-3) === word.w.slice(-3) ? 1.5 : 0) + Math.random() * 5 }))
    .sort((a, b) => b.s - a.s);
  const take = list => { for (const { x } of list) { if (out.length === 3) break; const t = koTokens(x.ko); if (out.includes(x) || t.some(k => used.has(k))) continue; t.forEach(k => used.add(k)); out.push(x); } };
  take(pool);
  if (out.length < 3) take(shuffle(WORDS.filter(x => x !== word && x.pos !== word.pos).map(x => ({ x }))));
  return out;
}
// 불규칙 변화형. 동사는 '과거|과거분사', 명사는 '복수형'. 둘 다 맞는 형태는 / 로 나눈다.
// 앱에 실린 뜻에 맞는 변화만 적는다. 규칙 변화(-s, -es, -ies, -ed, 자음 겹치기)는 적지 않는다.
const VERBS = {
  arise: 'arose|arisen', bear: 'bore|borne', beat: 'beat|beaten', bid: 'bid|bid', bind: 'bound|bound', breed: 'bred|bred', broadcast: 'broadcast|broadcast', burst: 'burst|burst',
  cast: 'cast|cast', cling: 'clung|clung', deal: 'dealt|dealt', draw: 'drew|drawn', drive: 'drove|driven', dwell: 'dwelt / dwelled|dwelt / dwelled', fit: 'fitted / fit|fitted / fit', flee: 'fled|fled',
  forbid: 'forbade|forbidden', foresee: 'foresaw|foreseen', foretell: 'foretold|foretold', forsake: 'forsook|forsaken', grind: 'ground|ground', hold: 'held|held', kneel: 'knelt / kneeled|knelt / kneeled',
  knit: 'knitted / knit|knitted / knit', lead: 'led|led', lean: 'leaned / leant|leaned / leant', leap: 'leaped / leapt|leaped / leapt', leave: 'left|left', mean: 'meant|meant', meet: 'met|met', mislead: 'misled|misled',
  offset: 'offset|offset', outdo: 'outdid|outdone', outgrow: 'outgrew|outgrown', overcome: 'overcame|overcome', overhear: 'overheard|overheard', override: 'overrode|overridden', overrun: 'overran|overrun',
  oversee: 'oversaw|overseen', overtake: 'overtook|overtaken', overthrow: 'overthrew|overthrown', plead: 'pleaded / pled|pleaded / pled', prove: 'proved|proved / proven', repay: 'repaid|repaid', run: 'ran|run',
  seek: 'sought|sought', shed: 'shed|shed', shrink: 'shrank / shrunk|shrunk', sneak: 'sneaked / snuck|sneaked / snuck', spill: 'spilled / spilt|spilled / spilt', split: 'split|split', spoil: 'spoiled / spoilt|spoiled / spoilt',
  spring: 'sprang / sprung|sprung', stand: 'stood|stood', stick: 'stuck|stuck', sting: 'stung|stung', strike: 'struck|struck', strive: 'strove / strived|striven / strived', swear: 'swore|sworn', sweep: 'swept|swept',
  swell: 'swelled|swollen / swelled', tear: 'tore|torn', thrust: 'thrust|thrust', tread: 'trod|trodden / trod', undergo: 'underwent|undergone', underlie: 'underlay|underlain', undertake: 'undertook|undertaken',
  uphold: 'upheld|upheld', wear: 'wore|worn', weave: 'wove|woven', withdraw: 'withdrew|withdrawn', withhold: 'withheld|withheld', withstand: 'withstood|withstood',
};
const PLURALS = {
  aircraft: 'aircraft', analysis: 'analyses', antithesis: 'antitheses', apparatus: 'apparatuses / apparatus', auditorium: 'auditoriums / auditoria', aurora: 'auroras / aurorae', axis: 'axes', basis: 'bases',
  consortium: 'consortia / consortiums', cortex: 'cortices / cortexes', craftsman: 'craftsmen', crisis: 'crises', criterion: 'criteria', curriculum: 'curricula / curriculums', diagnosis: 'diagnoses', dwarf: 'dwarfs / dwarves',
  emphasis: 'emphases', equilibrium: 'equilibria / equilibriums', formula: 'formulas / formulae', fungus: 'fungi / funguses', headquarters: 'headquarters', hypothesis: 'hypotheses', index: 'indexes / indices', larva: 'larvae',
  means: 'means', metamorphosis: 'metamorphoses', minimum: 'minimums / minima', moratorium: 'moratoriums / moratoria', nebula: 'nebulae / nebulas', nemesis: 'nemeses', nobleman: 'noblemen', nucleus: 'nuclei',
  offspring: 'offspring', paralysis: 'paralyses', phenomenon: 'phenomena', plateau: 'plateaus / plateaux', radius: 'radii / radiuses', referendum: 'referendums / referenda', species: 'species', spectrum: 'spectra / spectrums',
  spokesperson: 'spokespeople / spokespersons', statesman: 'statesmen', stimulus: 'stimuli', supernova: 'supernovae / supernovas', synopsis: 'synopses', synthesis: 'syntheses', thesis: 'theses', virtuoso: 'virtuosos / virtuosi',
};
// 앱에 복수형으로 실린 단어: 단수형
const SINGULARS = { algae: 'alga', bacteria: 'bacterium', media: 'medium' };
// 뜻을 본 뒤에만 보여 주는 변화형 표시. 해당 없는 단어는 빈 문자열
function formsHtml(w) {
  const own = o => Object.prototype.hasOwnProperty.call(o, w), cell = (n, f) => `<span><small>${n}</small><b lang="en">${f}</b></span>`;
  const box = (title, cells) => `<div class="forms"><p>${title}</p><div>${cells}</div></div>`;
  if (own(VERBS)) { const [a, b] = VERBS[w].split('|'); return box('불규칙 동사', cell('원형', w) + cell('과거', a) + cell('과거분사', b)); }
  if (own(PLURALS)) return box(PLURALS[w] === w ? '단수와 복수가 같은 명사' : '불규칙 복수형', cell('단수', w) + cell('복수', PLURALS[w]));
  if (own(SINGULARS)) return box('이 단어가 복수형', cell('단수', SINGULARS[w]) + cell('복수', w));
  return '';
}
if (typeof module !== 'undefined') module.exports = { LEVELS, HOLD, MOVED, VERBS, PLURALS, SINGULARS, formsHtml, UNITS, WORDS, WORD, NEAR, POS, addWords, finishWords, wordPattern, distractors, koTokens };
