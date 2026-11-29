'use strict';
/* ═════════ 7.1 부자 놀이: 서쪽 강 하구 항구 · 동쪽 우주 발사장 ═════════
   사용자: "컨텐츠가 부족해서 그런 듯 · 걍 우주개척 ㄱㄱ · 경고문 띄워 광학이랑 상관없는 부자 위한 컨텐츠 ·
           항구도 만들어서 걍 부자놀이 하게 해 · 특이 물품 사게 하고 특산품"
   남는 골드를 쓰는 곳이라 성 방어(화력)에는 거의 도움이 안 되게 만든다. 처음 열면 경고문부터.
   · 항구: 특산품 시세(날마다 바뀜 · 평균으로 돌아가는 무작위 걸음, 팔 때 12% 수수료) · 특이 물품(하루 3개씩 들어옴, 진열만)
   · 우주 발사장: 7.2부터 3D(space3d.js) · 부품을 쌓아 로켓을 직접 날려 기지를 세운다. 여기엔 기지 · 탐사대 목록(DEST)과 수입만
   이 파일은 special3d.js 다음에 불러온다(sites · town의 같은 이름 함수를 감싼다). 최상위에서 G를 만지지 않는다. */
SITE_KEYS.push('port', 'space');
UI.rx = {port:'market', space:'build', msg:null};
const PORT_BUILD = 3000, PAD_BUILD = 20000, SELL_CUT = .88;
const HOLD_CAP = [20, 50, 120], HOLD_UP = [5000, 20000];
function richNew(){ return {warned:false, port:false, lv:0, hold:{}, curios:{}, pad:false, flights:[], col:{}, launches:0}; }
const RC = () => (G.rich = G.rich || richNew());
const gfmt = v => `${Math.round(v).toLocaleString()}G`;
const rxHash = (a, b) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 13), 0x297a2d39); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };

/* ── 특산품: 날마다 값이 바뀐다. z(d) = 0.7·z(d−1) + 노이즈(분산을 맞춰 z의 표준편차 1), 값 = 기준값 · e^(변동 · z) ── */
const GOODS = {
  pepper:{name:'후추', from:'인도 말라바르 해안', base:40, vol:.18},
  tea:{name:'홍차', from:'스리랑카 실론', base:55, vol:.14},
  coffee:{name:'커피콩', from:'예멘 모카', base:70, vol:.2},
  silk:{name:'비단', from:'중국 항저우', base:140, vol:.12},
  porcelain:{name:'청화 백자', from:'중국 징더전', base:320, vol:.1},
  perfume:{name:'향수', from:'프랑스 그라스', base:480, vol:.16},
  pearl:{name:'진주', from:'페르시아만', base:900, vol:.22},
  saffron:{name:'사프란', from:'이란 호라산', base:1500, vol:.2},
};
const GOOD_KEYS = Object.keys(GOODS), zCache = {};
function goodZ(k, d){
  const c = zCache[k] = zCache[k] || [0], i0 = GOOD_KEYS.indexOf(k) + 1;
  for (let i = c.length; i <= d; i++) c[i] = .7*c[i - 1] + Math.sqrt(1 - .49)*Math.sqrt(3)*(2*rxHash(i0*7919, i) - 1);
  return c[d];
}
const priceOf = (k, d = G.wave) => Math.max(1, Math.round(GOODS[k].base*Math.exp(GOODS[k].vol*goodZ(k, Math.max(0, d)))));
const sellOf = (k, d) => Math.floor(priceOf(k, d)*SELL_CUT);
const holdN = () => Object.values(RC().hold).reduce((s, h) => s + h.n, 0);
const holdCap = () => HOLD_CAP[RC().lv];

