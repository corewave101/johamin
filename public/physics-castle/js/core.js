'use strict';
/* ═════════ 공통 도구 ═════════ */
const $ = id => document.getElementById(id);
const rad = d => d*Math.PI/180, cos2 = d => Math.cos(rad(d))**2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const copy = o => JSON.parse(JSON.stringify(o));
const rnd = a => a[Math.floor(Math.random()*a.length)];
const rint = (a, b) => a + Math.floor(Math.random()*(b - a + 1));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const r1 = v => Math.round(v*10)/10;
/* 조사: 앞말 끝 글자에 받침이 있으면 앞 것(이 · 을 · 은), 없으면 뒤 것(가 · 를 · 는) */
const josa = (w, a, b) => { const c = String(w).charCodeAt(String(w).length - 1) - 0xac00; return w + (c >= 0 && c <= 11171 && c % 28 ? a : b); };

/* ═════════ 광원 · 스펙트럼 ═════════ */
function normSpec(a){ const s = a.reduce((t, [, w]) => t + w, 0); return a.map(([n, w]) => [n, w/s]); }
function planck(T){ const o = []; for (let nm = 300; nm <= 2500; nm += 25) o.push([nm, 1/(Math.pow(nm, 5)*(Math.exp(1.4388e7/(nm*T)) - 1))]); return normSpec(o); }
const SPEC = {
  bulb: planck(2800),
  fluo: normSpec([[405,.04],[436,.1],[487,.06],[546,.28],[578,.07],[611,.3],[710,.15]]),
  led: normSpec([[450,.3], ...[500,525,550,575,600,625,650,675,700].map(nm => [nm, Math.exp(-(((nm - 575)/55)**2))*.16])]),
  uv: normSpec([[365,.85],[405,.15]]),
  disp: normSpec([[455,1],[535,1],[620,1]]),
};
const PIX = {w:{name:'흰 화면', nm:null}, r:{name:'빨강', nm:620, color:'#ff5a5a'}, g:{name:'초록', nm:535, color:'#5aff7a'}, b:{name:'파랑', nm:455, color:'#5a8cff'}};
/* 단위: 경통 · 렌즈는 cm, 전장은 m. 전류 mA · 전압 V · 저항 kΩ · 전력 mW */
/* 6.4 몸 전체 판정: 예전에는 급소(반지름 0.5 cm)에 들어간 빛만 쳤다 → 상이 크면 몬스터가 빛 속에 있어도 데미지가 0에 가까웠다.
   이제 빛이 적의 몸(반지름 rb cm, 아래 FOES)에 들어간 만큼 친다. 대신 금속의 양자 효율(광자 하나당 튀어나오는 전자 수)이
   실제처럼 아주 작다(ETA = 5×10⁻⁴: 광자 2000개에 전자 1개) → 광전류 I₀ = ETA · Σ P/E.
   BODY_REF: 설계 화면 · 교전 범위가 기준으로 쓰는 몸 반지름(젤리 · 슬라임).
   DMG_K: 기본 설계 · 적 · 거리 250곳의 중앙값이 예전과 같게 맞춘 값. LASER_MW: 레이저가 램프와 겨룰 수 있게 1200 mW 기준 */
const BODY_REF = 30, ETA = 5e-4, DMG_K = 2700, LASER_MW = 2800, LASER_WMIN = 1.0, LOSS = .03;
/* A: 가운데에서 나온 광선(높이 cm, 기울기), B: 광원 가장자리에서 나온 평행 광선 → 빔 반지름 = |A| + |B| */
const SOURCES = {
  bulb:{id:'bulb', name:'백열전등', price:10, draw:1.0, out:3400, pol:null, s:.5, div:.1, color:'#ffb35c', work:.5, sub:'연속 스펙트럼 · 대부분 적외선 · 밝지만 전기 많이'},
  fluo:{id:'fluo', name:'형광등', price:20, draw:.5, out:850, pol:null, s:.9, div:.12, color:'#dff1ff', work:.5, sub:'선 스펙트럼 · 관이 길어 상이 커요'},
  led:{id:'led', name:'백색 LED', price:35, draw:.3, out:400, pol:null, s:.15, div:.06, color:'#f2f5ff', work:.5, sub:'파란 빛 + 노란 형광 · 작은 칩'},
  uv:{id:'uv', name:'UV 블랙라이트', price:60, draw:.45, out:110, pol:null, s:.4, div:.08, color:'#b47cff', work:1, sub:'365 nm 자외선 · 어둡지만 진동수 높음'},
  disp:{id:'disp', name:'디스플레이', price:40, draw:.2, out:220, pol:90, s:.7, div:.1, color:'#9fc4ff', work:1, sub:'RGB 화소 · 이미 90° 편광된 빛'},
  laser:{id:'laser', name:'레이저', price:0, research:'laser', pol:0, r0:.8, th:.0004, color:null, work:2, sub:'단색 · 지향성 · 0° 편광'},
};
const LAMP_IDS = ['bulb', 'fluo', 'led', 'uv', 'disp'];
const MEDIA_LIST = [
  {id:'ruby',  name:'루비',        nm:694, price:15,  color:'#ff3b3b'},
  {id:'hene',  name:'헬륨-네온',   nm:633, price:30,  color:'#ff6a2a'},
  {id:'green', name:'Nd:YAG 녹색', nm:532, price:50,  color:'#4dff6a'},
  {id:'argon', name:'아르곤',      nm:488, price:90,  color:'#3fd0ff'},
  {id:'n2',    name:'질소 자외선', nm:337, price:160, color:'#b47cff'},
  {id:'krf',   name:'KrF 엑시머',  nm:248, price:260, color:'#e070ff', research:'krf'},
  {id:'arf',   name:'ArF 엑시머',  nm:193, price:400, color:'#ff70d0', research:'arf'},
];
const MEDIA = Object.fromEntries(MEDIA_LIST.map(m => [m.id, m]));
const PUMPS = [
  {lv:1, label:'펌핑 Ⅰ', g0:.15, price:20}, {lv:2, label:'펌핑 Ⅱ', g0:.25, price:50}, {lv:3, label:'펌핑 Ⅲ', g0:.35, price:100},
  {lv:4, label:'펌핑 Ⅳ', g0:.45, price:160, research:'pump4'}, {lv:5, label:'펌핑 Ⅴ', g0:.55, price:240, research:'pump5'},
];
const PRICE = {mirror:10, convex:30, concave:30, pol:20};
const BARRELS = [{L:20, price:0}, {L:40, price:15}, {L:80, price:40}, {L:120, price:70}, {L:160, price:110}];
const barrelPrice = L => L > 160 ? Math.round(110 + (L - 160)*.5) : (BARRELS.find(b => b.L === L) || BARRELS[0]).price;   // 160 cm 넘는 건 대형 포 경통
/* 몬스터 = 광전관에 물린 저항 R. W는 일함수 */
const FOES = {
  ag:{name:'산화세슘 젤리', short:'젤리', W:1.1, R:3,  color:'#ff9ad5', hp:40,  speed:4.6, reward:6,  wall:1, drop:3, rb:30},
  cs:{name:'세슘 슬라임',   short:'슬라임', W:2.1, R:4,  color:'#7be0c3', hp:60,  speed:5,   reward:8,  wall:1, drop:4, rb:30},
  na:{name:'나트륨 고블린', short:'고블린', W:2.3, R:6,  color:'#f2c14e', hp:90,  speed:6,   reward:11, wall:1, drop:5, rb:35},
  ca:{name:'칼슘 골렘',     short:'골렘', W:2.9, R:10, color:'#c9c4b8', hp:70,  speed:3,  reward:20, wall:3, drop:12, rb:60},
  kn:{name:'편광 기사',     short:'기사', W:2.3, R:6,  color:'#9db4ff', hp:110, speed:4.4,  reward:16, wall:2, drop:8, rb:40},
  /* 6.4 새 몬스터 · 몸 크기가 다르다: 작은 박쥐는 빛을 작게 모아야 다 맞고, 큰 거인은 저항이 커서 전압이 금방 막힌다 */
  bt:{name:'칼륨 박쥐',     short:'박쥐', W:2.3, R:5,  color:'#a88bff', hp:30,  speed:8,   reward:9,  wall:1, drop:3, rb:12, fly:true, unit:.5},
  /* 6.5 새 몬스터 · 한계 전압 말고 다른 특성
     ne 네온 정령(23번 에너지 준위): 몸의 두 준위 차가 1.96 eV → 그 근처(±0.045 eV) 광자만 흡수, 나머지 빛은 그냥 지나간다. 헬륨-네온 633 nm · 빨강 화소 620 nm가 맞음
     sp 분열 슬라임: 쓰러지면 꼬마 슬라임(sk) 둘로 갈라진다. 꼬마는 몸이 작아(12 cm) 빛을 작게 모아야 다 맞는다
     sh 그림자 도깨비: 어두워서 램프 빛이 닿는 곳(램프 탑 · 주인공 램프 25 m 안)이나 성벽 12 m 안에서만 보인다. 레이저는 가늘어서 주변을 못 비춘다 */
  ne:{name:'네온 정령',     short:'정령', W:1.6, R:6,  color:'#ff7a4a', hp:70,  speed:4.2, reward:18, wall:2, drop:0, rb:30, fly:true, line:1.96, band:.045},
  sp:{name:'분열 슬라임',   short:'분열', W:2.1, R:4,  color:'#5fe0b0', hp:70,  speed:3.6, reward:10, wall:2, drop:6, rb:40, split:'sk', unit:1.6},
  sk:{name:'꼬마 슬라임',   short:'꼬마', W:2.1, R:4,  color:'#8ff0c8', hp:21,  speed:6,   reward:4,  wall:1, drop:1, rb:12, mini:true},
  sh:{name:'그림자 도깨비', short:'그림자', W:2.3, R:6, color:'#4a4466', hp:80,  speed:5,   reward:16, wall:2, drop:6, rb:35, dark:true},
  /* qg 양자 유령(24번 이중 슬릿): 소굴의 두 문(슬릿)을 지나 물질파로 퍼져 온다. 평소엔 간섭무늬(밝은 줄 5개)로만 보이고 맞지 않는다.
     몇 초마다 한 줄에서 '관측'되어 잠깐 나타나는데, 줄을 고르는 확률이 밝기(확률 밀도 ρ)에 비례한다. 줄 간격 Δx = λL/d */
  qg:{name:'양자 유령',     short:'유령', W:2.0, R:5,  color:'#b8f0ff', hp:60,  speed:4,   reward:20, wall:2, drop:0, rb:30, fly:true, quantum:true},
  /* 6.6 보스(10밤마다): 그 집안의 왕. 몸이 크고 체력은 한 마리 몫(unit)만큼, 체력이 3/4 · 1/2 · 1/4이 될 때마다 졸개를 부른다 */
  Bs:{name:'슬라임 왕',     short:'슬라임 왕', W:2.1, R:4,  color:'#4fd6a0', hp:720,  speed:2.0, reward:160, wall:10, drop:30, rb:110, unit:12, boss:true, mini:true, base:'cs', summon:['cs', 3], scale:2.3, ch:1},
  Bk:{name:'편광 기사왕',   short:'기사왕',   W:2.3, R:6,  color:'#8fa8ff', hp:840,  speed:2.4, reward:220, wall:12, drop:30, rb:70,  unit:14, boss:true, mini:true, base:'kn', summon:['kn', 2], scale:1.9, ch:2, spin:40},
  Bg:{name:'골렘왕',        short:'골렘왕',   W:3.2, R:12, color:'#d8d0bc', hp:960,  speed:1.8, reward:300, wall:14, drop:30, rb:90,  unit:16, boss:true, mini:true, base:'ca', summon:['ca', 2], scale:1.9, ch:3},
  Bd:{name:'그림자 군주',   short:'군주',     W:2.3, R:8,  color:'#3a3355', hp:1080, speed:2.6, reward:380, wall:16, drop:30, rb:70,  unit:18, boss:true, mini:true, base:'sh', summon:['sh', 3], scale:1.9, ch:4, dark:true},
  Bq:{name:'유령왕',        short:'유령왕',   W:2.0, R:6,  color:'#a8ecff', hp:1200, speed:2.4, reward:460, wall:18, drop:30, rb:60,  unit:20, boss:true, mini:true, base:'qg', summon:['qg', 2], scale:1.9, ch:5, quantum:true, fly:true},
  /* 7.0 보스를 몬스터 종류만큼 (사용자: "보스 기존에 있던 몬스터 종만큼 늘리고"). 앞 다섯은 소굴 챕터를 열고, 뒤 여섯은 처음 잡으면 상금(prize) */
  Bn:{name:'고블린 대장',   short:'대장',     W:2.3, R:7,  color:'#e8b03a', hp:1320, speed:2.6, reward:520, wall:20, drop:30, rb:80,  unit:22, boss:true, mini:true, base:'na', summon:['na', 3], scale:1.9, dash:[6, 1.2, 3], prize:1500},
  Bb:{name:'박쥐 군주',     short:'박쥐 군주', W:2.3, R:5,  color:'#8f6cff', hp:1440, speed:3.6, reward:580, wall:18, drop:30, rb:28,  unit:24, boss:true, mini:true, base:'bt', summon:['bt', 4], scale:1.6, fly:true, prize:1800},
  Bp:{name:'분열 대왕',     short:'분열 대왕', W:2.1, R:4,  color:'#3fd0a0', hp:1560, speed:2.0, reward:640, wall:20, drop:30, rb:100, unit:26, boss:true, mini:true, base:'sp', summon:['sp', 2], scale:2.2, split:'sp', prize:2100},
  Be:{name:'네온 대정령',   short:'대정령',   W:1.6, R:7,  color:'#ff5a2a', hp:1680, speed:2.4, reward:700, wall:20, drop:30, rb:70,  unit:28, boss:true, mini:true, base:'ne', summon:['ne', 3], scale:1.9, fly:true, line:1.96, band:.045, prize:2400},
  Bt:{name:'거인왕',        short:'거인왕',   W:2.5, R:60, color:'#c8744a', hp:1800, speed:1.6, reward:780, wall:30, drop:30, rb:150, unit:30, boss:true, mini:true, base:'gt', summon:['gt', 1], scale:1.6, prize:2700},
  Ba:{name:'젤리 여왕',     short:'여왕',     W:1.1, R:3,  color:'#ff7ac8', hp:1920, speed:2.2, reward:860, wall:20, drop:30, rb:120, unit:32, boss:true, mini:true, base:'ag', summon:['ag', 5], scale:2.3, regen:.025, prize:3000},
  gt:{name:'바륨 거인',     short:'거인', W:2.5, R:40, color:'#d98c5f', hp:320, speed:2.2, reward:48, wall:5, drop:20, rb:90, unit:4.5},   /* unit: 웨이브 체력 예산에서 몇 마리 몫인지 */
};
const pumpOk = q => !q.research || G.research[q.research];
const mediumOk = m => !m.research || G.research[m.research];
const powerAt = (pump, R, loss = LOSS) => { const g0 = PUMPS[pump-1].g0, T = 1 - R; return g0 <= T + loss ? 0 : T*(g0/(T + loss) - 1); };
const srcOf = d => SOURCES[d.source || 'laser'];
const isLaser = d => (d.source || 'laser') === 'laser';
const barrelOf = d => d.barrel || 20;
function specOf(d){
  if (isLaser(d)) return [[MEDIA[d.medium].nm, 1]];
  if (d.source === 'disp' && d.pix && d.pix !== 'w') return [[PIX[d.pix].nm, 1]];
  return SPEC[d.source];
}
function capMult(){ const r = G.research; return r.ap2 ? 16 : r.ap1 ? 9 : r.doublet ? 6 : 4; }
function minWOf(d){ return isLaser(d) ? LASER_WMIN/Math.sqrt(capMult()/4) : 0; }
/* ═════════ 7.0 경통 구경 · 램프 크기 · 경통 벽 (사용자: "사람만 한 괴물한테 1 cm 전구는 이상함 · 전등을 크게 · 경통은 인치로 · 거울 또는 흡수")
   구경 inch: 경통 안지름(인치). 반지름 a = inch × 1.27 cm. 대장간은 20″까지(큰 건 연구), 그 위는 대형 무기 공방
   (7.0 사용자: "인치 두 배씩 키우자 2인치 넘 얇다" → 대장간 4 · 8 · 12 · 16 · 20″, 공방 32 · 48 · 80″, 기준도 4″로 옮겨서 같은 설계는 같은 세기)
   램프 반지름 ls: 0.2 cm ~ a. 빛 · 전기 모두 램프 넓이(ls²)에 비례
   램프는 사방(람베르트)으로 빛을 낸다 → 첫 렌즈(없으면 경통 출구, 거리 x₁)가 받는 몫 = sin²θ, tanθ = a/x₁
     → 렌즈를 램프에 붙일수록 많이 모으지만, 상이 커진다(배율 = 상 거리/x₁). 멀리서 몸에 맞는 빛은 결국 구경 넓이에 비례(휘도 보존)
   기준(LS_REF = 2.54 cm 램프, 4″, 렌즈 80 cm)에서 예전 광출력 out · 전기 draw와 같다
   흡수 벽: 뒤쪽 렌즈 · 출구에서 벽(반지름 a)을 넘는 광선은 사라진다 (lampBundle 다각형)
   거울 벽: 벽에 닿은 빛이 튕겨 살아남는다(한 번에 R_WALL). 튕긴 빛은 비스듬해서 넓게 퍼지는 '번진 빛'(halo)이 된다 (렌즈 뒤에서 벽에 닿은 몫도)
     k번 튕기는 기울기 구간: (2k − 1)a/x₁ ~ (2k + 1)a/x₁ */