/* ── 특이 물품: 하루 세 개가 들어온다(이미 산 건 빼고). 진열만 할 뿐 힘은 없다 · 앵무새는 밤마다 한마디 ── */
const CURIOS = {
  parrot:{name:'말하는 앵무새', ic:'🦜', price:6000, note:'밤이 올 때마다 한마디 해요. 회색앵무는 단어를 수백 개까지 배워요.'},
  globe:{name:'메르카토르 지구본', ic:'🌐', price:9000, note:'메르카토르 도법은 각도를 지켜서 항해에 좋지만, 극지방이 엄청 커 보여요(그린란드 ≈ 아프리카?).'},
  chrono:{name:'해상 크로노미터', ic:'⏱', price:18000, note:'경도는 시계로 잰다: 시차 1시간 = 경도 15°. 해리슨의 H4가 바다에서 처음 해냈어요.'},
  carpet:{name:'페르시아 양탄자', ic:'🧶', price:25000, note:'손으로 1 cm²에 매듭 100개 넘게 · 큰 건 몇 년씩 걸려요.'},
  narwhal:{name:'일각고래 엄니', ic:'🦄', price:40000, note:'중세 유럽에선 "유니콘 뿔"이라며 같은 무게 금보다 비쌌어요. 사실은 길게 자란 송곳니.'},
  ambergris:{name:'용연향', ic:'🪨', price:60000, note:'향유고래 장에서 생겨 바다를 떠돌다 굳은 덩어리 · 향수의 향을 오래 붙잡아 줘요.'},
  meteor:{name:'철질 운석', ic:'☄', price:90000, note:'철 + 니켈 합금 · 자르고 산으로 닦으면 우주에서 아주 천천히 식은 결정 무늬(비트만슈테텐)가 나와요.'},
  tulip:{name:'튤립 구근 한 알', ic:'🌷', price:150000, note:'1637년 네덜란드 튤립 파동 때 귀한 구근 한 알이 집 한 채 값이었어요. 몇 주 뒤 값이 폭락했죠.'},
  egg:{name:'보석 달걀', ic:'🥚', price:300000, note:'금 · 에나멜 · 보석으로 만든 장식 달걀 · 열면 안에 작은 선물이 들어 있어요.'},
  goldbar:{name:'금괴 1톤', ic:'🧈', price:1000000, note:'금 밀도 19.3 g/cm³ → 1톤이 겨우 51.8 L. 큰 여행 가방 하나에 들어가지만 들 수는 없어요.'},
};
const CURIO_KEYS = Object.keys(CURIOS);
function curioOffers(d = G.wave){
  const left = CURIO_KEYS.filter(k => !RC().curios[k]);
  return left.map(k => ({k, r:rxHash(d*31 + 7, CURIO_KEYS.indexOf(k))})).sort((a, b) => a.r - b.r).slice(0, 3).map(o => o.k);
}
const PARROT = ['밤이다! 밤이다! 렌즈 닦아!', '부자! 부자! 금괴 부자!', '사프란 사! 사프란 사!', '빛은 직진! 빛은 직진!', '슬라임 싫어! 슬라임 싫어!', '세금 올리지 마!'];

/* ── 우주: 기지 · 탐사대 (7.2부터 로켓은 3D 발사장 space3d.js에서 실제로 날려 보낸다)
   dv = 지표에서 필요한 Δv(위키 Delta-v budget) · 탐사대는 정거장에서 출발(dvSt = 저궤도에서) · payCost = 탐사대 비용 · inc = 밤마다 수입 ── */
const DEST = {
  sat:{name:'첫 인공위성', ic:'🛰', where:'저궤도 · 근지점 140 km 위', dv:9.4, inc:60, note:'지구를 90분에 한 바퀴'},
  geo:{name:'통신위성', ic:'📡', where:'정지궤도 35,786 km', dv:13.3, need:'sat', inc:200, note:'하루에 한 바퀴 → 하늘에 멈춰 보여요'},
  iss:{name:'우주 정거장', ic:'🛸', where:'저궤도 300–500 km', dv:9.4, need:'sat', inc:500, note:'모듈을 하나씩 올려 붙여요'},
  moon:{name:'달 기지', ic:'🌕', where:'달 표면', dv:15.3, need:'iss', inc:1500, note:'공기가 없어 착륙도 엔진으로'},
  mars:{name:'화성 탐사대', ic:'🔴', where:'화성 표면', dvSt:5.7, mods:3, payCost:600000, days:7, need:'moon', inc:4000, exp:true, note:'전이 4.3 + 대기 제동 · 착륙'},
  ceres:{name:'세레스 채굴단', ic:'🪨', where:'소행성대 세레스', dvSt:9.5, mods:2, payCost:250000, days:5, need:'iss', inc:1200, exp:true, note:'얼음 · 금속이 많은 왜소행성'},
  europa:{name:'유로파 탐사대', ic:'🧊', where:'목성 위성 유로파', dvSt:12, mods:4, payCost:1500000, days:12, need:'mars', inc:9000, exp:true, note:'얼음 아래 바다를 찾아요'},
};
const DEST_KEYS = Object.keys(DEST);
const destOpen = k => !DEST[k].need || !!RC().col[DEST[k].need];
const flying = k => RC().flights.some(f => f.d === k);

/* ── 지도: 서쪽 강 하구 항구 · 동쪽 발사장 ── */
const _mapSVG71 = window.mapSVG;
window.mapSVG = function(){
  let s = _mapSVG71();
  if (mapStage() < 1) return s;
  const ink = '#5a3e28', R = RC();
  const T = (x, y, t, sz = 20, w = 700) => `<text x="${x}" y="${y}" font-size="${sz}" font-weight="${w}" fill="${ink}" text-anchor="middle" stroke="none" font-family="Gaegu, 'IBM Plex Sans KR', sans-serif">${t}</text>`;
  const port = `<g class="mp site" data-go="port" tabindex="0" role="button" aria-label="서쪽 항구 · 부자 놀이" filter="url(#wob)">
      <rect x="-214" y="132" width="200" height="170" fill="transparent" stroke="none"/>
      <path d="M-214 138 C -190 196, -120 206, -60 172 C -40 160, -30 146, -24 136" fill="#a9c2cf" stroke="#3f6d8f" stroke-width="2" opacity=".9"/>
      <path d="M-96 150 v42 M-80 150 v38 M-104 160 h34" stroke="${ink}" stroke-width="3"/>
      ${R.port ? `<path d="M-182 176 q30 14 60 0 l-6 10 q-24 8 -48 0 z" fill="#b9864f" stroke="${ink}" stroke-width="2"/><path d="M-152 174 v-38 M-152 138 l22 24 h-22 M-152 142 l-18 20 h18" fill="#fff6e0" stroke="${ink}" stroke-width="1.8"/>
        <path d="M-64 214 v-24 l20 -12 l20 12 v24 z" fill="#e2c592" stroke="${ink}" stroke-width="2"/>` : `<path d="M-150 160 l2.5 6.5 l6.5 2.5 l-6.5 2.5 l-2.5 6.5 l-2.5 -6.5 l-6.5 -2.5 l6.5 -2.5 z" fill="#fff6d0" stroke="${ink}" stroke-width="1.2"/>`}
      ${T(-114, 252, '서쪽 항구', 20)}${T(-114, 272, R.port ? `특산품 · 특이 물품${holdN() ? ` · 창고 ${holdN()}` : ''}` : `짓기 ${gfmt(PORT_BUILD)}`, 14, 400)}
    </g>`;
  const fl = R.flights.length, cols = DEST_KEYS.filter(k => R.col[k]).length;
  const space = `<g class="mp site" data-go="space" tabindex="0" role="button" aria-label="동쪽 우주 발사장 · 부자 놀이" filter="url(#wob)">
      <rect x="1030" y="-40" width="170" height="168" fill="transparent" stroke="none"/>
      <path d="M1062 64 h96 M1074 64 v-8 h72 v8" fill="#d6bf92" stroke="${ink}" stroke-width="2.2"/>
      <path d="M1084 56 v-74 M1096 56 v-74 M1084 -18 h12 M1084 0 l12 14 M1096 0 l-12 14 M1084 20 l12 14 M1096 20 l-12 14" stroke="${ink}" stroke-width="1.8" fill="none"/>
      ${R.pad ? `<path d="M1122 56 v-56 q8 -22 16 0 v56 z" fill="#fff6e0" stroke="${ink}" stroke-width="2"/><path d="M1122 56 l-8 8 v-14 z M1138 56 l8 8 v-14 z" fill="#d24a3a" stroke="${ink}" stroke-width="1.6"/>
        <circle cx="1130" cy="16" r="3.5" fill="#a8e6ff" stroke="${ink}" stroke-width="1.4"/>` : `<path d="M1130 -6 l2.5 6.5 l6.5 2.5 l-6.5 2.5 l-2.5 6.5 l-2.5 -6.5 l-6.5 -2.5 l6.5 -2.5 z" fill="#fff6d0" stroke="${ink}" stroke-width="1.2"/>`}
      ${T(1114, 90, '우주 발사장', 20)}${T(1114, 110, R.pad ? (fl ? `비행 중 ${fl}` : cols ? `기지 ${cols}곳 · 우주 개척` : '우주 개척') : `짓기 ${gfmt(PAD_BUILD)}`, 14, 400)}
    </g>`;
  const at = s.indexOf('<mask id="fm');
  return at > 0 ? s.slice(0, at) + port + space + s.slice(at) : s.replace(/<\/svg>\s*$/, `${port}${space}</svg>`);
};
const _siteHtml71 = window.siteHtml;
window.siteHtml = function(k){ return k === 'port' ? portHtml() : k === 'space' ? spaceHtml() : _siteHtml71(k); };