const INCH_CM = 2.54, LS_REF = 2.54, U_REF = 5.08/80, LS_MIN = .2, R_WALL = .9, INCH_V = 2;   // INCH_V: 구경을 두 배로 바꾼 저장 판
const FORGE_INCH = [{in:4, price:0}, {in:8, price:20}, {in:12, price:45, research:'doublet'}, {in:16, price:80, research:'ap1'}, {in:20, price:120, research:'ap2'}];
const SIEGE_INCH = [{in:32, price:260}, {in:48, price:480}, {in:80, price:900}];
const WALLS = {black:{name:'흡수 경통', price:0, sub:'벽에 닿은 빛은 사라져요'}, mirror:{name:'거울 경통', price:35, sub:'벽에서 튕겨 살아남지만 비스듬히 퍼져요'}};
const inchOf = d => d.inch || 4;
const inchOk = q => !q.research || G.research[q.research];
const maxForgeInch = () => Math.max(...FORGE_INCH.filter(inchOk).map(q => q.in));
const apR = d => inchOf(d)*INCH_CM/2;
const lampR = d => clamp(d.ls ?? LS_REF, LS_MIN, apR(d));
const wallOf = d => d.wall === 'mirror' ? 'mirror' : 'black';
const gAcc = u => u*u/(1 + u*u);   // sin²θ (tanθ = u)
/* 7.0 램프에 붙이는 집광 부품 (사용자: "거울 각도 조정 부품, 집광 렌즈 그런 거 전구에 붙여서 50도 빛 같은 거 모으게")
   반사갓: 램프 둘레 45°~90°로 나가는 빛을 거울(R)로 앞으로 꺾는다. 45° 안쪽 빛은 그대로 넓게 나간다(번진 빛)
   집광 렌즈: 램프 바로 앞 큰 비구면 렌즈가 50° 안쪽 빛을 받아 앞으로 모은다(투과 T)
   둘 다 출구(입구 반지름 r꼴)에서 반지름 rc · 퍼짐 기울기 uₒ인 빛 다발을 낸다. 에텐듀(빛 다발의 넓이 × 각) 보존: rc · uₒ = 램프 반지름 × sinθ꼴
   → 입구를 넓게 하면 덜 퍼지지만, 빛이 램프보다 더 밝아지지는 않는다(먼 적에는 여전히 구경이 정한다) */
const CONDS = {
  refl:{name:'반사갓', price:30, frac:(1 - Math.sin(rad(45))**2)*.9, sinC:1, spill:Math.sin(rad(45))**2, depth:.8},
  asph:{name:'집광 렌즈', price:45, frac:Math.sin(rad(50))**2*.92, sinC:Math.sin(rad(50)), spill:0, depth:.9},
};
const COND_FIT = 1.15;   // 집광 부품 입구는 램프 반지름의 1.15배 이상이어야 램프를 감쌀 수 있다
const condFits = d => apR(d) >= COND_FIT*lampR(d);
const condOf = d => (!isLaser(d) && d.cond && condFits(d) && CONDS[d.cond]) || null;   // 7.0: 램프가 경통만큼 크면 부품이 안 들어감
const condR = d => { const a = apR(d), ls = lampR(d); return clamp(d.cr ?? Math.max(ls*1.5, a*.8), Math.min(a, ls*COND_FIT), a); };   // 입구 반지름 (램프의 1.15배 이상 · 경통 이하)
/* 7.0 램프는 경통 안에 들어 있다 (사용자: "램프를 경통 안에다 집어넣어주셈"). 광학 0 cm = 램프 가운데(필라멘트 · 칩 면).
   램프 앞면 lampFront · 뒷면 lampBack (cm): 백열 = 구 반지름, 형광 = 눕힌 관 반지름(0.225 r), LED류 = 돔 반지름 · 칩 뒤 기판 0.4 cm. 경통은 뒷면 뒤에서 닫힌다 */