/* ── 경고문 ── */
function warnGate(head){
  return `${head}<div class="rx-warnbox"><b>⚠ 경고 · 부자 전용</b><p>여기부터는 <b>광학이랑 상관없는</b> 부자 놀이예요. 남는 골드를 쓰는 곳이고, 성 방어(화력)에는 거의 도움이 안 돼요.</p>
    <p>시세를 잘못 타면 돈을 잃고, 로켓은 터질 수도 있어요.</p></div>
    <button class="btn primary" type="button" data-rx="warnOk">알겠어요 · 부자 놀이 할래요</button>`;
}
const warnLine = '<p class="rx-warn">⚠ 광학과 상관없는 부자 놀이 · 성 방어에는 도움 안 돼요</p>';
const rxTabs = (site, tabs) => `<div class="chips rx-tabs">${tabs.map(([k, t]) => `<button type="button" data-rx="tab" data-site="${site}" data-v="${k}" aria-pressed="${UI.rx[site] === k}">${t}</button>`).join('')}</div>`;
const rxMsg = () => UI.rx.msg ? `<p class="rx-msg ${UI.rx.msg.bad ? 'bad' : ''}">${UI.rx.msg.t}</p>` : '';
const goldBtn = (act, label, cost, extra = '', on = true, why = '') => {
  const can = on && G.gold >= cost;
  return `<button class="btn${extra.includes('primary') ? ' primary' : ''}" type="button" data-rx="${act}" ${extra.replace('primary', '')} ${can ? '' : `disabled data-why="${!on ? why : `골드 부족 · ${gfmt(cost)}가 필요해요`}"`}>${can || !on ? label : `골드 부족 · ${gfmt(cost)}`}</button>`;
};

/* ── 항구 카드 ── */
function portHtml(){
  const R = RC(), head = `<div class="ed-head"><h3>⚓ 서쪽 항구</h3><span>부자 놀이 · 💰 ${gfmt(G.gold)}</span></div>`;
  if (!R.warned) return warnGate(head);
  if (!R.port) return `${head}${warnLine}<p>강 하구에 부두와 창고를 지으면 먼 나라 배들이 <b>특산품</b>과 <b>특이 물품</b>을 싣고 들어와요.</p>${goldBtn('portBuild', `항구 짓기 · ${gfmt(PORT_BUILD)}`, PORT_BUILD, 'primary')}`;
  const tab = UI.rx.port;
  return `${head}${warnLine}${rxTabs('port', [['market', '특산품 시세'], ['curio', '특이 물품'], ['shelf', `진열장 ${Object.keys(R.curios).length}/${CURIO_KEYS.length}`], ['lux', '💎 사치']])}${rxMsg()}${tab === 'market' ? marketHtml() : tab === 'curio' ? curioHtml() : tab === 'lux' ? luxHtml() : shelfHtml()}`;
}
function marketHtml(){
  const R = RC(), d = G.wave, full = holdN() >= holdCap();
  const rows = GOOD_KEYS.map(k => {
    const g = GOODS[k], p = priceOf(k, d), y = priceOf(k, d - 1), h = R.hold[k] || {n:0, c:0}, ch = d > 1 ? (p - y)/y : 0;
    const arrow = ch > .005 ? `<span class="rx-up">▲${Math.round(ch*100)}%</span>` : ch < -.005 ? `<span class="rx-dn">▼${Math.round(-ch*100)}%</span>` : '<span class="muted">–</span>';
    const avg = h.n ? h.c/h.n : 0, pl = h.n ? sellOf(k, d)*h.n - h.c : 0;
    return `<div class="rx-row"><div class="rx-g"><b>${g.name}</b><small>${g.from}</small></div>
      <div class="rx-p"><b>${p.toLocaleString()}G</b>${arrow}<small>팔면 ${sellOf(k, d).toLocaleString()}G</small></div>
      <div class="rx-h">${h.n ? `<b>${h.n}상자</b><small>평균 ${Math.round(avg).toLocaleString()}G · <span class="${pl >= 0 ? 'rx-up' : 'rx-dn'}">${pl >= 0 ? '+' : ''}${Math.round(pl).toLocaleString()}</span></small>` : ''}</div>
      <div class="rx-b">
        <button type="button" data-rx="buy" data-v="${k}" data-n="1" ${G.gold >= p && !full ? '' : `disabled data-why="${full ? '창고가 꽉 찼어요' : `골드 부족 · ${p}G`}"`}>사기</button>
        <button type="button" data-rx="buy" data-v="${k}" data-n="5" ${G.gold >= p*5 && holdN() + 5 <= holdCap() ? '' : `disabled data-why="${holdN() + 5 > holdCap() ? '창고 자리가 모자라요' : `골드 부족 · ${p*5}G`}"`}>×5</button>
        <button type="button" data-rx="sell" data-v="${k}" data-n="all" ${h.n ? '' : 'disabled data-why="가진 상자가 없어요"'}>다 팔기</button>
      </div></div>`;
  }).join('');
  const up = R.lv < HOLD_UP.length ? goldBtn('holdUp', `창고 넓히기 ${holdCap()} → ${HOLD_CAP[R.lv + 1]}상자 · ${gfmt(HOLD_UP[R.lv])}`, HOLD_UP[R.lv]) : '';
  return `<p class="muted">값은 날마다 바뀌고 오래 보면 기준값 쪽으로 돌아와요. 사는 값 그대로, 팔 땐 수수료 12%를 떼요. 창고 ${holdN()}/${holdCap()}상자</p>
    <div class="rx-tbl">${rows}</div>${up}`;
}
function curioHtml(){
  const offers = curioOffers();
  if (!offers.length) return '<p class="muted">특이 물품을 다 모았어요. 진정한 부자예요.</p>';
  return `<p class="muted">오늘 배가 싣고 온 물건이에요. 밤이 지나면 다른 물건이 와요. 산 물건은 진열장에 놓일 뿐 힘은 없어요.</p>
    <div class="rx-cur">${offers.map(k => { const c = CURIOS[k]; return `<div class="rx-card"><div class="rx-ic">${c.ic}</div><b>${c.name}</b><p class="muted">${c.note}</p>
      ${goldBtn('curio', `사기 · ${gfmt(c.price)}`, c.price, `data-v="${k}"`)}</div>`; }).join('')}</div>`;
}
function shelfHtml(){
  const R = RC(), own = CURIO_KEYS.filter(k => R.curios[k]), worth = own.reduce((t, k) => t + CURIOS[k].price, 0);
  if (!own.length) return '<p class="muted">아직 빈 진열장이에요. 「특이 물품」에서 오늘 들어온 물건을 사 봐요.</p>';
  return `<p class="muted">모은 물건 ${own.length}개 · 산 값 합계 ${gfmt(worth)}</p><div class="rx-shelf">${CURIO_KEYS.map(k => R.curios[k]
    ? `<div class="rx-slot" title="${CURIOS[k].name}"><span>${CURIOS[k].ic}</span><small>${CURIOS[k].name}</small></div>` : '<div class="rx-slot empty"><span>?</span></div>').join('')}</div>`;
}