const lampFront = d => isLaser(d) ? 0 : d.source === 'fluo' ? .225*lampR(d) : lampR(d);
const lampBack = d => isLaser(d) ? 0 : d.source === 'bulb' ? lampR(d) : d.source === 'fluo' ? .225*lampR(d) : .4;
const condZ = d => condOf(d) ? +Math.max(condR(d)*condOf(d).depth, lampFront(d) + .25*condR(d)).toFixed(2) : 0;   // 부품 출구 = 다발이 시작하는 곳 (cm, 램프 앞면보다 앞)
const firstLensX = d => { const z0 = condZ(d), e = d.els.find(q => q.type !== 'pol' && q.x > z0); return e ? e.x : barrelOf(d); };
/* 램프 광학: 모은 빛(core) · 번진 빛(halo) · 시작 광선 */
function lampOptics(d){
  const s = srcOf(d), a = apR(d), ls = lampR(d), x1 = Math.max(1, firstLensX(d)), u = a/x1;
  const base = s.out*(ls/LS_REF)**2/gAcc(U_REF)*(d.source === 'disp' && d.pix && d.pix !== 'w' ? 1/3 : 1)*(d.rad || 1);   // rad: 아크등처럼 휘도가 큰 램프
  let halo = 0, hu2 = 0; const C = condOf(d);
  if (C){   // 집광 부품: 모은 빛 = base × frac. 반사갓의 45° 안쪽 빛 · 집광 렌즈가 못 받은 빛은 거울 벽이면 튕겨서 번진 빛, 흡수 벽이면 사라진다
    const z0 = condZ(d), rc = condR(d), uo = ls*C.sinC/rc, lost = C.spill + (1 - C.sinC**2);
    let hu = 1, ud = a/Math.max(1, barrelOf(d) - z0);
    if (wallOf(d) === 'mirror') halo = base*lost*R_WALL;
    else if (C.spill){ halo = base*Math.min(C.spill, gAcc(ud)); hu = ud; }   // 흡수 벽: 반사갓 안쪽 빛 중 출구까지 곧장 가는 것만
    return {core:base*C.frac, halo, hu:halo > 0 ? hu : 0, u:uo, a, ls, x1, cond:C, rc, uo, z0, base};
  }
  if (wallOf(d) === 'mirror') for (let k = 1; k < 80; k++){ const r = R_WALL**k; if (r < 1e-3) break; const u0 = (2*k - 1)*u, u1 = (2*k + 1)*u, dp = base*r*(gAcc(u1) - gAcc(u0)); halo += dp; hu2 += dp*(k*2*u)**2; }
  return {core:base*gAcc(u), halo, hu:halo > 0 ? Math.sqrt(hu2/halo) : 0, u, a, ls, x1, base};
}
/* 레이저 시작 광선 두 개 (cm · 기울기): A = 허리 반지름 r0에서 평행, B = 가운데에서 발산각 th. 빔 반지름 ≈ |A| + |B| */
function rayStart(d){ const s = srcOf(d); if (isLaser(d)) return {ay:s.r0, au:0, by:0, bu:s.th}; const o = lampOptics(d); return {ay:0, au:o.u, by:o.ls, bu:-o.ls/o.x1}; }
/* ═════════ 7.0 램프 빛 다발 = 지나가는 광선 전부 (근축 · 식으로만)
   광선 하나 = 램프 면에서 (높이 y₀, 기울기 u₀). |y₀| ≤ 램프 반지름. 렌즈 · 출구 면마다 높이 y = m₀y₀ + m₁u₀ (전달 행렬)
   경통 벽(반지름 a)을 넘는 광선은 흡수 → 렌즈 면 · 출구 면에서 |y| ≤ a인 광선만 산다 (면 사이는 직선이라 면에서만 재면 된다)
   → (y₀, u₀) 평면에서 지나가는 광선 = 볼록 다각형. 어느 거리든 빔 반지름 = 다각형 꼭짓점 광선 높이의 최댓값 (정확)
   첫 렌즈(없으면 출구)까지만 따진 다각형 P₁ 대비 넓이 비 = 한 단면의 통과율 → 원통이라 제곱 = 뒤쪽에서 벽에 먹힌 뒤 남는 몫(vig) */
function lampMats(d){
  const z0 = condZ(d), B = barrelOf(d), els = d.els.filter(e => e.type !== 'pol' && e.x > z0 && e.x <= B).slice().sort((p, q) => p.x - q.x), planes = [];
  let M = [1, 0, 0, 1], pos = z0;   // 집광 부품이 있으면 그 출구(z0)에서 시작
  const go = L => { M = [M[0] + L*M[2], M[1] + L*M[3], M[2], M[3]]; };
  for (const e of els){ go(e.x - pos); pos = e.x; planes.push({x:e.x, m:M.slice()}); const p = e.type === 'convex' ? -1/e.f : 1/e.f; M = [M[0], M[1], M[2] + p*M[0], M[3] + p*M[1]]; }
  go(B - pos); planes.push({x:B, m:M.slice(), exit:true});
  return {planes, exit:M, B};
}
function clipHalf(poly, ky, ku, c){
  const out = [];
  for (let i = 0; i < poly.length; i++){ const P = poly[i], Q = poly[(i + 1)%poly.length], fp = ky*P[0] + ku*P[1] - c, fq = ky*Q[0] + ku*Q[1] - c;
    if (fp <= 0) out.push(P); if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)){ const t = fp/(fp - fq); out.push([P[0] + t*(Q[0] - P[0]), P[1] + t*(Q[1] - P[1])]); } }
  return out;
}
const clipPlane = (poly, m, a) => clipHalf(clipHalf(poly, m[0], m[1], a), -m[0], -m[1], a);
const polyArea = p => Math.abs(p.reduce((s, P, i) => { const Q = p[(i + 1)%p.length]; return s + P[0]*Q[1] - Q[0]*P[1]; }, 0))/2;
const bundleCache = new Map();
function lampBundle(d){
  const a = apR(d), ls = lampR(d), C = condOf(d), key = `${ls}|${a}|${barrelOf(d)}|${wallOf(d)}|${d.cond || ''}${C ? condR(d) : ''}|${d.els.map(e => `${e.type}${e.x}:${e.f}`).join(',')}`;
  const hit = bundleCache.get(key); if (hit) return hit;
  const {planes, exit, B} = lampMats(d), z0 = condZ(d), x1 = Math.max(1, planes[0].x);
  let P1, from;
  if (C){ const rc = condR(d), uo = ls*C.sinC/rc; P1 = [[-rc, -uo], [rc, -uo], [rc, uo], [-rc, uo]]; from = 0; }   // 부품 출구의 빛 다발 = 상자 (반지름 rc · 기울기 ±uₒ)
  else { const U = (a + ls)/x1*1.001; P1 = clipPlane([[-ls, -U], [ls, -U], [ls, U], [-ls, U]], planes[0].m, a); from = 1; }
  let P = P1; for (const pl of planes.slice(from)) if (P.length) P = clipPlane(P, pl.m, a);
  const A1 = polyArea(P1), vig = A1 > 0 ? (polyArea(P)/A1)**2 : 0;
  const ex = v => ({y:exit[0]*v[0] + exit[1]*v[1], u:exit[2]*v[0] + exit[3]*v[1]});
  const out = {P, P1, vig, exitV:P.map(ex), spillU:Math.max(0, ...P1.map(v => Math.abs(ex(v).u))), planes, exit, B, a, ls, x1, z0, from};
  if (bundleCache.size > 300) bundleCache.clear(); bundleCache.set(key, out);
  return out;
}
/* 램프 면에서 z(cm)까지 전달 행렬 (경통 밖은 출구 행렬 + 직진) */
function lampMatAt(d, z){
  const b = lampBundle(d); if (z >= b.B){ const L = z - b.B, M = b.exit; return [M[0] + L*M[2], M[1] + L*M[3], M[2], M[3]]; }
  let M = [1, 0, 0, 1], pos = b.z0; if (z <= b.z0) return M;
  for (const e of d.els.filter(e => e.type !== 'pol' && e.x > b.z0 && e.x < z).sort((p, q) => p.x - q.x)){ const L = e.x - pos; M = [M[0] + L*M[2], M[1] + L*M[3], M[2], M[3]]; pos = e.x; const p = e.type === 'convex' ? -1/e.f : 1/e.f; M = [M[0], M[1], M[2] + p*M[0], M[3] + p*M[1]]; }
  const L = z - pos; return [M[0] + L*M[2], M[1] + L*M[3], M[2], M[3]];
}
/* 램프가 낸 빛 중 경통 안 z까지 벽에 안 먹히고 온 몫 (렌즈와 상관없이 · 그림용). 점광원 람베르트: 각 θ 안의 몫 = sin²θ
   흡수 벽: tanθ = a/z 안쪽만 남는다. 거울 벽: 벽에 k번 튕긴 빛은 R_WALL^k만큼 남는다 (lampOptics의 halo와 같은 식) */
function lampReach(d, z){
  const u = apR(d)/Math.max(z, 1e-6); let F = gAcc(u);
  if (wallOf(d) === 'mirror') for (let k = 1; k < 80; k++){ const r = R_WALL**k; if (r < 1e-3) break; F += r*(gAcc((2*k + 1)*u) - gAcc((2*k - 1)*u)); }
  return F;
}
/* 경통 안 z에서 실제로 있는 빛 (그림용): 첫 렌즈로 들어간 광선 중 z까지 벽에 안 닿은 것
   w = 그 광선들의 높이 최댓값(경통 반지름 이하), f = 첫 렌즈로 들어간 빛 중 남은 몫 (넓이 비²) */
function lampSlice(d, z){
  const b = lampBundle(d);
  if (z >= b.B) return {w:lampW(d, z), f:b.vig};
  let P = b.P1; const A1 = polyArea(b.P1);
  if (b.from === 0 && z <= b.z0) return {w:condR(d), f:1};   // 집광 부품 안
  if (z > (b.from ? b.planes[0].x : b.z0)){ for (const pl of b.planes.slice(b.from)) if (pl.x < z && P.length) P = clipPlane(P, pl.m, b.a); if (P.length) P = clipPlane(P, lampMatAt(d, z), b.a); }
  const M = lampMatAt(d, z);
  return {w:P.reduce((w, v) => Math.max(w, Math.abs(M[0]*v[0] + M[1]*v[1])), 0), f:A1 > 0 ? (polyArea(P)/A1)**2 : 0};
}
/* 몸(반지름 rb)에 닿는 몫: 지나가는 광선 다각형 중 z에서 |y| ≤ rb인 광선의 넓이 비 → 원통이라 제곱 (빔이 고르게 퍼졌다고 치는 (rb/w)²보다 정확, 휘도 보존을 지킨다) */
function lampOnBody(d, z, rb){
  const b = lampBundle(d), A = polyArea(b.P); if (!(A > 0)) return 0;
  const Q = clipPlane(b.P, lampMatAt(d, z), rb); return Q.length ? Math.min(1, (polyArea(Q)/A)**2) : 0;
}
/* z에서 빔 반지름 = 지나가는 광선(다각형 꼭짓점) 높이의 최댓값 */
function lampW(d, z){ const b = lampBundle(d), M = lampMatAt(d, z); return b.P.reduce((w, v) => Math.max(w, Math.abs(M[0]*v[0] + M[1]*v[1])), 0); }
/* 경통 밖에서 빔이 가장 가는 곳(허리 · 초점): 반지름은 꼭짓점 광선들의 |y + uL| 최댓값 = L에 대해 아래로 볼록 → 삼분 탐색 */
function lampWaist(d){
  const b = lampBundle(d), V = b.exitV; if (!V.length) return {z:b.B, w:0};
  const f = L => V.reduce((w, v) => Math.max(w, Math.abs(v.y + v.u*L)), 0);
  let lo = 0, hi = 1e6; for (let k = 0; k < 120; k++){ const m1 = lo + (hi - lo)/3, m2 = hi - (hi - lo)/3; if (f(m1) <= f(m2)) hi = m2; else lo = m1; }
  return {z:b.B + lo, w:f(lo)};
}
/* 광선 하나 따라가기 (그림용): 램프 면 앞뒤 z₀(cm, 램프 표면은 0보다 뒤일 수 있음)에서 높이 y₀ · 기울기 u로 출발
   경통 입구(z = 0)부터 벽(|y| = a): 흡수 벽이면 거기서 끝, 거울 벽이면 튕긴다. 렌즈에서 u += −y/f (볼록) · +y/f (오목). 반환 점: [[z, y], …] (cm) */