/* ── 우주 발사장 카드 ── */
function spaceHtml(){
  const R = RC(), head = `<div class="ed-head"><h3>🚀 동쪽 우주 발사장</h3><span>부자 놀이 · 💰 ${gfmt(G.gold)}</span></div>`;
  if (!R.warned) return warnGate(head);
  if (!R.pad) return `${head}${warnLine}<p>바위산 너머 평지에 발사대를 세우면 부품을 쌓아 <b>로켓</b>을 만들고 직접 날려요. 인공위성 · 정거장 · 달 기지를 세우고, 정거장에서 탐사대를 보내요. 기지가 생기면 밤마다 우주 사업 수입이 조금 들어와요.</p>${goldBtn('padBuild', `발사장 짓기 · ${gfmt(PAD_BUILD)}`, PAD_BUILD, 'primary')}`;
  return `${head}${warnLine}${rxMsg()}<button class="btn primary" type="button" data-rx="enterSpace">🚀 발사장 들어가기 (3D)</button>${basesHtml()}`;
}
function basesHtml(){
  const R = RC(), inc = DEST_KEYS.filter(k => R.col[k]).reduce((t, k) => t + DEST[k].inc, 0);
  return `<p class="muted">기지가 있으면 밤을 넘길 때마다 우주 사업 수입이 들어와요 · 지금 밤마다 +${inc.toLocaleString()}G · 발사 ${R.launches}번</p>
    <div class="rx-tbl">${DEST_KEYS.map(k => { const X = DEST[k], f = R.flights.find(q => q.d === k);
      return `<div class="rx-row rx-base"><div class="rx-g"><b>${X.ic} ${X.name}</b><small>${X.where} · ${X.exp ? `탐사대 · 정거장에서 Δv ${X.dvSt} km/s` : `Δv ${X.dv} km/s`}</small></div>
        <div class="rx-h">${R.col[k] ? `<b class="ok">세웠어요</b><small>밤마다 +${X.inc.toLocaleString()}G</small>` : f ? `<b>가는 중</b><small>${Math.max(0, f.at - G.wave)}밤 뒤 도착</small>` : destOpen(k) ? '<small class="muted">아직</small>' : `<small class="muted">먼저: ${DEST[X.need].name}</small>`}</div></div>`; }).join('')}</div>`;
}

/* ── 카드 버튼 ── */
$('cards').addEventListener('click', ev => {
  const b = ev.target.closest('[data-rx]'); if (!b || b.disabled || b.type === 'checkbox') return;
  const R = RC(), a = b.dataset.rx, v = b.dataset.v; UI.rx.msg = null;
  if (a === 'warnOk') R.warned = true;
  else if (a === 'tab') UI.rx[b.dataset.site] = v;
  else if (a === 'portBuild'){ if (R.port || G.gold < PORT_BUILD) return; G.gold -= PORT_BUILD; R.port = true; hint('항구를 지었어요 · 오늘 들어온 배를 구경해 봐요'); }
  else if (a === 'holdUp'){ const c = HOLD_UP[R.lv]; if (c === undefined || G.gold < c) return; G.gold -= c; R.lv++; hint(`창고가 ${holdCap()}상자로 넓어졌어요`); }
  else if (a === 'buy'){ const p = priceOf(v), n = Math.min(+b.dataset.n, holdCap() - holdN(), Math.floor(G.gold/p)); if (n <= 0) return;
    const h = R.hold[v] = R.hold[v] || {n:0, c:0}; h.n += n; h.c += n*p; G.gold -= n*p; UI.rx.msg = {t:`${GOODS[v].name} ${n}상자를 ${gfmt(n*p)}에 샀어요`}; }
  else if (a === 'sell'){ const h = R.hold[v]; if (!h || !h.n) return; const got = sellOf(v)*h.n, pl = got - h.c; G.gold += got;
    UI.rx.msg = {t:`${GOODS[v].name} ${h.n}상자를 ${gfmt(got)}에 팔았어요 · ${pl >= 0 ? `이익 +${gfmt(pl)}` : `손해 ${gfmt(pl)}`}`, bad:pl < 0}; delete R.hold[v]; }
  else if (a === 'curio'){ const c = CURIOS[v]; if (!c || R.curios[v] || G.gold < c.price || !curioOffers().includes(v)) return; G.gold -= c.price; R.curios[v] = G.wave;
    UI.rx.msg = {t:`${c.ic} ${c.name}을(를) 샀어요 · 진열장에 놓았어요`}; }
  else if (a === 'padBuild'){ if (R.pad || G.gold < PAD_BUILD) return; G.gold -= PAD_BUILD; R.pad = true; hint('발사장을 세웠어요 · 들어가서 첫 인공위성부터 쏘아 봐요'); }
  else if (a === 'enterSpace'){ enterSpace(); return; }
  else return;
  renderAll();
});
/* ── 날이 밝으면: 우주 사업 수입 · 도착 ── */
const _waveCleared71 = window.waveCleared;
window.waveCleared = function(){
  _waveCleared71();
  const R = G.rich; if (!R) return;
  const arrived = [];
  R.flights = R.flights.filter(f => { if (f.at > G.wave) return true; R.col[f.d] = G.wave; arrived.push(f.d); return false; });
  const inc = DEST_KEYS.filter(k => R.col[k]).reduce((t, k) => t + DEST[k].inc, 0);
  if (inc){ G.gold += inc; G.waveGold += inc; }
  if (G.report && (inc || arrived.length)){ G.report.rich = {inc, arrived}; renderAll(); }
  if (arrived.length) hint(`${arrived.map(k => `${DEST[k].ic} ${DEST[k].name}`).join(' · ')} 도착! 기지를 세웠어요`);
};
const _clearedPanel71 = window.clearedPanel;
window.clearedPanel = function(){
  _clearedPanel71();
  const o = (G.report || {}).rich, d = $('result'); if (!o || !d) return;
  const rows = d.querySelector('.rows'); if (!rows || rows.querySelector('.rx-r')) return;
  rows.insertAdjacentHTML('beforeend', `${o.inc ? `<div class="row rx-r"><span>우주 사업</span><b>+${o.inc.toLocaleString()}G</b></div>` : ''}${o.arrived.length ? `<div class="row rx-r"><span>도착</span><b>${o.arrived.map(k => DEST[k].name).join(' · ')}</b></div>` : ''}`);
};
const _startWave71 = window.startWave;
window.startWave = function(){
  UI.rx.msg = null; _startWave71.apply(this, arguments);
  if (G.rich && G.rich.curios.parrot) setTimeout(() => hint(`🦜 앵무새: "${PARROT[(G.wave*7) % PARROT.length]}"`), 4200);
};
const _applySave71 = window.applySave;
window.applySave = function(o){
  const r = _applySave71.apply(this, arguments);
  if (G.rich){ const N = richNew(); G.rich = Object.assign(N, G.rich); delete G.rich.rk; }
  return r;
};