function traceRay(d, z0, y0, u, zEnd){
  const b = lampBundle(d), a = b.a, mir = wallOf(d) === 'mirror', B = b.B, els = d.els.filter(e => e.type !== 'pol' && e.x <= B).sort((p, q) => p.x - q.x);
  let y = y0, z = z0, alive = true, bounce = 0; const pts = [[z, y]];
  if (z < 0){ y += u*(0 - z); z = 0; pts.push([0, y]); if (Math.abs(y) > a*(1 + 1e-6)) return {pts, alive:false}; }
  const run = zTo => {
    while (alive && z < zTo - 1e-9){
      const yE = y + u*(zTo - z);
      if (Math.abs(yE) <= a*(1 + 1e-6)){ y = yE; z = zTo; pts.push([z, y]); break; }
      const zw = z + (Math.sign(u)*a - y)/u; pts.push([zw, Math.sign(u)*a]);
      if (!mir || ++bounce > 40){ alive = false; break; }
      y = Math.sign(u)*a; z = zw; u = -u;
    }
  };
  for (const e of els){ if (e.x < z) continue; run(e.x); if (!alive) break; u += (e.type === 'convex' ? -1 : 1)*y/e.f; }
  if (alive){ run(B); if (alive && zEnd > B) pts.push([zEnd, y + u*(zEnd - B)]); }
  return {pts, alive};
}
/* 대표 광선 3개: 램프 가운데 → 첫 렌즈 위 · 아래 테두리, 램프 위 끝 → 첫 렌즈 가운데 */
/* 대형 무기(6.4): 같은 경통 N개를 한 포가에 묶는다(mods, 경통마다 광원 하나 — 한 경통에 N개면 휘도 보존을 어긴다) → 광출력 N배 · 전기 N배 */
const modsOf = d => d.mods || 1;
function srcPower(d){ if (isLaser(d)) return modsOf(d)*(d.medium && d.pump ? powerAt(d.pump, d.R, d.loss ?? LOSS)*LASER_MW : 0); const o = lampOptics(d); return modsOf(d)*(o.core + o.halo); }
function drawOf(d){ if (d.special === 'rail') return 0; return modsOf(d)*(isLaser(d) ? .4 + .2*d.pump + (MEDIA[d.medium] && MEDIA[d.medium].research ? .3 : 0) : srcOf(d).draw*(lampR(d)/LS_REF)**2); }
function beamColor(d){ if (isLaser(d)) return MEDIA[d.medium].color; if (d.source === 'disp' && d.pix && d.pix !== 'w') return PIX[d.pix].color; return srcOf(d).color; }
function withPol(els, theta){ if (theta == null) return els; let done = false; return els.map(e => (!done && e.type === 'pol') ? (done = true, Object.assign({}, e, {theta})) : e); }
const fmtF = f => f >= 1000 ? `${+(f/100).toFixed(2)} m` : `${+f.toFixed(1)} cm`;
const fmtLen = cm => Math.abs(cm) >= 100 ? `${+(cm/100).toFixed(2)} m` : `${+cm.toFixed(1)} cm`;
/* 광선 추적: 경통 0 cm = 광원(램프) 또는 출력 거울(레이저). 거리는 m로 받아 cm로 계산 */
function traceD(d, distM, polTheta){
  const s = srcOf(d), els = withPol(d.els, polTheta), dist = distM*100, lam = !isLaser(d);
  let pos = 0, pol = s.pol, t = 1;
  for (const e of els){ if (e.x >= dist) break; if (e.type === 'pol'){ t *= pol == null ? .5 : cos2(e.theta - pol); pol = e.theta; } }
  if (lam){
    // 램프: 지나가는 광선 다각형으로 빔 반지름 · 벽에 먹힌 몫을 정확히 (근축)
    const o = lampOptics(d), b = lampBundle(d), B = b.B, a = b.a, mir = wallOf(d) === 'mirror';
    const w = lampW(d, dist), vig = b.vig;
    // 거울 벽: 다각형 밖으로 밀려난 빛(1 − vig)도 한 번 튕겨(R_WALL) 번진 빛에 더한다
    const spill = mir ? o.core*(1 - vig)*R_WALL : 0, halo = o.halo + spill;
    const hu = halo > 0 ? Math.sqrt((o.halo*o.hu**2 + spill*b.spillU**2)/halo) : 0;
    const hw = halo > 0 ? a + hu*Math.max(0, dist - B) : 0;
    // 벽에 튕긴 빛이 적에게 닿으려면, 적이 경통 안을 들여다볼 때 벽에 비친 램프 상이 출구 안에 보여야 한다.
    // k번째 거울상은 램프에서 2ak 옆 → 보이는 조건 2ak/z < a/(z − B) → k < z/(2(z − B)). 적이 경통 길이보다 멀면 거의 안 보인다(휘도 보존)
    const De = dist - B, hv = De <= 0 ? 1 : clamp(dist/(2*De) - .5, 0, 1);
    return {w, t, pol, vig, core:o.core*vig, halo, hw, hv};
  }
  let {ay, au, by, bu} = rayStart(d);
  for (const e of els){
    if (e.x >= dist) break;
    const L = e.x - pos; ay += au*L; by += bu*L; pos = e.x;
    if (e.type === 'convex'){ au -= ay/e.f; bu -= by/e.f; }
    else if (e.type === 'concave'){ au += ay/e.f; bu += by/e.f; }
  }
  const L = dist - pos; ay += au*L; by += bu*L;
  return {w:Math.abs(ay) + Math.abs(by), t, pol, vig:1, core:null, halo:0, hw:0};
}
/* 여러 파장 광전관 + 저항 R (적의 몸 = 금속판, 적의 저항 R)
   전자가 R에 흐르면 R 양 끝에 u = I·R가 생기고, 이 u가 광전관에 역전압으로 걸린다.
   한 파장의 전류 = I₀ · panelFrac(u, Kmax)  (평행판 · 운동 에너지 고르게 · cos θ 분포 → 1 − w + w ln w, w = eu/Kmax)
   → u = R · Σ I₀ · panelFrac(u, Kmax)인 u를 이분법으로 찾는다 (왼쪽은 u가 커질수록 줄고, 오른쪽은 늘어서 답이 하나)
   sat: 전류가 다 흘렀다면 u가 정지 전압을 넘었을 상황 → 전압이 막혀요(짧은 파장이 필요)
   (예전 식: 정지 전압이 u보다 큰 빛만 통째로 더함 → 계단) */
function solveCircuit(lines, R){
  lines = lines.filter(l => l.V > 0 && l.I > 0);
  if (!lines.length) return {u:0, I:0, Itot:0, sat:false, V0:0};
  const Itot = lines.reduce((s, l) => s + l.I, 0), V0 = Math.max(...lines.map(l => l.V));
  const Iat = u => lines.reduce((s, l) => s + l.I*panelFrac(u, l.V), 0);
  let lo = 0, hi = V0;
  for (let k = 0; k < 48; k++){ const m = (lo + hi)/2; if (R*Iat(m) > m) lo = m; else hi = m; }
  const u = (lo + hi)/2;
  return {u, I:Iat(u), Itot, sat:R*Itot >= V0, V0};
}
/* 소굴 유물(챕터 우두머리 보상): 하나에 모든 데미지 +6% */
const relicMul = () => 1 + .06*((G && G.dg && G.dg.relics) || []).length;
const kindScale = d => (d.kind === 'weapon' ? weaponScale() : d.kind === 'soldier' ? soldierScale() : 1)*(G && G.sites && G.sites.scoutDay === G.wave && G.mode === 'wave' ? SCOUT_BUFF : 1)*relicMul();
/* 성벽에 올리는 것: 탑 · 대형 무기 */
const isMount = d => d.kind === 'tower' || d.kind === 'siege';
function hitD(d, foe, dist, armor, polTheta, scaleOverride){
  const p = srcPower(d), zero = why => ({v:0, why, w:1, I:0, V0:0, u:0, sat:false, Ph:0, frac:0, t:0});
  if (!p) return zero('발진 안 함');
  const tr = traceD(d, Math.max(.01, dist), polTheta);
  let sp = specOf(d), abs = 1;
  // 흡수선이 있는 몸(정령): 준위 차 근처 광자만 흡수, 나머지는 그냥 지나간다
  if (foe.line){ sp = sp.map(([nm, w]) => [nm, Math.abs(1240/nm - foe.line) <= foe.band ? w : 0]); abs = sp.reduce((s, q) => s + q[1], 0); if (abs <= 0) return Object.assign(zero('흡수선 밖'), {w:tr.w, abs:0}); }
  if (!sp.some(([nm, w]) => w > 0 && 1240/nm > foe.W)) return Object.assign(zero('E < W'), {w:tr.w});
  let t = tr.t; if (armor != null) t *= tr.pol == null ? .5 : cos2(tr.pol - armor);
  if (t < .005) return Object.assign(zero('편광 차단'), {w:tr.w});
  const rb = foe.rb || BODY_REF, fc = tr.core == null ? Math.min(1, (rb/Math.max(tr.w, minWOf(d)))**2) : lampOnBody(d, Math.max(.01, dist)*100, rb);
  // 램프: 모은 빛(경통에 걸린 만큼 빼고) × 몸에 든 몫 + 번진 빛 × 몸에 든 몫
  const Ph = tr.core == null ? p*t*fc : modsOf(d)*t*(tr.core*fc + (tr.halo ? tr.halo*tr.hv*Math.min(1, (rb/tr.hw)**2) : 0)), frac = p > 0 ? Ph/(p*Math.max(t, 1e-9)) : 0;
  const c = solveCircuit(sp.map(([nm, w]) => { const E = 1240/nm; return {I:ETA*Ph*w/E, V:E - foe.W}; }), foe.R);
  const P = c.u*c.u/foe.R, scale = scaleOverride ?? kindScale(d);
  return {v:DMG_K*P*scale, why:'', w:tr.w, I:c.I, Itot:c.Itot, V0:c.V0, u:c.u, sat:c.sat, P, Ph, frac, t, scale, rb, abs};
}
/* ═════════ 7.0 대형 무기 공방 · 특수 무기 (사용자: "빛의 레일건(50000G), 형광등 통나무(5000G) 등등 창의적인 무기") ═════════
   형광등 통나무: 형광등 40개를 통나무처럼 묶어 켜고 성벽에서 굴려 보낸다(사용자: "통나무가 구르면서 앞에 있는 놈들 전부 빛을 쫙"). 굴러가는 동안 사방으로 빛을 낸다(렌즈 없음).
               적 몸에 닿는 빛 = 전체 × πrb² ÷ 4πD² (역제곱 법칙, D = 통나무까지 거리) → 지나가는 길 둘레 적 전부를 한꺼번에. 구르는 속도 v = ωr
   회전 등대: 진짜 등대처럼 램프 하나를 1등급 프레넬 렌즈 4면(한 면 1.84 m = 72″, 초점 거리 92 cm)이 둘러싸고 통째로 돈다.
              램프는 사방으로 빛을 내니 면마다 자기 몫을 모아 빔 4개가 된다(휘도 보존: 빔 하나의 세기 = 램프 휘도 × 렌즈 넓이).
              빔이 지나갈 때만 맞는다 → 평균 = 최대 × 면 수 × (빔 폭 ÷ 한 바퀴 360°). 램프는 제논 아크등(필라멘트보다 휘도 4배, rad)
   빛의 레일건: 태양광 배터리(광전지로 모은 전기)를 콘덴서에 모았다가 레일에 흘린다. 레일 전류 I가 자기장 B 안에서 받는 힘 F = BIL로
               탄을 쏜다(운동 에너지 = 효율 × 전기 에너지). 빛이 아니라 탄이라 일함수와 상관없이 줄 선 적을 다 꿰뚫는다 */
const SPECIALS = {
  log:{name:'형광등 통나무', price:5000, work:2, tubes:40, rings:[1, 6, 13, 20], range:25, speed:8, roll:60, reload:6, icon:'🪵', sub:'형광등 40개 통나무를 굴려 보내요 · 굴러가며 둘레 적 전부를 역제곱으로'},
  house:{name:'회전 등대', price:3000, work:3, period:4, panels:4, f:92, inch:72, ls:7, rad:4, range:70, icon:'🗼', sub:'램프 하나 + 1.84 m 프레넬 렌즈 4면이 돌아요 · 빔 4개가 한 바퀴 쓸어요'},
  rail:{name:'빛의 레일건', price:50000, work:6, shot:120, rate:80, eff:.35, mass:2, B:5, gap:.2, len:4, lane:.9, perDmg:100, icon:'⚡', sub:'태양광 배터리 → 콘덴서 → F = BIL로 탄을 쏴요 · 일함수 무시 · 일렬 관통'},
};
function specialDesign(k){
  const S = SPECIALS[k];
  if (k === 'log') return {kind:'siege', special:k, name:S.name, source:'fluo', barrel:20, inch:4, ls:LS_REF, wall:'black', els:[], mods:S.tubes};
  if (k === 'house') return {kind:'siege', special:k, name:S.name, source:'bulb', barrel:S.f + 1, inch:S.inch, ls:S.ls, rad:S.rad, wall:'black', els:[{type:'convex', x:S.f, f:S.f}], mods:1};   // 렌즈 면 하나(초점에 램프 → 거의 나란한 빔)
  return {kind:'siege', special:k, name:S.name, source:'bulb', barrel:400, inch:4, ls:LS_REF, wall:'black', els:[], mods:1};
}
/* 빛 Ph(mW)가 몸에 들어갔을 때 광전 회로 → 데미지 (hitD 뒤쪽과 같은 계산) */
function photoDamage(d, foe, Ph, scale){
  let sp = specOf(d);
  if (foe.line){ sp = sp.map(([nm, w]) => [nm, Math.abs(1240/nm - foe.line) <= foe.band ? w : 0]); if (sp.reduce((s, q) => s + q[1], 0) <= 0) return {v:0, why:'흡수선 밖', Ph:0}; }
  if (!sp.some(([nm, w]) => w > 0 && 1240/nm > foe.W)) return {v:0, why:'E < W', Ph:0};
  const c = solveCircuit(sp.map(([nm, w]) => { const E = 1240/nm; return {I:ETA*Ph*w/E, V:E - foe.W}; }), foe.R);
  const P = c.u*c.u/foe.R; return {v:DMG_K*P*(scale ?? kindScale(d)), why:'', Ph, sat:c.sat, u:c.u, V0:c.V0, P};
}
/* 형광등 통나무: 관 하나가 내는 빛 전체(앞뒤 양쪽) × 관 수 × 몸 넓이 비 */
function logLight(d){ const s = srcOf(d); return SPECIALS.log.tubes*2*s.out*(lampR(d)/LS_REF)**2/gAcc(LOG_U); }   // 관 하나 빛 전체 (기준을 4″로 옮기기 전 값 그대로)
const LOG_U = 2.54/80;
function hitIso(d, foe, dist, scale){
  const D = Math.max(50, dist*100), rb = foe.rb || BODY_REF, Ph = logLight(d)*Math.min(1, rb*rb/(4*D*D));
  return Object.assign(photoDamage(d, foe, Ph, scale), {w:D});
}
/* 회전 등대: 빔 하나가 적을 지나가는 시간 몫 = 2(빔 반지름 + 몸 반지름) ÷ (2π × 거리), 면이 4개라 한 바퀴에 4번 */
const houseDuty = (d, dist, rb) => Math.min(1, SPECIALS.house.panels*2*(traceD(d, dist).w + rb)/(2*Math.PI*dist*100));
/* 레일건 한 발: 전기 E(⚡ = kJ로 셈) × 효율 → 운동 에너지 → 속도 · 필요한 전류 */
function railShot(){
  const R = SPECIALS.rail, KE = R.shot*1000*R.eff, v = Math.sqrt(2*KE/R.mass), F = KE/R.len, I = F/(R.B*R.gap);
  return {KE, v, F, I, dmg:KE/R.perDmg};   // 운동 에너지 100 J = 데미지 1
}
const fracAt = (d, dist, rb = BODY_REF) => { const tr = traceD(d, Math.max(.01, dist)); const fc = tr.core == null ? Math.min(1, (rb/Math.max(tr.w, minWOf(d)))**2) : lampOnBody(d, Math.max(.01, dist)*100, rb);
  if (tr.core == null) return fc; const p = (tr.core/Math.max(tr.vig, 1e-9)) + tr.halo; return p > 0 ? (tr.core*fc + (tr.halo ? tr.halo*tr.hv*Math.min(1, (rb/tr.hw)**2) : 0))/p : 0; };
/* 정예는 몸이 1.45배 */
const ELITE_FOES = {};
const foeOf = e => !e.elite ? FOES[e.type] : (ELITE_FOES[e.type] = ELITE_FOES[e.type] || Object.assign({}, FOES[e.type], {rb:FOES[e.type].rb*1.45}));
function band(d){ let mx = 0; const f = []; for (let m = 1; m <= 100; m++){ f[m] = fracAt(d, m); mx = Math.max(mx, f[m]); } let lo = null, hi = null; for (let m = 1; m <= 100; m++) if (f[m] >= mx/2){ if (lo == null) lo = m; hi = m; } return lo == null ? null : [lo, hi]; }
const inchPrice = d => ([...FORGE_INCH, ...SIEGE_INCH].find(q => q.in === inchOf(d)) || {price:0}).price;
function costOf(d){ if (d.special && SPECIALS[d.special]) return SPECIALS[d.special].price; let c = (isLaser(d) ? MEDIA[d.medium].price + PUMPS[d.pump-1].price + PRICE.mirror : srcOf(d).price) + barrelPrice(barrelOf(d)) + inchPrice(d) + (wallOf(d) === 'mirror' ? WALLS.mirror.price : 0) + (condOf(d) ? condOf(d).price : 0); for (const e of d.els) c += PRICE[e.type]; return c; }
function workOf(d){ if (d.special && SPECIALS[d.special]) return SPECIALS[d.special].work; return srcOf(d).work + .5*d.els.length + (barrelOf(d) >= 120 ? .5 : 0) + (inchOf(d) >= 12 ? .5 : 0); }
function formula(d){
  const parts = isLaser(d) ? [`${MEDIA[d.medium].name} ${MEDIA[d.medium].nm}nm`, PUMPS[d.pump-1].label, `R ${Math.round(d.R*100)}%`] : [srcOf(d).name + (d.source === 'disp' && d.pix && d.pix !== 'w' ? `(${PIX[d.pix].name})` : '')];
  parts.push(`경통 ${barrelOf(d)}cm · ${inchOf(d)}″${wallOf(d) === 'mirror' ? ' 거울' : ''}`);
  if (!isLaser(d)) parts[0] += ` r${+lampR(d).toFixed(1)}cm`;
  if (condOf(d)) parts[0] += ` + ${condOf(d).name} r${+condR(d).toFixed(1)}cm`;
  for (const e of d.els) parts.push(e.type === 'pol' ? `편광 ${e.theta}°@${e.x}cm` : `${e.type === 'convex' ? '볼록' : '오목'} f${fmtF(e.f).replace(' ', '')}@${e.x}cm`);
  return parts.join(' ─ ');
}
const hasPol = d => d.els.some(e => e.type === 'pol');
const firstPol = d => (d.els.find(e => e.type === 'pol') || {}).theta;
const needsLaser = d => isLaser(d) && (!G.research.laser || (MEDIA[d.medium] && !mediumOk(MEDIA[d.medium])));
/* 렌즈 하나로 광원의 상을 bM m(광원 기준)에 맺는 초점 거리 */
const lensFor = (a, totalM) => { const b = totalM*100 - a; return r1(a*b/(a + b)); };

/* ═════════ 설계도 기본값 ═════════ */
const PRESETS = [
  {id:'bulbT', kind:'tower', name:'백열 탐조등', source:'bulb', barrel:80, els:[{type:'convex', x:78, f:lensFor(78, 15)}]},
  {id:'fluoT', kind:'tower', name:'형광 산광등', source:'fluo', barrel:40, els:[{type:'convex', x:38, f:lensFor(38, 8)}]},
  {id:'ledT',  kind:'tower', name:'LED 집광등',  source:'led',  barrel:80, els:[{type:'convex', x:78, f:lensFor(78, 30)}]},
  {id:'uvT',   kind:'tower', name:'블랙라이트 등', source:'uv', barrel:80, els:[{type:'convex', x:78, f:lensFor(78, 15)}]},
  {id:'dispT', kind:'tower', name:'디스플레이 조명', source:'disp', pix:'w', barrel:80, els:[{type:'convex', x:78, f:lensFor(78, 15)}]},
  {id:'focus', kind:'tower', name:'청색 집속포', source:'laser', medium:'argon', pump:2, R:.92, barrel:40, els:[{type:'convex', x:10, f:2990}]},
  {id:'uv',    kind:'tower', name:'자외선 직사포', source:'laser', medium:'n2', pump:3, R:.90, barrel:20, els:[]},
  {id:'lantern', kind:'weapon', name:'LED 랜턴', source:'led', barrel:40, els:[{type:'convex', x:38, f:lensFor(38, 10)}]},
  {id:'torch', kind:'weapon', name:'손전등', source:'bulb', barrel:20, els:[{type:'convex', x:18, f:lensFor(18, 8)}]},
];
const SOLDIER_GUN = {id:'sgun', kind:'soldier', name:'LED 소총', source:'led', barrel:40, els:[{type:'convex', x:38, f:lensFor(38, 9)}]};