/* ── 모습 ── */
(function rxCss(){
  const c = document.createElement('style');
  c.textContent = `
.pop.site-port,.pop.site-space{width:min(700px,calc(100% - 20px))}
.rx-warnbox{border:1.5px solid var(--bad);border-radius:10px;padding:10px 12px;background:rgba(255,107,107,.08);display:grid;gap:6px}
.rx-warnbox b:first-child{color:var(--bad);font-size:14px}.rx-warnbox p{margin:0;font-size:12.5px;line-height:1.6}
.rx-warn{margin:2px 0 6px;font-size:11px;color:var(--bad)}
.rx-tabs{margin-bottom:6px}
.rx-msg{margin:4px 0 6px;padding:6px 9px;border-radius:8px;font-size:12px;background:rgba(90,212,142,.12);border:1px solid rgba(90,212,142,.45)}
.rx-msg.bad{background:rgba(255,107,107,.1);border-color:rgba(255,107,107,.5)}
.rx-tbl{display:grid;gap:4px;margin:6px 0}
.rx-row{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) minmax(0,1fr) auto;gap:8px;align-items:center;padding:6px 8px;border:1px solid var(--line);border-radius:8px;background:var(--panel-2)}
.rx-row.rx-base{grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)}
.rx-row small{display:block;font-size:10.5px;color:var(--muted);line-height:1.35}
.rx-g b,.rx-p b,.rx-h b{font-size:12.5px}
.rx-p span{font-size:10.5px;margin-left:4px}
.rx-up{color:var(--good)}.rx-dn{color:var(--bad)}
.rx-b{display:flex;gap:4px}
.rx-b button{padding:5px 8px;border-radius:7px;border:1px solid var(--line);background:var(--panel);font-size:11.5px;white-space:nowrap}
.rx-cur{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:6px}
.rx-card{border:1px solid var(--line);border-radius:10px;padding:9px;display:grid;gap:5px;align-content:start;background:var(--panel-2)}
.rx-card .btn{font-size:12px;padding:7px 8px}
.rx-ic{font-size:26px;line-height:1}
.rx-shelf{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-top:6px}
.rx-slot{border:1px solid var(--gold);border-radius:9px;padding:6px 4px;text-align:center;display:grid;gap:2px;background:rgba(255,209,102,.08)}
.rx-slot span{font-size:24px}.rx-slot small{font-size:10px;color:var(--muted)}
.rx-slot.empty{border:1px dashed var(--line);background:none;color:var(--muted)}
@media (max-width:620px){ .rx-cur{grid-template-columns:minmax(0,1fr)} .rx-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr)} .rx-b{grid-column:1 / -1;justify-content:flex-end} .rx-h:empty{display:none} .rx-shelf{grid-template-columns:repeat(4,minmax(0,1fr))} }`;
  document.head.appendChild(c);
})();