/* ═════════ 업그레이드 ═════════ */
/* 6.5 상한 늘림 (사용자: "최대 웨이브에 맞게 업그레이드 상한도") — 보스 다섯이 50밤까지 나오니 60밤 근처까지 올릴 거리가 있게 */
const UPG = {
  panels:  {b:'solar', req:'A', name:'태양광 패널 추가', max:21, cost:l => panelCost(l), eff:l => `패널 ${panelsAt(l)}장 → ${panelsAt(l + 1)}장`},   // 7.0 값 = 패널 수 × 장당 값(패널 수에 일차) → 마지막 한 장 5,000G (사용자)
  battery: {b:'solar', req:'C', name:'배터리 용량', max:20, cost:l => batteryCost(l), eff:l => `${batteryAt(l).toLocaleString()} → ${batteryAt(l + 1).toLocaleString()} ⚡`},   // 7.0 사용자: "전기 한도 더더더더더더" · 값은 이차함수
  slots:   {b:'craft', name:'제작 칸', max:3, cost:l => 160*(l + 1), eff:l => `${1+l}칸 → ${2+l}칸`},
  speed:   {b:'craft', name:'제작 속도', max:5, cost:l => 130*(l + 1), eff:l => `밤마다 작업량 ${CRAFT_SPD[l]} → ${CRAFT_SPD[l+1]}`},
  lowPower:{b:'craft', req:'sensor', name:'자동 조준 절전', max:4, cost:l => 100*(l + 1), eff:l => `유지비 ${autoUpkeep(l).toFixed(2)} → ${autoUpkeep(l+1).toFixed(2)} ⚡/초`},
  sAcc:    {b:'train', name:'쫄병 조준 훈련', max:6, cost:l => 70*(l + 1), eff:l => `조준 ${Math.round((.4 + .1*l)*100)}% → ${Math.round((.5 + .1*l)*100)}%`},
  sHp:     {b:'train', name:'쫄병 체력 훈련', max:15, cost:l => 60*(l + 1), eff:l => `체력 ${8 + 3*l} → ${11 + 3*l}`},
  sPow:    {b:'train', name:'쫄병 사격 훈련', max:15, cost:l => 80*(l + 1), eff:l => `무기 배율 ×${(.5 + .1*l).toFixed(1)} → ×${(.6 + .1*l).toFixed(1)}`},
  barracks:{b:'train', name:'병영 늘리기', max:6, cost:l => 120*(l + 1), eff:l => `정원 ${3 + 2*l} → ${5 + 2*l}명`},
  hHp:     {b:'train', name:'주인공 체력', max:15, cost:l => 60*(l + 1), eff:l => `토벌 체력 ${12 + 5*l} → ${17 + 5*l}`},
  hPow:    {b:'train', name:'주인공 사격', max:15, cost:l => 70*(l + 1), eff:l => `무기 배율 ×${(.8*(1 + .25*l)).toFixed(2)} → ×${(.8*(1 + .25*(l+1))).toFixed(2)}`},
  hSpd:    {b:'train', name:'주인공 달리기', max:8, cost:l => 50*(l + 1), eff:l => `속도 +${12*l}% → +${12*(l+1)}%`},
  wallHp:  {b:'wall', name:'성벽 보강', max:15, cost:l => 100*(l + 1), eff:l => `성벽 ${30 + 10*l} → ${40 + 10*l}`},
};
const CRAFT_SPD = [1, 1.5, 2, 3, 4, 5];   // 6.5 상한 늘림(60밤까지 가니까)
const up = id => G.up[id] || 0;
const panelsAt = l => 3 + l;   // 한 단계에 한 장 (사용자: "비용이 그런식으로 증가해야지" → 늘어나는 건 비용, 패널은 그대로 한 장씩)
const panelsN = () => panelsAt(up('panels'));
/* ═════════ 광전 패널 (22번): 금속판 → 광전자 → 검출판. 충전 전압 U에서 전류 = 각 파장 광전류 × panelFrac (아래) ═════════ */
const SUN = (() => { const o = []; for (let nm = 300; nm <= 2500; nm += 5) o.push([nm, 1/(Math.pow(nm, 5)*(Math.exp(1.4388e7/(nm*5800)) - 1))]); return normSpec(o); })();
const METALS = {
  na:{name:'나트륨', W:2.3, color:'#f2c14e', need:0},
  cs:{name:'세슘', W:2.1, color:'#7be0c3', need:12},
  ag:{name:'산화세슘', W:1.1, color:'#ff9ad5', need:25},
  ca:{name:'칼슘', W:2.9, color:'#c9c4b8', need:null},
};
const DROP_METAL = {ag:'ag', cs:'cs', na:'na', kn:'na', ca:'ca', sp:'cs', sk:'cs', sh:'na', Bs:'cs', Bk:'na', Bg:'ca', Bd:'na'};
/* 목록에 보이는 몬스터(꼬마 슬라임처럼 갈라져서만 나오는 건 뺀다) */
const foeEntries = () => Object.entries(FOES).filter(([, f]) => !f.mini);
const SHADOW_NEAR = 12, LAMP_LIGHT = 25;
/* 양자 유령의 간섭무늬: 밝은 줄 k = −2…2, 위치 x = k·Δx (성 가운데가 0), 밝기 ρ ∝ cos²(무늬) × 한 슬릿 회절 봉우리 → 가운데가 제일 밝다 */
const QG_DX = 7, QG_RHO = [.12, .62, 1, .62, .12], QG_SPREAD = 2.4, QG_SHOW = 1.6;
const qgPick = r => { const t = QG_RHO.reduce((a, b) => a + b, 0); let x = r*t; for (let k = 0; k < 5; k++){ if ((x -= QG_RHO[k]) <= 0) return k - 2; } return 2; };   // 박쥐(칼륨) · 거인(바륨)은 패널 금속이 아니라 골드만
const PANEL_K = 1280, PN_U = .55, PN_EG = 1.1;
/* 금속판 패널 한 장 = 평행판 광전관. 충전 전압 U를 거슬러 반대쪽 판에 닿은 전자만 충전한다.
   전자: 운동 에너지 0 ~ Kmax(= E − W)에 고르게, 방향 cos θ 분포. 평행판에서는 판에 수직인 운동 에너지 K cos²θ ≥ eU여야 닿는다
   → 한 파장의 전류 비율 = 1 − w + w ln w  (w = eU/Kmax; 실험실 광전관 식 labFrac에서 k = 1인 경우)
   (예전 식은 정지 전압이 U보다 큰 빛만 통째로 더해서 그래프가 5 nm 간격 계단이었다)
   PANEL_KM: 나트륨 패널이 기본 충전 전압 0.5 V에서 예전(0.3 V, 계단 식)과 같은 하루 충전량이 되게 맞춘 값 */
const PANEL_KM = 7646, U_DEFAULT = .5;
const panelFrac = (U, Km) => U <= 0 ? 1 : U >= Km ? 0 : (w => 1 - w + w*Math.log(w))(U/Km);
const labOk = k => !!(G.lab && G.lab[k]);
function sunLines(W, sc = 1){ return SUN.filter(([nm]) => 1240/nm > W).map(([nm, w]) => ({I:sc*w/(1240/nm), V:1240/nm - W, nm})); }
const currentAt = (L, U) => L.reduce((s, l) => s + l.I*panelFrac(U, l.V), 0);
const chargeU = () => labOk('cond') ? G.chargeU : U_DEFAULT;
function panelPower(metal = G.panelMetal, U = chargeU()){
  if (labOk('pn')) return PANEL_K*PN_U*SUN.filter(([nm]) => 1240/nm > PN_EG).reduce((s, [nm, w]) => s + w/(1240/nm), 0);
  return PANEL_KM*U*currentAt(sunLines(METALS[metal].W), U);
}
function bestU(metal = G.panelMetal){ let b = 0, bu = 0; for (let U = 0; U <= 3.2; U += .01){ const p = panelPower(metal, U); if (p > b){ b = p; bu = U; } } return {U:bu, P:b}; }
const DAY_CHARGE = 5;   // 7.1 하루 충전 5배 (사용자: "하루 전력 생산 지금의 5배")
const dayCharge = () => DAY_CHARGE*panelsN()*panelPower();   // 충전량 ∝ 패널 수
const batteryAt = l => 2000 + 1000*l + 100*l*(l + 1);   // 7.0.1 단계마다 +1,200 · +1,400 · … · +5,000 (사용자: "1200 1400 이렇게 100씩더") → 20단계 64,000 ⚡
/* 값: 마지막 한 번이 5,000G가 되게 맞춘 이차함수 (사용자: "마지막 장 사는 게 5000g 되도록 · 배터리도")
   패널 = 지금 패널 수 n × 장당 값, 장당 값은 3장일 때 20G에서 23장(마지막 구매)일 때 5000/23G까지 일차로 */
const PANEL_LAST = 20, BAT_LAST = 19;
const panelCost = l => { const n = panelsAt(l), n0 = panelsAt(0), n1 = panelsAt(PANEL_LAST), u = 20 + (5000/n1 - 20)*(n - n0)/(n1 - n0); return Math.round(n*u/5)*5; };
const batteryCost = l => Math.round((80 + 30*l + (5000 - 80 - 30*BAT_LAST)*(l/BAT_LAST)**2)/5)*5;
const batteryCap = () => batteryAt(up('battery'));
const craftSlots = () => 1 + up('slots');
const craftSpeed = () => CRAFT_SPD[up('speed')];
function autoUpkeep(l = up('lowPower')){ return .25*(1 - .2*l); }
const soldierAcc = () => .4 + .1*up('sAcc');
const soldierHpMax = () => 8 + 3*up('sHp');
const soldierScale = () => .5 + .1*up('sPow');
const soldierMax = () => 3 + 2*up('barracks');
const recruitCost = () => 40 + 15*G.soldiers.length;
const heroHpMax = () => 12 + 5*up('hHp');
function weaponScale(){ return .8*(1 + .25*up('hPow')); }
const heroSpeed = () => 1 + .12*up('hSpd');
const wallMax = () => 30 + 10*up('wallHp');
const AUTO_PRICE = 40;
/* ═════════ 지도 터 (6.4): 대형 무기 공방 · 서쪽 호수 · 동쪽 바위산 ═════════ */
const SIEGE_BUILD = 400, SIEGE_MODS = [2, 3, 4], SIEGE_FEE = 120, SCOUT_BUFF = 1.1;
function siegeDesign(base, n){ const d = copy(base); delete d.id; d.kind = 'siege'; d.mods = n; d.base = base.id; d.name = `대형 ${base.name} ×${n}`; return d; }
/* 7.0 큰 구경 포: 탑 설계를 k = 새 구경/원래 구경 배로 키운다 (경통 길이 · 렌즈 위치 · 램프 반지름 ×k, 렌즈는 원래 상 거리에 다시 초점).
   다 키우면 받는 각(a/x₁)과 상 크기는 그대로, 빛은 k²배 → 램프 k²개를 묶은 것과 같다. 경통은 SIEGE_LMAX에서 멈춘다(그만큼 렌즈가 램프에 가까워져 더 모으지만 상이 커짐) */
const SIEGE_LMAX = 600;
const SIEGE_LAMP = {base:{t:'그대로', f:k => 1}, mid:{t:'중간', f:k => Math.sqrt(k)}, max:{t:'최대', f:k => k}};
function siegeBig(base, inch, lamp = 'mid'){
  const d = copy(base); delete d.id; d.kind = 'siege'; d.mods = 1; d.base = base.id; d.inch = inch;
  const k = inch/inchOf(base), L0 = barrelOf(base), L = Math.min(SIEGE_LMAX, Math.round(L0*k)), sx = L/L0;
  d.barrel = L; d.ls = Math.min(lampR(base)*(SIEGE_LAMP[lamp] || SIEGE_LAMP.mid).f(k), inch*INCH_CM/2); d.slamp = lamp;
  if (condOf(base)) d.cr = Math.min(condR(base)*k, inch*INCH_CM/2);   // 집광 부품 입구도 같이 키운다
  let first = true;
  d.els = base.els.map(e => { const x = clamp(Math.round(e.x*sx), 1, L - 1); if (e.type === 'pol') return Object.assign({}, e, {x});
    const lead = first; first = false;
    const b = lead && e.type === 'convex' && e.f < e.x ? 1/(1/e.f - 1/e.x) : Infinity;   // 첫 볼록렌즈가 맺던 상 거리(실상)
    const f = isFinite(b) ? 1/(1/x + 1/b) : e.f*sx; return Object.assign({}, e, {x, f:r1(f)}); });
  d.name = `${inch}″ ${base.name} 포`; return d;
}
const siegeBigCost = (base, inch, lamp) => costOf(siegeBig(base, inch, lamp)) + SIEGE_FEE;
const siegeBigWork = (base, inch) => workOf(base)*(1 + inch/32);
const siegeCost = (base, n) => costOf(base)*n + SIEGE_FEE*(n - 1);
const siegeWork = (base, n) => workOf(base)*(1 + .5*(n - 1));
const FLOOR_COST = {3:250, 2:450, 1:700};

/* ═════════ 웨이브 밸런스 (무리함수: 초반에 빨리, 뒤로 갈수록 완만하게) ═════════ */
const sq = n => Math.sqrt(Math.max(0, n - 1));
/* ═════════ 웨이브 곡선 (7.0.1 · 사용자가 만든 곡선) ═════════
   x = n − 1 (밤 1 → x = 0):  총 체력 B(n) = 10 + 0.1x·ln(1 + x)² + 0.1x·(sin x + 1)   (슬라임 한 마리 = 1)
   1밤 10 · 10밤 ≈ 16 · 20밤 ≈ 29 · 30밤 ≈ 45 · 60밤 ≈ 119 · 100밤 ≈ 220 · 200밤 ≈ 600
   sin x 때문에 쉬운 밤 · 센 밤이 약 6밤 주기로 번갈아 온다(뒤로 갈수록 출렁임도 커진다)
   마리 수와 한 마리 체력은 같이 큰다: 한 마리 배율 √(B/10), 마리 수 ≈ 10·√(B/10)
   보스는 이 예산 밖에서 따로(BOSS_MUL) · 밤마다 테마 · 5밤마다 정예(체력 ×4, 몸 ×1.45) ═════════ */
const WAVE_CAP = 40, ELITE_HP = 4;
/* 7.1 50밤 뒤로는 밤마다 ×1.01 (사용자: "1.01에 루트") — 번 돈이 쌓여 화력이 다항식 곡선을 언젠가 넘어서니, 끝에는 지수로 벽을 둔다 */
const WAVE_TAIL = 1.01, WAVE_TAIL_FROM = 50;
const waveB = n => { const x = Math.max(0, n - 1), l = Math.log(1 + x); return (10 + .1*x*l*l + .1*x*(Math.sin(x) + 1))*WAVE_TAIL**Math.max(0, n - WAVE_TAIL_FROM); };
const hpBase = n => Math.sqrt(waveB(n)/10);   // 한 마리 체력 배율(마리 수 나누기용)
const BOSS_MUL = n => .6*(1 + .5*sq(n));   // 보스 체력 배율(웨이브 곡선과 따로): 10밤 1.5 · 20밤 1.9 · 30밤 2.3
const eliteCount = n => n % 5 === 0 && n % 10 !== 0 ? Math.min(3, 1 + Math.floor(n/20)) : 0;   // 5 · 15 · 25…밤에 1마리, 20밤부터 2 · 40밤부터 3 (10의 배수는 보스 밤)
/* 6.6 새 몬스터는 5밤마다 하나씩 (사용자: "너무 붙어서 나온다") · 첫 밤엔 젤리 · 슬라임 둘, 그다음 6 · 11 · 16 …밤
   10밤마다 보스가 오고, 보스는 그 전에 나온 몬스터 집안의 왕이다 → 잡으면 소굴 던전에 그 테마 챕터가 열린다 */
const FOE_FROM = {ag:1, cs:1, na:6, kn:11, ca:16, bt:21, sh:26, sp:31, ne:36, qg:41, gt:46};   // 5밤 간격 · 보스 밤(10의 배수)과 겹치지 않게 6 · 11 · 16 …
const FOE_TIP = {
  ag:'젤리 · 일함수가 아주 작아(1.1 eV) 빨간빛 · 적외선도 통해요', cs:'슬라임 · 세슘(2.1 eV)', na:'고블린 · 나트륨(2.3 eV) · 몽둥이로 성벽을 쳐요',
  kn:'편광 기사 · 방패가 편광판이라 투과축과 수직인 빛은 막혀요', ca:'칼슘 골렘 · 일함수가 커서(2.9 eV) 보라 · 자외선만 통해요', bt:'칼륨 박쥐 · 작고 빨라요 · 빛을 작게 모아야 다 맞아요',
  sh:'그림자 도깨비 · 램프 빛(25 m) 안에서만 보여요 · 레이저는 주변을 못 비춰요', sp:'분열 슬라임 · 쓰러지면 꼬마 둘로 갈라져요', ne:'네온 정령 · 1.96 eV 근처 광자만 흡수 · 헬륨-네온 · 빨강 화소',
  qg:'양자 유령 · 간섭무늬 밝은 줄에서만 나타나요 · 경로 측정기를 켜면 두 줄로', gt:'바륨 거인 · 저항이 커서 전압이 금방 막혀요 · 진동수 높은 빛'};
const WAVE_THEMES = {
  mix:{name:'섞여서', w:{}},
  jelly:{name:'젤리 떼', w:{ag:3, cs:2}, count:1.25},
  bat:{name:'박쥐 떼', w:{bt:4}, count:1.3, main:'bt'},
  knight:{name:'기사 행진', w:{kn:3}, main:'kn'},
  golem:{name:'골렘 습격', w:{ca:3}, count:.6, main:'ca'},
  giant:{name:'거인 행진', w:{gt:12}, count:.45, main:'gt'},   // 거인은 한 마리가 4.5마리 몫이라 마리 수를 줄인다
  shadow:{name:'그림자 습격', w:{sh:4}, main:'sh'},
  split:{name:'분열 떼', w:{sp:4}, count:.8, main:'sp'},
  spirit:{name:'정령 무리', w:{ne:4}, main:'ne'},
  ghost:{name:'유령 행렬', w:{qg:4}, main:'qg'},
};
const THEME_CYCLE = ['jelly', 'bat', 'knight', 'golem', 'shadow', 'split', 'spirit', 'giant', 'ghost', 'mix'];
/* 테마는 그 몬스터가 나온 뒤에만. 새 몬스터가 처음 나오는 밤과 보스 밤은 섞여서 */
function waveTheme(n){ if (n < 4 || n % 10 === 0 || Object.values(FOE_FROM).includes(n)) return 'mix'; const t = THEME_CYCLE[(n - 4) % THEME_CYCLE.length], m = WAVE_THEMES[t].main; return !m || n > FOE_FROM[m] ? t : 'mix'; }
/* 몬스터 가중치(나온 뒤부터) */
const WAVE_W = {ag:n => Math.max(.15, 1 - .25*sq(n)), cs:() => .9, na:n => .6 + .05*sq(n), kn:n => .3 + .05*sq(n), ca:n => .15 + .05*sq(n), bt:n => .3 + .04*sq(n),
  sh:n => .25 + .03*sq(n), sp:n => .3 + .03*sq(n), ne:n => .2 + .03*sq(n), qg:n => .15 + .03*sq(n), gt:n => .05 + .02*sq(n)};
/* ── 보스: 10밤마다. 아직 못 잡은 보스 중 첫째가 온다(잡을 때까지 10밤마다 다시). 다 잡으면 차례로 돈다 ── */
const BOSS_ORDER = ['Bs', 'Bk', 'Bg', 'Bd', 'Bq', 'Bn', 'Bb', 'Bp', 'Be', 'Bt', 'Ba'];   // 앞 다섯 = 소굴 1~5장. 그다음 60 · 70 · … · 110밤 (잡을 때까지 10밤마다 다시)
function bossFor(n){
  if (n % 10 !== 0) return null;
  const ok = BOSS_ORDER.filter(b => n > FOE_FROM[FOES[b].base]);
  const left = ok.filter(b => !((G && G.bosses) || {})[b]);
  return left[0] || ok[(n/10 - 1) % ok.length] || null;
}
const baseSize = n => clamp(Math.round(waveB(n)/hpBase(n)*(WAVE_THEMES[waveTheme(n)].count || 1)) - eliteCount(n), 3, WAVE_CAP);
/* ── 7.0 이상한 밤(창발 웨이브, 사용자: "슬라임 한 웨이브에 400마리 몰려온다던지"): 가끔 한 종류가 떼로 온다.
   총 체력은 그 밤 예산 × hp(조금 더 셈), 마리 수는 정해진 만큼(상한 무시) → 한 마리는 아주 약하다. 넓게 · 여럿을 맞히는 무기가 빛을 본다.
   어느 밤이 이상한 밤인지는 밤 번호로 정해진다(미리보기 · 다시 하기에서 같게). 보스 · 정예 · 새 몬스터 밤은 빼고, 8밤부터 약 20% */
const WAVE_EVENTS = {
  flood:{name:'슬라임 대홍수', type:'cs', count:400, from:8, gap:.1, hp:1.4, tip:'약한 슬라임 400마리가 몰려와요 · 넓게 비추는 빛이 좋아요'},
  rain:{name:'젤리 비', type:'ag', count:300, from:12, gap:.09, hp:1.3, tip:'젤리 300마리 · 일함수가 작아서 어떤 빛이든 통해요'},
  swarm:{name:'박쥐 폭풍', type:'bt', count:200, from:FOE_FROM.bt + 4, gap:.1, hp:1.4, tip:'작고 빠른 박쥐 200마리 · 빛을 작게 모아야 다 맞아요'},
  charge:{name:'기사단 돌격', type:'kn', count:80, from:FOE_FROM.kn + 4, gap:.25, hp:1.4, tip:'방패 각도가 제각각인 기사 80명 · 편광된 빛은 cos²로 깎여요'},
  titans:{name:'거인의 밤', type:'gt', count:8, from:FOE_FROM.gt + 4, gap:3, hp:1.5, tip:'바륨 거인 8명이 줄지어 와요 · 진동수 높은 빛으로'},
  // 사용자 아이디어: "한마리만 조지기, 보름달"
  lone:{name:'외톨이 왕', lone:true, count:1, from:15, gap:1, hp:1.5, spd:.6, tip:'그 밤 체력을 전부 가진 한 마리가 천천히 와요 · 넓게 뿌리지 말고 한 점에 모아요'},
  moon:{name:'보름달', moon:true, from:8, hp:1, spd:1.5, pay:1.3, tip:'달빛에 들떠서 모든 적이 1.5배 빨라요 · 달빛으로 패널은 거의 안 차요(햇빛의 약 40만분의 1)'},
};
const LONE_PICK = ['gt', 'ca', 'kn', 'na', 'cs'];   // 외톨이 왕: 이미 나온 몬스터 중 큰 놈
const loneType = n => LONE_PICK.find(k => FOE_FROM[k] <= n) || 'cs';
const hash32 = n => { let x = Math.imul(n | 0, 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return x >>> 0; };
function waveEvent(n){
  if (n < 8 || n % 5 === 0 || Object.values(FOE_FROM).includes(n) || hash32(n) % 100 >= 20) return null;
  const ok = Object.keys(WAVE_EVENTS).filter(k => n >= WAVE_EVENTS[k].from);
  return ok.length ? ok[hash32(n + 977) % ok.length] : null;
}
const waveSize = n => { const e = waveEvent(n); return e && WAVE_EVENTS[e].count ? WAVE_EVENTS[e].count : baseSize(n); };
const spawnGap = n => { const e = waveEvent(n); return e && WAVE_EVENTS[e].gap ? WAVE_EVENTS[e].gap : Math.max(.5, 1.1 - .04*sq(n)); };
const eventSpd = n => { const e = waveEvent(n); return e && WAVE_EVENTS[e].spd && !WAVE_EVENTS[e].lone ? WAVE_EVENTS[e].spd : 1; };   // 밤 전체 속도 배율(보름달)
/* 이상한 밤 한 마리 상금 배율: 그 밤 전체 상금이 보통 밤의 2배쯤 되게 */
const eventPay = n => { const e = waveEvent(n); if (!e) return 1; const E = WAVE_EVENTS[e]; if (E.pay) return E.pay; const t = E.lone ? loneType(n) : E.type; return 2*baseSize(n)/(E.count*(FOES[t].unit || 1)); };
/* 한 마리 체력 배율(보상 계산용 어림값) = 총 체력 ÷ (마리 수 + 정예 몫). 정예 한 마리는 보통 ELITE_HP마리 몫 */
const hpMul = n => waveB(n)/(baseSize(n) + ELITE_HP*eliteCount(n));   // (상금 계산용이라 이상한 밤도 보통 밤 기준)
/* 실제 밤의 체력 배율: 뽑힌 몬스터들의 몫(unit · 정예 ×ELITE_HP · 보스는 자기 unit)을 다 더해서 총 체력이 꼭 B(n)이 되게 */
const unitOf = q => (FOES[q.type].unit || 1)*(q.elite ? ELITE_HP : 1);
const waveHpMul = (list, n) => waveB(n)*(waveEvent(n) ? WAVE_EVENTS[waveEvent(n)].hp : 1)/Math.max(1e-9, list.reduce((s, q) => s + (q.boss ? 0 : unitOf(q)), 0));   // 보스는 빼고(보스는 BOSS_MUL)
const spdMul = n => 1 + .04*sq(n);
/* 7.1 수입은 그 밤 총 체력의 √에 비례 (사용자: "루트"): 한 밤 상금 ∝ 마리 몫 × rm ∝ √(B/10)
   (예전 hpMul^0.9는 수입 ∝ B^0.95라서 모은 돈 = 체력의 합만큼 쌓여 화력이 곡선을 이겼다) */
const rewardMul = n => hpMul(n)*Math.sqrt(10/waveB(n));
function waveList(n){
  const ev = waveEvent(n);
  if (ev && WAVE_EVENTS[ev].lone){ const t = loneType(n); return [{type:t, armor:t === 'kn' ? rnd([0, 45, 90, 135]) : null, lone:true}]; }
  if (ev && WAVE_EVENTS[ev].type){ const E = WAVE_EVENTS[ev]; return Array.from({length:E.count}, () => ({type:E.type, armor:E.type === 'kn' ? rnd([0, 45, 90, 135]) : null})); }
  const count = waveSize(n), th = WAVE_THEMES[waveTheme(n)], out = [];
  for (let i = 0; i < count; i++){
    const w = Object.keys(WAVE_W).filter(k => n >= FOE_FROM[k]).map(k => [k, WAVE_W[k](n)]);
    for (const q of w) if (th.w[q[0]]) q[1] *= th.w[q[0]] + 1;   // 테마 몬스터가 더 자주
    const tot = w.reduce((t, [, x]) => t + x, 0); let r = Math.random()*tot, type = w[0][0];
    for (const [k, x] of w){ if ((r -= x) <= 0){ type = k; break; } }
    const armor = type === 'kn' ? (n < FOE_FROM.kn + 5 ? 90 : rnd([0, 45, 90, 90, 135])) : null;
    out.push({type, armor});
  }
  // 정예: 그 밤의 가장 센 종류로, 웨이브 뒤쪽에 섞는다
  const strong = n >= FOE_FROM.ca ? 'ca' : n >= FOE_FROM.kn ? 'kn' : n >= FOE_FROM.na ? 'na' : 'cs';
  for (let i = 0; i < eliteCount(n); i++) out.splice(Math.round(out.length*(.55 + .4*Math.random())), 0, {type:strong, armor:strong === 'kn' ? 90 : null, elite:true});
  // 보스: 맨 뒤에
  const B = bossFor(n); if (B) out.push({type:B, armor:FOES[B].base === 'kn' ? 0 : null, boss:true});
  return out;
}
function waveSummary(n){
  const ev = waveEvent(n); if (ev){ const E = WAVE_EVENTS[ev]; return `⚠ 이상한 밤 · ${E.name} · ${E.tip}`; }
  const have = Object.keys(FOE_FROM).filter(k => n >= FOE_FROM[k]).map(k => FOES[k].short);
  const th = waveTheme(n), ec = eliteCount(n), B = bossFor(n), fresh = Object.keys(FOE_FROM).filter(k => FOE_FROM[k] === n).map(k => FOES[k].short);
  return `약 ${waveSize(n)}마리${B ? ` · 보스 ${FOES[B].name}` : ''}${fresh.length ? ` · 새 몬스터 ${fresh.join(' · ')}` : ''}${th !== 'mix' ? ` · ${WAVE_THEMES[th].name}` : ''}${ec ? ` · 정예 ${ec}` : ''} · ${have.join(' · ')}${n >= FOE_FROM.kn + 5 ? ' · 기사 갑옷 각도 섞임' : ''}`;
}

/* ═════════ 교전 범위 모듈 (6.4): 연구 → 탑마다 구매. Ⅰ 수동 [최소–최대 m] · Ⅱ 설계 반값 폭 구간 자동 · Ⅲ 효율 문턱 ═════════ */
const RANGE_PRICE = 60, EFF_MIN = .35;
function rangeOf(T){
  if (!T || !T.rng) return [0, 100];
  if (T.rng.auto && G.research.range2){ const b = band(T.design); return b ? [Math.max(0, b[0] - 2), Math.min(100, b[1] + 2)] : [0, 100]; }
  return [T.rng.min, T.rng.max];
}
const peakCache = new WeakMap();
function peakV(d, type, armor){
  let m = peakCache.get(d); if (!m){ m = {}; peakCache.set(d, m); }
  const k = `${type}|${armor}`; if (m[k] != null) return m[k];
  let best = 0; for (let x = 1; x <= 100; x += 3) best = Math.max(best, hitD(d, FOES[type], x, armor, null).v);
  return (m[k] = best);
}

/* ═════════ 상태 ═════════ */
function setDefaults(){ return {stick:'fixed', side:'left', size:'m', autoClose:true, hard:false, dmgText:true, sens:'m', gfx:'auto'}; }
function loadSettings(){ try { return Object.assign(setDefaults(), JSON.parse(localStorage.getItem('johamin-castle-settings') || '{}')); } catch(e){ return setDefaults(); } }
function saveSettings(){ try { localStorage.setItem('johamin-castle-settings', JSON.stringify(G.settings)); } catch(e){} }
function loadBest(){ try { return Object.assign({wave:0, dps:0, sortie:0}, JSON.parse(localStorage.getItem('johamin-castle-best') || '{}')); } catch(e){ return {wave:0, dps:0, sortie:0}; } }
function saveBest(){ try { localStorage.setItem('johamin-castle-best', JSON.stringify(G.best)); } catch(e){} }
let G, F, bestDirty = false, nextUid = 1;
function newGame(){
  G = {
    mode:'map', wave:1, gold:400, wallHp:30,
    designs:copy(PRESETS), weapon:copy(PRESETS.find(p => p.id === 'lantern')), nextDesign:1, inchV:INCH_V,
    inventory:[], craft:[], soldiers:[], nextSoldier:1,
    energy:100, research:{}, up:{}, floors:{4:true}, laserExam:false, exams:{},
    sel:null, placeView:'follow', building:null, dept:'design',
    hero:{x:0, floor:4, route:[], climb:null, yaw:0},
    view:'third', aim:null, aimHeld:false, ride:null,
    enemies:[], queue:[], spawnT:0, kills:0, total:0, waveGold:0,
    sortie:null, sortieUsed:false, sortieResult:null, floats:[], anim:null,
    learn:true, ptype:0, solved:{}, winOpen:true, showSettings:false,
    autoSortie:'off', tSel:null,
    panelMetal:'na', metals:{na:0, cs:0, ag:0, ca:0}, lab:{recs:[]}, chargeU:U_DEFAULT,
    sites:{siege:false, mount:false, lakeDay:0, mountDay:0, scoutDay:0},
    bosses:{}, bossDown:false, which:false, dg:{day:0, ch:{}, relics:[]}, town:null,
    stick:{x:0, y:0}, keys:{}, settings:loadSettings(), best:loadBest(), report:null,
  };
}
const bumpBest = v => { if (v > G.best.dps){ G.best.dps = v; bestDirty = true; } };

/* ═════════ 자동 저장 (낮 상태만 저장 · 밤 도중에 꺼지면 그날 낮으로) ═════════ */
const SAVE_KEY = 'johamin-castle-save-v1';
/* 7.2 뒤에 붙는 3D 장면(우주 발사장 · 항구 …)은 여기에 등록한다: {scene, clear, tick(dt, t), panel(), save:true} → ui.js frame · hud.js renderAll이 찾아 쓴다 */
const MODE3D = {};
const SAVE_FIELDS = ['inchV', 'wave', 'gold', 'wallHp', 'designs', 'weapon', 'nextDesign', 'inventory', 'craft', 'soldiers', 'nextSoldier', 'energy', 'research', 'up', 'floors', 'laserExam', 'exams', 'learn', 'ptype', 'solved', 'autoSortie', 'panelMetal', 'metals', 'lab', 'chargeU', 'look', 'sites', 'bosses', 'bossDown', 'which', 'dg', 'town', 'rich'];
function snapshot(){
  const o = {v:6, at:Date.now(), nextUid};
  for (const k of SAVE_FIELDS) o[k] = G[k];
  o.towers = SOCKETS.map(so => so.tower ? {design:so.tower.design, uid:so.tower.uid, auto:so.tower.auto, autoOn:so.tower.autoOn, soldier:so.tower.soldier, rng:so.tower.rng || null} : null);
  return o;
}
let lastSaveStr = '';
function saveGame(){
  if (!G || !(['map', 'forge', 'place', 'cleared', 'train', 'solar', 'dress', 'town', 'keep'].includes(G.mode) || (MODE3D[G.mode] && MODE3D[G.mode].save))) return false;
  try { const s = JSON.stringify(snapshot()); if (s !== lastSaveStr){ localStorage.setItem(SAVE_KEY, s); lastSaveStr = s; } return true; } catch(e){ return false; }
}
function readSave(){ try { const o = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return o && o.v === 6 ? o : null; } catch(e){ return null; } }
function clearSave(){ try { localStorage.removeItem(SAVE_KEY); } catch(e){} lastSaveStr = ''; }
