'use strict';
/* ═════════ 7.2 · 3D 우주 발사장 (Space Flight Simulator처럼) ═════════
   사용자: "전부 다 3d · space flight simulator 같이 만들고 싶음 우주 발사대 · 우주 정거장이랑 탐사대 넣고"
   · 조립(build): 발사대 위에 부품을 위에서 아래로 쌓는다(짐 · 탱크 · 분리기 · 엔진 …). 분리기가 단을 나눈다(맨 아래 단부터 탄다)
   · 비행(flight): 3D 모형을 옆에서 본다. 궤도면(적도면) 위 2차원 운동이라 SFS처럼 궤도 계산이 정확하다
       - 지구 · 달은 실제 크기(R 6,371 km · 1,737 km, 거리 384,400 km), 중력은 둘 다 더한다(달은 원 궤도로 돈다)
       - 대기: ρ = 1.225·e^(−h/8.5 km), 항력 ½ρv²·Cd·A (대기는 지구와 같이 돈다 → 동쪽으로 쏘면 이득)
       - 엔진: 질량 유량은 일정, Isp는 기압 따라 해면 → 진공 (그래서 추력도 위로 갈수록 커진다)
       - 시간 가속: 추진 중 · 대기 속은 ×5까지, 높을수록 크게 (×100,000)
   · 짐 배치: 인공위성(궤도 근지점 140 km 위) · 통신위성(정지궤도 ±1,500 km) · 정거장 모듈(300–500 km 궤도) · 달 기지(달에 사뿐히 착륙)
   · 정거장 · 탐사대: 정거장 모듈이 모이면 화성 · 소행성 · 유로파로 탐사대를 보낸다(밤 단위 임무)
   이 파일은 rich.js 다음에 불러온다. 물리는 PHYS 블록(순수 함수)이라 테스트가 그대로 떼어 돌린다. */

/* PHYS-BEGIN */
const SP = {G0:9.80665, RE:6.371e6, MU:3.986004418e14, OMEGA:7.2921159e-5, H_ATM:8500, RHO0:1.225, ATM_TOP:140000,
  RM:1.7374e6, MUM:4.9048695e12, DM:3.844e8, NM:2*Math.PI/(27.321661*86400), SOI_M:6.61e7, MOON0:2.2};
/* 부품: m = 빈 무게(t), p = 연료(t), F = 진공 추력(kN), isp = [해면, 진공] s, h · d = 모형 높이 · 지름(m), cost = 골드 */
const SPARTS = {
  probe:{name:'탐사선 두뇌', cat:'top', m:.1, h:.8, d:1.2, cost:1000, ctl:true, note:'조종 컴퓨터 · 짐 없이 시험 비행'},
  sat:{name:'인공위성', cat:'top', m:1, h:2.2, d:1.6, cost:5000, ctl:true, pay:'sat', note:'근지점 140 km 위 궤도에서 배치'},
  comsat:{name:'통신위성', cat:'top', m:3, h:3.4, d:2.4, cost:20000, ctl:true, pay:'geo', note:'정지궤도(35,786 km ± 1,500)에서 배치'},
  mod:{name:'정거장 모듈', cat:'top', m:20, h:12, d:4.2, cost:80000, ctl:true, pay:'mod', note:'300–500 km 원 궤도에서 배치 · 모듈이 모이면 정거장'},
  base:{name:'달 기지', cat:'top', m:10, h:5, d:3.7, cost:200000, ctl:true, pay:'moon', note:'달에 사뿐히 내려앉으면 배치(다리 있으면 8 m/s까지)'},
  nose:{name:'노즈콘', cat:'top', m:.3, h:2.5, d:3.7, cost:500, cd:true, note:'맨 위에 · 공기 저항 절반'},
  fair:{name:'페이로드 페어링', cat:'top', m:0, h:0, d:0, cost:3000, fair:true, note:'맨 위에 · 아래 짐을 감싸는 껍데기 · 공기 저항 ⅓ 근처 · 우주에서 「페어링」으로 벗겨요'},
  kt1:{name:'케로신 탱크 S', cat:'tank', m:1.3, p:25, fuel:'ker', h:2.3, d:3.7, cost:1150},
  kt2:{name:'케로신 탱크 M', cat:'tank', m:4.5, p:100, fuel:'ker', h:9, d:3.7, cost:4250},
  kt3:{name:'케로신 탱크 L', cat:'tank', m:18, p:400, fuel:'ker', h:36, d:3.7, cost:17000},
  kt4:{name:'케로신 탱크 XL (6.5 m)', cat:'tank', m:45, p:1000, fuel:'ker', h:29, d:6.5, cost:42500, note:'새턴 V 1단처럼 굵은 탱크'},
  ht1:{name:'수소 탱크 S', cat:'tank', m:1.2, p:10, fuel:'hyd', h:2.6, d:3.7, cost:1200},
  ht2:{name:'수소 탱크 L', cat:'tank', m:4.5, p:40, fuel:'hyd', h:10.3, d:3.7, cost:4650},
  ht3:{name:'수소 탱크 XL (6.5 m)', cat:'tank', m:10, p:100, fuel:'hyd', h:8.4, d:6.5, cost:11000, note:'굵은 윗단용'},
  kero:{name:'케로신 엔진', cat:'eng', m:.47, F:914, isp:[282, 311], fuel:'ker', h:2.5, d:1.25, cost:3000, note:'멀린 1D 급 · 1단용'},
  kvac:{name:'진공 케로신 엔진', cat:'eng', m:.5, F:981, isp:[180, 348], fuel:'ker', h:4, d:3.3, cost:5000, note:'멀린 진공 급 · 노즐이 커서 공기 속에선 손해'},
  hydro:{name:'수소 엔진', cat:'eng', m:.3, F:110, isp:[200, 465], fuel:'hyd', h:2.2, d:1.5, cost:6000, note:'RL10 급 · 추력은 작고 Isp가 최고'},
  big:{name:'큰 케로신 엔진', cat:'eng', m:8.4, F:7770, isp:[263, 304], fuel:'ker', h:5.8, d:3.7, cost:15000, note:'F-1 급 · 새턴 V 1단'},
  solid:{name:'고체 부스터', cat:'eng', m:8, p:60, F:1972, isp:[242, 268], fuel:'solid', h:15, d:1.9, cost:4000, note:'한 번 켜면 다 탈 때까지 · 싸고 셈'},
  dec:{name:'분리기', cat:'misc', m:.2, h:.5, d:3.7, cost:500, note:'여기서 아래 단을 떼어 내요'},
  legs:{name:'착륙 다리', cat:'misc', m:.5, h:1.2, d:3.7, cost:2000, note:'달 착륙을 8 m/s까지 버텨요'},
};
const CD_BLUNT = .8, CD_NOSE = .4, CD_FAIR = .3;
/* 페어링: 맨 위 fair 아래 짐(top · 노즈콘 빼고)을 감싼다. 지름 = max(짐 + 0.5 m, 받치는 단), 길이 = 짐 + 0.3 m + 오자이브 1.4D, 껍데기 9 kg/m² (팰컨 9: 13 m × 5.2 m ≈ 1.9 t) */
function fairingOf(parts){
  if (!parts.length || parts[0].k !== 'fair') return null;
  let j = 1, hh = 0, dd = 0; while (j < parts.length && SPARTS[parts[j].k].cat === 'top' && !SPARTS[parts[j].k].fair && parts[j].k !== 'nose'){ hh += SPARTS[parts[j].k].h; dd = Math.max(dd, SPARTS[parts[j].k].d); j++; }
  const below = j < parts.length ? SPARTS[parts[j].k].d : 3.7, D = Math.max(dd + .5, below), body = hh + .3, len = body + 1.4*D;
  return {n:j - 1, D, body, len, below, m:.009*Math.PI*D*len};
}
/* 비행체: parts = 위(0) → 아래, 각 {k, n(엔진 개수), p(남은 연료)} */
const vesselOf = stack => { const v = stack.map(q => { const P = SPARTS[q.k], n = P.cat === 'eng' ? (q.n || 1) : 1; return {k:q.k, n, p:(P.p || 0)*n}; }); const f = fairingOf(v); if (f) v[0].m = f.m; return v; };
const partMass = q => (q.m != null ? q.m : SPARTS[q.k].m*(SPARTS[q.k].cat === 'eng' ? q.n : 1)) + q.p;
const vMass = parts => parts.reduce((t, q) => t + partMass(q), 0)*1000;   // kg
const lastDec = parts => { for (let i = parts.length - 1; i >= 0; i--) if (parts[i].k === 'dec') return i; return -1; };
const activeFrom = parts => lastDec(parts) + 1;   // 맨 아래 분리기 아래 = 지금 타는 단
function stagesOf(parts){   // 아래 단부터: [{from, to}]
  const cuts = []; parts.forEach((q, i) => { if (q.k === 'dec') cuts.push(i); });
  const out = []; let to = parts.length;
  for (let c = cuts.length - 1; c >= -1; c--){ const from = c >= 0 ? cuts[c] + 1 : 0; out.push({from, to}); to = c >= 0 ? cuts[c] : 0; }
  return out.filter(s => s.to > s.from);
}
const pressure = alt => alt > SP.ATM_TOP ? 0 : Math.exp(-Math.max(0, alt)/SP.H_ATM);
/* 한 단의 엔진 상태: 연료가 있는 엔진만 */
function engines(parts, from = activeFrom(parts), to = parts.length, solidLit = true){
  const have = {ker:0, hyd:0}; for (let i = from; i < to; i++){ const P = SPARTS[parts[i].k]; if (P.cat === 'tank') have[P.fuel] += parts[i].p; }
  const out = [];
  for (let i = from; i < to; i++){ const q = parts[i], P = SPARTS[q.k]; if (P.cat !== 'eng') continue;
    if (P.fuel === 'solid' ? (q.p > 0 && solidLit) : have[P.fuel] > 0) out.push({i, P, n:q.n}); }
  return out;
}
/* 추력(N) · 질량 유량(kg/s) — 기압 비율 pr (1 = 해면) */
function thrustOf(parts, thr, pr, solidLit){
  let F = 0, md = 0; const flow = {ker:0, hyd:0}, solids = [];
  for (const e of engines(parts, undefined, undefined, solidLit)){
    const solid = e.P.fuel === 'solid', t = solid ? 1 : thr; if (t <= 0) continue;
    const mdot = e.P.F*1000/(e.P.isp[1]*SP.G0)*e.n*t, isp = e.P.isp[1] - (e.P.isp[1] - e.P.isp[0])*pr;
    F += mdot*isp*SP.G0; md += mdot; if (solid) solids.push({i:e.i, mdot}); else flow[e.P.fuel] += mdot;
  }
  return {F, md, flow, solids};
}
function drain(parts, flow, solids, h){
  for (const s of solids){ const q = parts[s.i]; q.p = Math.max(0, q.p - s.mdot*h/1000); }
  const from = activeFrom(parts);
  for (const f of ['ker', 'hyd']){ let need = flow[f]*h/1000; if (need <= 0) continue;
    for (let i = parts.length - 1; i >= from && need > 0; i--){ const q = parts[i]; if (SPARTS[q.k].cat !== 'tank' || SPARTS[q.k].fuel !== f) continue; const take = Math.min(q.p, need); q.p -= take; need -= take; } }
}
/* 남은 Δv (단마다 치올콥스키, pr = 기압 비율) · 단마다 추력비 */
function deltaV(parts, pr = 0){
  const out = []; let dv = 0;
  for (const st of stagesOf(parts)){
    const m0 = vMass(parts.slice(0, st.to)), es = engines(parts, st.from, st.to, true);
    let mdot = 0, F = 0; for (const e of es){ const md = e.P.F*1000/(e.P.isp[1]*SP.G0)*e.n; mdot += md; F += md*(e.P.isp[1] - (e.P.isp[1] - e.P.isp[0])*pr)*SP.G0; }
    let prop = 0; for (let i = st.from; i < st.to; i++){ const q = parts[i], P = SPARTS[q.k]; if ((P.cat === 'tank' && es.some(e => e.P.fuel === P.fuel)) || P.fuel === 'solid') prop += q.p*1000; }
    const isp = mdot ? F/(mdot*SP.G0) : 0, d = mdot && prop ? isp*SP.G0*Math.log(m0/(m0 - prop)) : 0;
    out.push({dv:d, twr:F/(m0*SP.G0), m0, isp, burn:mdot ? prop/mdot : 0}); dv += d;
  }
  return {dv, st:out};
}
const moonPos = t => { const a = SP.MOON0 - SP.NM*t; return [SP.DM*Math.cos(a), SP.DM*Math.sin(a)]; };
const moonVel = t => { const a = SP.MOON0 - SP.NM*t, v = SP.DM*SP.NM; return [v*Math.sin(a), -v*Math.cos(a)]; };
/* 지구는 시계 방향(남극 쪽에서 본 궤도면)으로 돈다 → 발사장(위)에서 땅은 오른쪽(동쪽)으로 움직인다 */
const earthSpin = (x, y) => [SP.OMEGA*y, -SP.OMEGA*x];
function gravity(x, y, t){
  const r2 = x*x + y*y, r = Math.sqrt(r2); let ax = -SP.MU*x/(r2*r), ay = -SP.MU*y/(r2*r);
  const [mx, my] = moonPos(t), dx = x - mx, dy = y - my, d2 = dx*dx + dy*dy, d = Math.sqrt(d2); ax -= SP.MUM*dx/(d2*d); ay -= SP.MUM*dy/(d2*d);
  return [ax, ay];
}
function areaOf(parts){ let d = 0; for (const q of parts) d = Math.max(d, SPARTS[q.k].d); const f = fairingOf(parts); if (f) d = Math.max(d, f.D); return Math.PI*d*d/4; }
/* 한 걸음 (h초). s = {x, y, vx, vy, t, th(머리 방향), parts, landed:{b, a}|null, lit} · c = {thr, turn, sas} */
function sfsStep(s, c, h){
  if (s.dead) return;
  { const [mx, my] = moonPos(s.t); s.dom = Math.hypot(s.x - mx, s.y - my) < SP.SOI_M ? 'moon' : 'earth'; }
  // 머리 돌리기 (자세 제어: 초당 0.35 rad) · 진행 방향 고정
  // 진행 방향: 달 근처는 달 기준, 지구 60 km 아래는 땅(도는 대기) 기준, 그 위는 궤도 기준 (KSP · SFS처럼)
  let vr = s.vx, vrY = s.vy;
  if (s.dom === 'moon'){ const mv = moonVel(s.t); vr -= mv[0]; vrY -= mv[1]; }
  else if (Math.hypot(s.x, s.y) - SP.RE < 60000){ const [wx, wy] = earthSpin(s.x, s.y); vr -= wx; vrY -= wy; }
  if (c.sas === 'pro' || c.sas === 'retro'){ if (Math.hypot(vr, vrY) > 1){ const goal = Math.atan2(vrY, vr) + (c.sas === 'retro' ? Math.PI : 0); let d = Math.atan2(Math.sin(goal - s.th), Math.cos(goal - s.th)); s.th += clamp(d, -.6*h, .6*h); } }
  else if (c.sas === 'up'){ const goal = Math.atan2(s.y - (s.dom === 'moon' ? moonPos(s.t)[1] : 0), s.x - (s.dom === 'moon' ? moonPos(s.t)[0] : 0)); let d = Math.atan2(Math.sin(goal - s.th), Math.cos(goal - s.th)); s.th += clamp(d, -.6*h, .6*h); }
  if (c.turn) s.th += c.turn*.35*h;
  const r = Math.hypot(s.x, s.y), alt = r - SP.RE, pr = pressure(alt);
  const T = thrustOf(s.parts, c.thr, pr, s.lit), m = vMass(s.parts);
  if (T.solids.length) s.lit = true;
  if (s.landed){
    const g = s.landed.b === 'moon' ? SP.MUM/(SP.RM*SP.RM) : SP.MU/(r*r);
    if (T.F > m*g*1.001){ s.landed = null; } else { landedFollow(s, h); drain(s.parts, T.flow, T.solids, h); return; }
  }
  // 힘: 중력 + 추력 + 항력 (반 걸음씩: 속도 → 위치 → 속도)
  const acc = (x, y, vx, vy, t) => {
    const [gx, gy] = gravity(x, y, t); let ax = gx + T.F/m*Math.cos(s.th), ay = gy + T.F/m*Math.sin(s.th);
    const rr = Math.hypot(x, y), a2 = rr - SP.RE;
    if (a2 < SP.ATM_TOP){ const [wx, wy] = earthSpin(x, y), ux = vx - wx, uy = vy - wy, u = Math.hypot(ux, uy), rho = SP.RHO0*Math.exp(-Math.max(0, a2)/SP.H_ATM);
      const top = s.parts.length ? SPARTS[s.parts[0].k] : null, cd = top && top.fair ? CD_FAIR : top && top.cd ? CD_NOSE : CD_BLUNT, D = .5*rho*u*u*cd*areaOf(s.parts)/m; if (u > 0){ ax -= D*ux/u; ay -= D*uy/u; } }
    return [ax, ay];
  };
  let [ax, ay] = acc(s.x, s.y, s.vx, s.vy, s.t);
  s.vx += ax*h/2; s.vy += ay*h/2; s.x += s.vx*h; s.y += s.vy*h; s.t += h;
  [ax, ay] = acc(s.x, s.y, s.vx, s.vy, s.t);
  s.vx += ax*h/2; s.vy += ay*h/2;
  drain(s.parts, T.flow, T.solids, h);
  touchdown(s);
}
/* 땅에 닿음: 천천히 · 똑바로면 착륙, 아니면 부서짐 */
function touchdown(s){
  const r = Math.hypot(s.x, s.y);
  const [mx, my] = moonPos(s.t), dm = Math.hypot(s.x - mx, s.y - my);
  let b = null, gx, gy, gvx, gvy, R;
  if (r <= SP.RE){ b = 'earth'; gx = 0; gy = 0; [gvx, gvy] = earthSpin(s.x, s.y); R = SP.RE; }
  else if (dm <= SP.RM){ b = 'moon'; gx = mx; gy = my; const mv = moonVel(s.t), dx = s.x - mx, dy = s.y - my; gvx = mv[0] + SP.NM*dy; gvy = mv[1] - SP.NM*dx; R = SP.RM; }
  if (!b) return;
  const ux = s.vx - gvx, uy = s.vy - gvy, u = Math.hypot(ux, uy), up = Math.atan2(s.y - gy, s.x - gx), tilt = Math.abs(Math.atan2(Math.sin(s.th - up), Math.cos(s.th - up)));
  const legs = s.parts.some(q => q.k === 'legs'), lim = legs ? 8 : 3;
  if (u <= lim && tilt < .35){ s.landed = {b, a:up - (b === 'earth' ? -SP.OMEGA*s.t : -SP.NM*s.t)}; s.th = up; landedFollow(s, 0); s.touch = {b, u}; }
  else { s.dead = {b, u, why:u > lim ? `${Math.round(u)} m/s로 부딪혔어요` : '기울어서 넘어졌어요'}; const k = R/Math.hypot(s.x - gx, s.y - gy); s.x = gx + (s.x - gx)*k; s.y = gy + (s.y - gy)*k; }
}
function landedFollow(s, h){
  s.t += h;
  const L = s.landed, moon = L.b === 'moon', [cx, cy] = moon ? moonPos(s.t) : [0, 0], R = moon ? SP.RM : SP.RE, a = L.a + (moon ? -SP.NM : -SP.OMEGA)*s.t;
  s.x = cx + R*Math.cos(a); s.y = cy + R*Math.sin(a); s.th = a;
  if (moon){ const mv = moonVel(s.t); s.vx = mv[0] + SP.NM*(s.y - cy); s.vy = mv[1] - SP.NM*(s.x - cx); } else [s.vx, s.vy] = earthSpin(s.x, s.y);
}
/* 궤도 요소 (지배 천체 기준): 원지점 · 근지점 고도 */
function orbitOf(s){
  const [mx, my] = moonPos(s.t), dm = Math.hypot(s.x - mx, s.y - my), moon = dm < SP.SOI_M;
  const mu = moon ? SP.MUM : SP.MU, R = moon ? SP.RM : SP.RE, [cx, cy] = moon ? [mx, my] : [0, 0], [cvx, cvy] = moon ? moonVel(s.t) : [0, 0];
  const rx = s.x - cx, ry = s.y - cy, vx = s.vx - cvx, vy = s.vy - cvy, r = Math.hypot(rx, ry), v2 = vx*vx + vy*vy;
  const E = v2/2 - mu/r, hz = rx*vy - ry*vx, e = Math.sqrt(Math.max(0, 1 + 2*E*hz*hz/(mu*mu))), a = -mu/(2*E);
  const pe = E < 0 ? a*(1 - e) - R : (hz*hz/mu)/(1 + e) - R, ap = E < 0 ? a*(1 + e) - R : Infinity;
  return {b:moon ? 'moon' : 'earth', alt:r - R, v:Math.sqrt(v2), ap, pe, e, a, vr:(rx*vx + ry*vy)/r, E, T:E < 0 ? 2*Math.PI*Math.sqrt(a*a*a/mu) : Infinity};
}
/* 걸음 크기: 추진 · 대기 · 지면 근처는 잘게, 빈 우주는 궤도 주기의 1/600 */
function stepSize(s, thrusting){
  const r = Math.hypot(s.x, s.y), [mx, my] = moonPos(s.t), dm = Math.hypot(s.x - mx, s.y - my);
  if (thrusting || s.landed || r - SP.RE < SP.ATM_TOP) return .05;
  const te = Math.sqrt(r*r*r/SP.MU), tm = Math.sqrt(dm*dm*dm/SP.MUM);
  return clamp(Math.min(te, tm)*.01, .05, 900);
}
const WARPS = [1, 2, 5, 10, 50, 100, 1000, 10000, 100000];
function maxWarp(s, thrusting){
  if (thrusting) return 5;
  const o = orbitOf(s); if (s.landed) return 100000;
  if (o.b === 'earth' && o.alt < SP.ATM_TOP) return 5;
  if (o.alt < (o.b === 'moon' ? 20000 : 300000)) return 100;
  if (o.alt < 2e7) return 10000;
  return 100000;
}
/* 앞으로의 길 (추력 없이): 지배 천체 기준 좌표로 점들 */
function predict(s0, maxT = 30*86400, N = 5000){
  const s = {x:s0.x, y:s0.y, vx:s0.vx, vy:s0.vy, t:s0.t, th:s0.th, parts:s0.parts.map(q => ({...q, p:0})), landed:null, lit:false};
  if (s0.landed) return {pts:[], hit:null, dom:'earth'};
  const o0 = orbitOf(s0), dom = o0.b, pts = [], t0 = s0.t, [m0x, m0y] = moonPos(t0);
  let hit = null, ang = 0, last = null, near = null;
  for (let i = 0; i < N && s.t - t0 < maxT; i++){
    const h = stepSize(s, false); sfsStep(s, {thr:0, turn:0, sas:'off'}, h);
    const [mx, my] = moonPos(s.t), px = dom === 'moon' ? s.x - mx + m0x : s.x, py = dom === 'moon' ? s.y - my + m0y : s.y;
    if (i % 3 === 0) pts.push([px, py]);
    if (dom === 'earth'){ const dm = Math.hypot(s.x - mx, s.y - my); if (dm < SP.SOI_M*1.5 && (!near || dm < near.d)) near = {d:dm, x:mx, y:my, t:s.t - t0}; }   // 달과 가장 가까울 때 달 자리
    if (s.dead || s.landed){ hit = {x:px, y:py, b:(s.dead || s.touch).b}; pts.push([px, py]); break; }
    const cx = dom === 'moon' ? m0x : 0, cy = dom === 'moon' ? m0y : 0, a = Math.atan2(py - cy, px - cx);
    if (last !== null){ let d = a - last; d = Math.atan2(Math.sin(d), Math.cos(d)); ang += d; } last = a;
    if (Math.abs(ang) > 2*Math.PI + .05 && orbitOf(s).b === dom) break;   // 한 바퀴 돌았으면 그만
  }
  return {pts, hit, dom, near};
}
/* PHYS-END */

/* ═════════ 게임 상태 ═════════ */
const STARTER = [{k:'fair'}, {k:'sat'}, {k:'kt1'}, {k:'kvac'}, {k:'dec'}, {k:'kt2'}, {k:'kero', n:3}];
const SPS = () => { const R = RC(); R.sp = R.sp || {}; const S = R.sp; if (!Array.isArray(S.stack) || !S.stack.length) S.stack = STARTER.map(q => ({...q})); S.station = S.station || []; S.best = S.best || 0; return S; };
const SPX = {pan:[0, 0], mpp:1, sub:'build', sel:null, s:null, c:{thr:0, turn:0, sas:'off'}, warp:0, view:'near', az:-.5, el:.12, zoom:1, mzoom:1, pred:null, predT:0, debris:[], boom:null, msg:null, cat:'top', key:'', t0:0, max:{alt:0, v:0}, shake:0};
const stackCost = st => st.reduce((t, q) => t + SPARTS[q.k].cost*(SPARTS[q.k].cat === 'eng' ? (q.n || 1) : 1), 0);
const hasCtl = parts => parts.some(q => SPARTS[q.k].ctl);
const fmtKm = m => Math.abs(m) >= 1e6 ? `${(m/1000).toLocaleString(undefined, {maximumFractionDigits:0})} km` : Math.abs(m) >= 1e4 ? `${(m/1000).toFixed(1)} km` : `${Math.round(m)} m`;
const fmtV = v => v >= 1000 ? `${(v/1000).toFixed(2)} km/s` : `${Math.round(v)} m/s`;
function stackProblem(st){
  if (!st.length) return '부품이 없어요';
  if (!st.some(q => SPARTS[q.k].ctl)) return '조종할 부품이 없어요 · 맨 위에 탐사선 두뇌나 짐을 올려요';
  if (st.some((q, i) => q.k === 'nose' && i > 0)) return '노즈콘은 맨 위에만 올라가요';
  if (st.some((q, i) => q.k === 'fair' && i > 0)) return '페어링은 맨 위에만 올라가요 (아래 짐을 감싸요)';
  if (st[0].k === 'fair' && !(fairingOf(vesselOf(st)) || {}).n) return '페어링 아래에 감쌀 짐(위성 · 모듈 · 두뇌)을 붙여요';
  const v = vesselOf(st), d = deltaV(v, 1), first = d.st[0];
  if (!first || !engines(v, stagesOf(v)[0].from, stagesOf(v)[0].to, true).length) return '맨 아래 단에 엔진(과 맞는 연료)이 없어요';
  if (first.twr < 1) return `이륙 추력비 ${first.twr.toFixed(2)} · 1보다 커야 떠요 · 엔진을 늘리거나 짐을 줄여요`;
  return '';
}

/* ═════════ 3D 장면 ═════════ */
const xScene = new THREE.Scene(), xEarth = new THREE.Group(), xMoon = new THREE.Group(), xRocket = new THREE.Group(), xDeb = new THREE.Group(), xFx = new THREE.Group(), xMap = new THREE.Group(), xStation = new THREE.Group();
const xSky = {c:new THREE.Color(0x7fb6e8)};
let xFlames = [], xOrbitLine = null, xMoonLine = null, xStars = null, xPadDisc = null, xMoonDisc = null, xAtm = null;
(function(){
  xScene.add(new THREE.HemisphereLight(0xeaf2ff, 0x2a2a30, .55));
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.05); sun.position.set(.6, .5, 1); xScene.add(sun); xScene.add(sun.target);
  // 지구: 적도가 궤도면(XY)에 오게 돌린 구. 발사장(위, 각 π/2)이 꼭짓점에 오도록 경도 512칸
  const tex = canvasTex(2048, 1024, (x, w, h) => {
    x.fillStyle = '#1f5f9e'; x.fillRect(0, 0, w, h);
    const land = (cx, cy, rx, ry, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI*2); x.fill(); };
    seed = 41; for (let i = 0; i < 90; i++){ const cx = srand()*w, cy = h*(.18 + .64*srand()); land(cx, cy, 30 + srand()*170, 20 + srand()*90, srand() < .25 ? '#b39a62' : '#4f8a3c'); }
    land(w*.25, h*.5, 160, 60, '#4f8a3c');   // 발사장 땅 (적도 위, 경도 90°)
    x.fillStyle = '#e4eef8'; x.fillRect(0, 0, w, h*.012); x.fillRect(0, h*.988, w, h*.012);   // (지도는 북극 위에서 내려다봐서 극 얼음을 작게)
  });
  const geo = new THREE.SphereGeometry(SP.RE - 40, 512, 96); geo.rotateX(Math.PI/2);
  const earth = new THREE.Mesh(geo, std(0xffffff, {map:tex, roughness:.9})); xEarth.add(earth);
  xAtm = new THREE.Mesh(new THREE.SphereGeometry(SP.RE + 90000, 128, 48).rotateX(Math.PI/2), new THREE.MeshBasicMaterial({color:0x6fb3ff, transparent:true, opacity:.16, side:THREE.BackSide, depthWrite:false}));
  xEarth.add(xAtm);
  // 발사장: 평평한 땅 · 콘크리트 · 발사탑 (지구 그룹 안, 위쪽 (0, R))
  const pad = new THREE.Group(); pad.position.set(0, SP.RE, 0); xEarth.add(pad);
  xPadDisc = new THREE.Mesh(new THREE.CircleGeometry(30000, 64), std(0x6f9a52, {roughness:1})); xPadDisc.rotation.x = -Math.PI/2; xPadDisc.position.y = -.05; pad.add(xPadDisc);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(60, 1, 60), std(0xa8a49c, {roughness:.95})); slab.position.y = -.5; pad.add(slab);
  const trench = new THREE.Mesh(new THREE.BoxGeometry(10, .3, 40), std(0x3a3a3e)); trench.position.set(0, .02, 0); pad.add(trench);
  const steel = std(0xc0392b, {metalness:.4, roughness:.5}), grey = std(0x8a8f98, {metalness:.5, roughness:.4});
  for (let i = 0; i < 4; i++){ const leg = new THREE.Mesh(new THREE.BoxGeometry(.6, 80, .6), steel); leg.position.set(-12 + (i%2)*5, 40, -2.5 + Math.floor(i/2)*5); pad.add(leg); }
  for (let y = 5; y < 80; y += 6){ const b = new THREE.Mesh(new THREE.BoxGeometry(5.6, .35, 5.6), steel); b.position.set(-9.5, y, 0); pad.add(b); }
  for (const y of [20, 45, 70]){ const arm = new THREE.Mesh(new THREE.BoxGeometry(7, .6, 1.2), grey); arm.position.set(-5.5, y, 0); pad.add(arm); }
  const tank = new THREE.Mesh(new THREE.SphereGeometry(6, 20, 14), std(0xe8e8e8)); tank.position.set(40, 6, -30); pad.add(tank);
  for (let i = 0; i < 30; i++){ const t = new THREE.Mesh(new THREE.ConeGeometry(3 + srand()*3, 9 + srand()*8, 7), std(0x3f6b34, {flatShading:true})); const a = srand()*Math.PI*2, d = 120 + srand()*600; t.position.set(Math.cos(a)*d, 4, Math.sin(a)*d); pad.add(t); }
  // 달
  const mtex = canvasTex(1024, 512, (x, w, h) => { x.fillStyle = '#9a9a9a'; x.fillRect(0, 0, w, h); seed = 77; for (let i = 0; i < 260; i++){ x.fillStyle = srand() < .5 ? 'rgba(60,60,64,.35)' : 'rgba(210,210,210,.25)'; x.beginPath(); x.arc(srand()*w, srand()*h, 3 + srand()*38, 0, Math.PI*2); x.fill(); } });
  const mgeo = new THREE.SphereGeometry(SP.RM - 30, 256, 64); mgeo.rotateX(Math.PI/2);
  xMoon.add(new THREE.Mesh(mgeo, std(0xffffff, {map:mtex, roughness:1})));
  xMoonDisc = new THREE.Mesh(new THREE.CircleGeometry(20000, 64), std(0x9c9c9c, {roughness:1})); xMoonDisc.visible = false; xScene.add(xMoonDisc);
  // 별
  const sg = new THREE.BufferGeometry(), sp = []; seed = 9; for (let i = 0; i < 1500; i++){ const u = srand()*2 - 1, a = srand()*Math.PI*2, r = Math.sqrt(1 - u*u); sp.push(r*Math.cos(a), r*Math.sin(a), u); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  xStars = new THREE.Points(sg, new THREE.PointsMaterial({color:0xffffff, size:1.6, sizeAttenuation:false, transparent:true, opacity:0, depthWrite:false})); xStars.frustumCulled = false; xScene.add(xStars);
  xScene.add(xEarth, xMoon, xRocket, xDeb, xFx, xMap, xStation);
})();
/* 부품 모형 (원점 = 부품 아래 가운데, +Y가 위) */
function partMesh(q){
  const P = SPARTS[q.k], g = new THREE.Group(), r = P.d/2;
  if (P.fair) return g;
  const white = std(0xf4f2ee, {roughness:.5}), dark = std(0x2b2e36, {roughness:.6}), metal = std(0x9aa3b2, {metalness:.8, roughness:.3}), gold = std(0xd8b04a, {metalness:.7, roughness:.35});
  const cyl = (rt, rb, h, m, y = 0, seg = 32) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); c.position.y = y + h/2; g.add(c); return c; };
  if (P.cat === 'tank'){
    cyl(r, r, P.h, P.fuel === 'hyd' ? std(0xe9b066, {roughness:.55}) : white);
    for (const y of [.02, P.h - .12]) cyl(r*1.005, r*1.005, .1, dark, y);
    if (P.h > 6) cyl(r*1.004, r*1.004, P.h*.06, dark, P.h*.55);
  } else if (P.cat === 'eng'){
    if (q.k === 'solid'){ cyl(r, r, P.h*.9, white, P.h*.1); cyl(r*.5, r*.8, P.h*.1, dark); const nose = new THREE.Mesh(new THREE.ConeGeometry(r, r*1.6, 24), white); nose.position.y = P.h + r*.8; g.add(nose); }
    else {
      const n = q.n || 1, ring = n === 1 ? 0 : n <= 4 ? 1.2 : 1.6, bell = Math.min(P.d/2*(n > 1 ? Math.min(1, 2.6/Math.sqrt(n)) : 1), n === 1 ? 9 : Math.max(.35, (P.d > 3.7 ? P.d : 3.7)/2 - ring)), base = std(0x3d4048);   // 여러 개 묶으면 노즐이 탱크 굵기 안에 들어가게
      cyl(1.8, 1.8, .4, base, P.h - .4);
      for (let i = 0; i < n; i++){
        const ctr = n === 9 && i === 8, a = i/(n === 9 ? 8 : n)*Math.PI*2, rr = ctr ? 0 : ring;
        const b = new THREE.Mesh(new THREE.CylinderGeometry(bell*.35, bell, P.h*.75, 24, 1, true), std(q.k === 'kvac' || q.k === 'hydro' ? 0x6b6f78 : 0x3a3a3e, {metalness:.6, roughness:.35, side:THREE.DoubleSide}));
        b.position.set(Math.cos(a)*rr, P.h*.375, Math.sin(a)*rr); g.add(b);
        const ch = new THREE.Mesh(new THREE.CylinderGeometry(bell*.28, bell*.34, P.h*.25, 16), metal); ch.position.set(b.position.x, P.h*.75 + P.h*.1, b.position.z); g.add(ch);
      }
    }
  } else if (q.k === 'dec') cyl(r, r, P.h, dark);
  else if (q.k === 'legs'){ cyl(r*.95, r*.95, P.h, std(0x6b6f78, {metalness:.5})); for (let i = 0; i < 4; i++){ const a = i*Math.PI/2 + Math.PI/4, l = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 4.5, 8), metal); l.position.set(Math.cos(a)*(r + 1), .3, Math.sin(a)*(r + 1)); l.rotation.set(Math.sin(a)*.5, 0, -Math.cos(a)*.5); g.add(l);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, .12, 12), metal); foot.position.set(Math.cos(a)*(r + 2.1), -1.6, Math.sin(a)*(r + 2.1)); g.add(foot); } }
  else if (q.k === 'nose'){ g.add(new THREE.Mesh(ogive(r, P.h, 36), white)); }
  else if (q.k === 'probe'){ cyl(r*.4, r, P.h, dark); const dish = new THREE.Mesh(new THREE.SphereGeometry(.3, 12, 8), gold); dish.position.y = P.h + .2; g.add(dish); }
  else if (q.k === 'sat' || q.k === 'comsat'){
    cyl(r, r, P.h, gold);
    const pw = q.k === 'sat' ? 3 : 6, panel = std(0x1e3a7a, {metalness:.3, roughness:.3, emissive:0x0a1a40, emissiveIntensity:.3});
    for (const s of [-1, 1]){ const p = new THREE.Mesh(new THREE.BoxGeometry(pw, .05, P.h*.7), panel); p.position.set(s*(r + pw/2), P.h/2, 0); p.rotation.x = Math.PI/2; g.add(p); }
    const dish = new THREE.Mesh(new THREE.SphereGeometry(r*.8, 20, 10, 0, Math.PI*2, 0, Math.PI/3), std(0xeeeeee, {side:THREE.DoubleSide})); dish.position.y = P.h + .1; g.add(dish);
  } else if (q.k === 'mod'){
    cyl(r, r, P.h, white); for (const y of [0, P.h - .3]) cyl(r*1.02, r*1.02, .3, metal, y);
    const panel = std(0x1e3a7a, {metalness:.3, roughness:.3}); for (const s of [-1, 1]){ const p = new THREE.Mesh(new THREE.BoxGeometry(9, .06, P.h*.8), panel); p.position.set(s*(r + 4.6), P.h/2, 0); p.rotation.x = Math.PI/2; g.add(p); }
  } else if (q.k === 'base'){
    cyl(r, r, P.h*.7, white); const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI*2, 0, Math.PI/2), std(0xd9e8f5, {roughness:.3})); dome.position.y = P.h*.7; g.add(dome);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .8), std(0xff8a3d, {side:THREE.DoubleSide})); flag.position.set(r*.6, P.h*.7 + r + .6, 0); g.add(flag);
  }
  return g;
}
/* 비행체 모형: 위 → 아래로 쌓기 (원점 = 맨 아래) · 엔진마다 불꽃
   마감(공기역학): 단 사이 인터스테이지가 위 단 엔진을 감싸고, 탱크 밑 엔진부는 스커트로 덮고, 굵기가 줄어드는 곳은 원뿔 어댑터, 맨 위는 페어링(오자이브) */
const xWhite = () => std(0xf6f4ef, {roughness:.38, metalness:.05}), xBlack = () => std(0x1d2026, {roughness:.5, metalness:.2});
function ogive(R, L, seg = 36, p0 = 0, pl = Math.PI*2){   // 접선 오자이브 (페어링 · 노즈콘 앞모양)
  const rho = (R*R + L*L)/(2*R), pts = [];
  for (let i = 0; i <= 24; i++){ const h = L*i/24, y = Math.sqrt(Math.max(0, rho*rho - h*h)) + R - rho; pts.push(new THREE.Vector2(Math.max(.001, y), h)); }   // 밑(h = 0)은 반지름 R, 끝(h = L)은 0
  pts.push(new THREE.Vector2(.001, L)); return new THREE.LatheGeometry(pts, seg, p0, pl);
}
function buildRocket(parts, into = xRocket, flames = true){
  clearGroup(into); if (flames) xFlames = [];
  let y = 0; const from = activeFrom(parts), at = [], fr = fairingOf(parts);
  for (let i = parts.length - 1; i >= 0; i--){
    const q = parts[i], P = SPARTS[q.k];
    at[i] = {y, h:P.h, d:P.d};
    if (!P.fair){ const m = partMesh(q); m.position.y = y; if (fr && i <= fr.n) m.visible = false; into.add(m); }   // 페어링 안의 짐은 접혀 있어 안 보인다
    if (flames && P.cat === 'eng'){
      const fl = new THREE.Mesh(new THREE.ConeGeometry(P.d*.5*(q.n > 1 ? 1.6 : 1), 1, 20, 1, true), new THREE.MeshBasicMaterial({color:q.k === 'hydro' ? 0x9fd8ff : q.k === 'solid' ? 0xffd08a : 0xffb347, transparent:true, opacity:.85, depthWrite:false, blending:THREE.AdditiveBlending}));
      fl.rotation.x = Math.PI; fl.position.y = y; fl.visible = false; fl.userData = {i, base:y, len:P.h*2.2*(q.k === 'big' ? 2 : 1)}; into.add(fl); xFlames.push(fl);
    }
    y += P.h;
  }
  let top = y;
  const add = (geo, mat, yy) => { const m = new THREE.Mesh(geo, mat); m.position.y = yy; into.add(m); return m; };
  for (let i = 0; i < parts.length; i++){
    const q = parts[i], P = SPARTS[q.k], a = at[i];
    // 인터스테이지: 분리기 위가 엔진이면 그 엔진을 감싼다 (팰컨 9처럼 검은 통)
    if (q.k === 'dec' && i > 0 && SPARTS[parts[i - 1].k].cat === 'eng' && parts[i - 1].k !== 'solid'){
      const e = at[i - 1], up = i > 1 ? at[i - 2].d : e.d, R = Math.max(P.d, up)/2, H = P.h + e.h*.98;
      add(new THREE.CylinderGeometry(R, R, H, 40, 1, true), Object.assign(xBlack(), {side:THREE.DoubleSide}), a.y + H/2);
      add(new THREE.CylinderGeometry(R*1.004, R*1.004, .18, 40, 1, true), std(0x9aa3b2, {metalness:.7, roughness:.3}), a.y + H - .09);
    }
    // 엔진부 스커트: 탱크 바로 밑 엔진(고체 빼고)의 위쪽을 탱크 굵기로 덮는다
    if (P.cat === 'eng' && q.k !== 'solid' && i > 0 && SPARTS[parts[i - 1].k].cat === 'tank'){
      const R = at[i - 1].d/2, H = P.h*.32; add(new THREE.CylinderGeometry(R, R*.96, H, 40, 1, true), Object.assign(xWhite(), {side:THREE.DoubleSide}), a.y + P.h - H/2);
      add(new THREE.CircleGeometry(R*.96, 40).rotateX(Math.PI/2), xBlack(), a.y + P.h - H);
    }
    // 어댑터: 아래가 더 굵으면 원뿔로 이어 준다 (페어링 안 · 엔진 · 분리기 위 인터스테이지는 빼고)
    if (i > 0 && !(fr && i - 1 < fr.n + 1)){
      const above = parts[i - 1], Pa = SPARTS[above.k];
      if (Pa.cat !== 'eng' && !Pa.fair && above.k !== 'nose' && P.cat !== 'eng' && a.d > Pa.d + .2){ const H = (a.d - Pa.d)*.55; add(new THREE.CylinderGeometry(Pa.d/2, a.d/2, H, 40), xWhite(), a.y + a.h + H/2); }
    }
  }
  // 페어링: 짐을 감싸는 껍데기 + 오자이브 앞모양 (반쪽 둘로 갈라진다)
  if (fr){
    const yb = at[fr.n].y - .05, R = fr.D/2, g = new THREE.Group(); g.userData.fair = true;
    for (const s2 of [0, 1]){ const half = new THREE.Group(), mat = Object.assign(xWhite(), {side:THREE.DoubleSide});
      const c = new THREE.Mesh(new THREE.CylinderGeometry(R, R, fr.body, 40, 1, true, s2*Math.PI, Math.PI), mat); c.position.y = yb + fr.body/2; half.add(c);
      const o = new THREE.Mesh(ogive(R, 1.4*fr.D, 40, s2*Math.PI, Math.PI), mat); o.position.y = yb + fr.body; half.add(o);
      const seam = new THREE.Mesh(new THREE.BoxGeometry(.04, fr.body, .05), xBlack()); seam.position.set(0, yb + fr.body/2, s2 ? -R : R); half.add(seam);
      half.userData.side = s2 ? -1 : 1; g.add(half); }
    if (fr.D > fr.below + .2){ const H = (fr.D - fr.below)*.6; add(new THREE.CylinderGeometry(R, fr.below/2, H, 40), xWhite(), yb - H/2); }   // 굵은 페어링 받침 (보트 테일)
    into.add(g); top = yb + fr.len;
  }
  into.userData.h = top; into.userData.from = from;
  return top;
}
const rocketH = parts => { const f = fairingOf(parts); return parts.reduce((t, q) => t + SPARTS[q.k].h, 0) + (f ? f.len - f.body + .25 : 0); };

/* ═════════ 들어가기 · 나가기 ═════════ */
function enterSpace(){
  G.mode = 'space'; G.showSettings = false; UI.site = null; SPX.sub = 'build'; SPX.s = null; SPX.view = 'near'; SPX.msg = null;
  SPX.key = ''; xSync(true); renderAll(); hint('우주 발사장이에요 · 오른쪽 카드에서 부품을 쌓고 발사해요 · 화면을 끌면 로켓 둘레를 돌아요');
}
function xSync(force){
  const S = SPS(), key = JSON.stringify([SPX.sub, S.stack]);
  if (SPX.sub !== 'build' || (!force && key === SPX.key)) return; SPX.key = key;
  buildRocket(vesselOf(S.stack));
}
function launch3d(){
  const S = SPS(), why = stackProblem(S.stack), cost = stackCost(S.stack);
  if (why || G.gold < cost) return;
  G.gold -= cost; RC().launches = (RC().launches || 0) + 1;
  const parts = vesselOf(S.stack), s = {x:0, y:SP.RE, vx:0, vy:0, t:0, th:Math.PI/2, parts, landed:{b:'earth', a:Math.PI/2}, lit:false, dom:'earth'};
  landedFollow(s, 0);
  Object.assign(SPX, {sub:'flight', s, c:{thr:0, turn:0, sas:'off'}, warp:0, view:'near', pred:null, predT:0, debris:[], boom:null, msg:{t:`발사 준비 · 비용 ${gfmt(cost)} · 추력을 올리면 떠요`}, max:{alt:0, v:0}, zoom:1, mzoom:1});
  buildRocket(parts); renderAll(); saveGame();
}
function endFlight(){ SPX.sub = 'build'; SPX.s = null; SPX.view = 'near'; clearGroup(xDeb); clearGroup(xFx); SPX.debris = []; SPX.boom = null; xOrbit(null); SPX.key = ''; xSync(true); renderAll(); }

/* ═════════ 짐 배치 ═════════ */
function deployInfo(s){
  if (!s || s.dead) return null;
  const i = s.parts.findIndex(q => SPARTS[q.k].pay); if (i < 0) return null;
  if (s.parts[0].k === 'fair') return {i, k:s.parts[i].k, P:SPARTS[s.parts[i].k], ok:false, why:'먼저 페어링을 벗겨요 (「페어링」 버튼 · F)'};
  const k = s.parts[i].k, P = SPARTS[k], o = orbitOf(s), inOrbit = !s.landed && o.b === 'earth' && o.E < 0;
  let ok = false, why = '';
  if (P.pay === 'sat'){ ok = inOrbit && o.pe > 140e3; why = '지구 궤도에서 근지점이 140 km 위여야 해요'; }
  else if (P.pay === 'geo'){ const G0R = 35786e3; ok = inOrbit && Math.abs(o.ap - G0R) < 1.5e6 && Math.abs(o.pe - G0R) < 1.5e6; why = '원지점 · 근지점 둘 다 35,786 km ± 1,500 km'; }
  else if (P.pay === 'mod'){ ok = inOrbit && o.pe > 300e3 && o.ap < 500e3; why = '근지점 300 km 위 · 원지점 500 km 아래 (정거장 궤도)'; }
  else if (P.pay === 'moon'){ ok = !!(s.landed && s.landed.b === 'moon'); why = '달에 내려앉아야 해요'; }
  return {i, k, P, ok, why};
}
function deploy(){
  const s = SPX.s, d = deployInfo(s); if (!d || !d.ok) return;
  const R = RC(), S = SPS(); s.parts.splice(d.i, 1); buildRocket(s.parts);
  const dk = d.P.pay === 'mod' ? 'iss' : d.P.pay, first = !R.col[dk];
  if (d.P.pay === 'mod'){ S.station.push({k:['hab', 'lab', 'sol'][S.station.length % 3], at:G.wave}); if (first) R.col.iss = G.wave; SPX.msg = {t:`🛸 정거장 모듈 배치! 정거장 모듈 ${S.station.length}개${first ? ' · 우주 정거장 완성 · 밤마다 +' + DEST.iss.inc.toLocaleString() + 'G' : ''}`}; }
  else { if (first) R.col[dk] = G.wave; SPX.msg = {t:`${DEST[dk].ic} ${DEST[dk].name} 배치!${first ? ` 밤마다 +${DEST[dk].inc.toLocaleString()}G` : ' (이미 있어서 기념으로만)'}`}; }
  hint(SPX.msg.t); saveGame(); renderAll();
}
function stageNow(){
  const s = SPX.s; if (!s || s.dead) return; const i = lastDec(s.parts); if (i < 0) return;
  const below = s.parts.slice(i + 1); s.parts = s.parts.slice(0, i); s.lit = false;
  // 떨어진 단: 같은 자리 · 속도로 따로 날아간다 (조금 뒤로 밀려남)
  const g = new THREE.Group(); buildRocket(below, g, false); xDeb.add(g);
  const up = [Math.cos(s.th), Math.sin(s.th)];
  SPX.debris.push({g, s:{x:s.x, y:s.y, vx:s.vx - up[0]*3, vy:s.vy - up[1]*3, t:s.t, th:s.th, parts:below.map(q => ({...q, p:0})), landed:null, lit:false}, life:40});
  // 남은 비행체의 원점(맨 아래)은 위로 올라간다
  const lift = rocketH(below) + SPARTS.dec.h; s.x += up[0]*lift; s.y += up[1]*lift;
  buildRocket(s.parts); renderAll();
}

/* 페어링 벗기기: 두 반쪽이 양옆으로 벌어지며 떨어진다 (공기 속에서 벗기면 짐이 그대로 공기를 맞는다) */
function fairingDrop(){
  const s = SPX.s; if (!s || s.dead || !s.parts.length || s.parts[0].k !== 'fair') return;
  const fr = fairingOf(s.parts), shell = xRocket.children.find(o => o.userData.fair);
  s.parts = s.parts.slice(1);   // (페어링 높이는 0이라 아래 높이 계산은 그대로)
  const up = [Math.cos(s.th), Math.sin(s.th)], side = [up[1], -up[0]];
  // 반쪽마다 자기 가운데를 중심으로 돌게: 페어링 가운데 높이 cy만큼 내려 놓고, 그 자리에서 날려 보낸다
  const cy = s.parts.reduce((t, q) => t + SPARTS[q.k].h, 0) - (fr.body - .3) - .05 + fr.len/2;
  if (shell){ for (const half of [...shell.children]){ const g = new THREE.Group(), k = half.userData.side; half.position.y = -cy; g.add(half); xDeb.add(g);
    SPX.debris.push({g, s:{x:s.x + up[0]*cy + side[0]*fr.D*.3*k, y:s.y + up[1]*cy + side[1]*fr.D*.3*k, vx:s.vx + side[0]*3*k, vy:s.vy + side[1]*3*k, t:s.t, th:s.th, parts:[{k:'fair', n:1, p:0, m:fr.m/2}], landed:null, lit:false}, life:25, spin:-.35*k}); } }
  buildRocket(s.parts); SPX.msg = {t:`페어링을 벗겼어요${Math.hypot(s.x, s.y) - SP.RE < 80000 ? ' · 아직 공기가 짙어서 짐이 바람을 맞아요' : ''}`}; renderAll();
}
/* ═════════ 매 프레임 ═════════ */
function xTick(dt, time){
  const s = SPX.s;
  if (SPX.sub === 'flight' && s){
    const K = G.keys, c = SPX.c;
    // 키보드: A/D · ←/→ 돌기, W/S · Shift/Ctrl 추력, X 끄기 · Z 최대
    let turn = SPX.turnBtn || 0; if (K.a || K.arrowleft) turn += 1; if (K.d || K.arrowright) turn -= 1; c.turn = clamp(turn, -1, 1);
    if (K.w || K.shift || K.arrowup) setThr(c.thr + dt*.8); if (K.s || K.control || K.arrowdown) setThr(c.thr - dt*.8);
    if (!hasCtl(s.parts)) c.turn = 0;
    // 물리: 실제 시간 × 가속, 걸음은 상황 따라 · 한 프레임 최대 3000걸음
    const thrusting = c.thr > 0 && thrustOf(s.parts, c.thr, 0, s.lit).F > 0 || s.lit && s.parts.some(q => q.k === 'solid' && q.p > 0);
    const mw = maxWarp(s, thrusting); while (SPX.warp > 0 && WARPS[SPX.warp] > mw) SPX.warp--;
    let T = Math.min(dt, .05)*WARPS[SPX.warp], n = 0;
    while (T > 1e-6 && n < 3000 && !s.dead){ const h = Math.min(T, stepSize(s, thrusting)); sfsStep(s, s.parts.length && hasCtl(s.parts) ? c : {...c, turn:0, sas:'off'}, h); T -= h; n++; }
    if (s.touch){ const tb = s.touch; s.touch = null; SPX.warp = 0; SPX.msg = {t:tb.b === 'moon' ? `🌕 달에 내려앉았어요 (${tb.u.toFixed(1)} m/s)` : `착지했어요 (${tb.u.toFixed(1)} m/s)`}; renderAll(); }
    if (s.dead && !SPX.boom){ SPX.boom = {t:0}; SPX.warp = 0; c.thr = 0; SPX.msg = {t:`💥 ${s.dead.b === 'moon' ? '달에' : '땅에'} ${s.dead.why}`, bad:true}; boomFx(); renderAll(); }
    for (const d of SPX.debris){ let tt = Math.min(dt, .05)*WARPS[SPX.warp], k = 0; while (tt > 1e-6 && k < 200 && !d.s.dead && !d.s.landed){ const h = Math.min(tt, stepSize(d.s, false)); sfsStep(d.s, {thr:0, turn:0, sas:'off'}, h); tt -= h; k++; } d.life -= dt; }
    for (const d of SPX.debris.filter(q => q.life <= 0 || q.s.dead)){ xDeb.remove(d.g); dispose(d.g); }
    SPX.debris = SPX.debris.filter(q => q.life > 0 && !q.s.dead);
    const o = orbitOf(s); SPX.max.alt = Math.max(SPX.max.alt, o.b === 'earth' ? o.alt : 0); SPX.max.v = Math.max(SPX.max.v, o.v);
    SPX.predT -= dt; if (SPX.predT <= 0){ SPX.predT = SPX.view === 'map' ? .35 : 1; SPX.pred = s.dead ? null : predict(s); }
    if (Math.floor(time*4) !== SPX.hudT){ SPX.hudT = Math.floor(time*4); xHud(); }
    // 불꽃: 추력 × 높이(공기가 옅으면 넓게 퍼짐)
    const pr = pressure(o.b === 'earth' ? o.alt : 1e9), from = activeFrom(s.parts), es = new Set(engines(s.parts, from, s.parts.length, s.lit).map(e => e.i));
    for (const fl of xFlames){ const q = s.parts[fl.userData.i], on = !s.dead && q && es.has(fl.userData.i) && (q.k === 'solid' ? s.lit : c.thr > 0);
      fl.visible = on; if (on){ const k = (q.k === 'solid' ? 1 : .35 + .65*c.thr)*(1 + Math.random()*.08), wide = 1 + 2.2*(1 - pr); fl.scale.set(wide, fl.userData.len*k, wide); fl.position.y = fl.userData.base - fl.userData.len*k/2; } }
  }
  if (SPX.boom){ SPX.boom.t += dt; for (const p of xFx.children){ p.position.addScaledVector(p.userData.v, dt); p.userData.v.multiplyScalar(.98); p.material.opacity = Math.max(0, 1 - SPX.boom.t/2.5); } }
  xPlace(time);
}
function setThr(v){ SPX.c.thr = clamp(v, 0, 1); const r = document.getElementById('sfThr'); if (r && document.activeElement !== r) r.value = Math.round(SPX.c.thr*100); const b = document.getElementById('sfThrV'); if (b) b.textContent = `${Math.round(SPX.c.thr*100)}%`; }
function boomFx(){
  clearGroup(xFx); xRocket.visible = false;
  for (let i = 0; i < 60; i++){ const m = new THREE.Mesh(new THREE.SphereGeometry(1 + Math.random()*3, 8, 6), new THREE.MeshBasicMaterial({color:i % 3 ? 0xff8a3d : 0xffe08a, transparent:true, depthWrite:false}));
    m.userData.v = V(Math.random() - .5, Math.random() - .2, Math.random() - .5).multiplyScalar(40); xFx.add(m); }
}
/* 자리 잡기: 원점 O(실수 64비트)를 빼서 그린다 (가까이 = 로켓, 지도 = 지배 천체) */
function xFocus(){
  const s = SPX.s;
  if (SPX.sub === 'flight' && s){
    if (SPX.view === 'map'){ const o = orbitOf(s); if (o.b === 'moon'){ const [mx, my] = moonPos(s.t); return [mx, my, s.t]; } return [0, 0, s.t]; }
    return [s.x, s.y, s.t];
  }
  if (SPX.sub === 'station') return [0, SP.RE + 400e3, 0];
  return [0, SP.RE, 0];   // 조립: 발사대
}
function xPlace(time){
  const s = SPX.s, [ox, oy, t] = xFocus(), map = SPX.view === 'map' && SPX.sub === 'flight';
  xEarth.position.set(-ox, -oy, 0); xEarth.rotation.z = -SP.OMEGA*t;
  const [mx, my] = moonPos(t); xMoon.position.set(mx - ox, my - oy, 0); xMoon.rotation.z = -SP.NM*t + Math.PI;
  // 로켓 (조립 중엔 발사대 위)
  xRocket.visible = !(s && s.dead) && !map && SPX.sub !== 'station'; xStation.visible = SPX.sub === 'station';
  if (SPX.sub === 'flight' && s){ xRocket.position.set(s.x - ox, s.y - oy, 0); xRocket.rotation.set(0, 0, s.th - Math.PI/2); xFx.position.set(s.x - ox, s.y - oy, 0); }
  else { xRocket.position.set(0, 0, 0); xRocket.rotation.set(0, 0, 0); }
  for (const d of SPX.debris){ if (d.spin) d.s.th += d.spin*.016; d.g.position.set(d.s.x - ox, d.s.y - oy, 0); d.g.rotation.z = d.s.th - Math.PI/2; d.g.visible = !map; }
  // 달 착륙용 평평한 땅 (달에서 20 km 아래로 오면)
  let md = null; if (s){ const dx = s.x - mx, dy = s.y - my, dm = Math.hypot(dx, dy); if (dm - SP.RM < 20000){ md = Math.atan2(dy, dx); } }
  xMoonDisc.visible = !!md && !map; if (md !== null){ xMoonDisc.position.set(mx + SP.RM*Math.cos(md) - ox, my + SP.RM*Math.sin(md) - oy, 0); xMoonDisc.quaternion.setFromUnitVectors(V(0, 0, 1), V(Math.cos(md), Math.sin(md), 0)); }
  xPadDisc.visible = !map;
  // 하늘: 높이 따라 파랑 → 검정, 별
  const alt = SPX.sub === 'station' ? 400e3 : s ? Math.hypot(s.x, s.y) - SP.RE : 0, k = clamp(alt/60000, 0, 1);
  xSky.c.setRGB(.5*(1 - k) + .02*k, .71*(1 - k) + .03*k, .91*(1 - k) + .06*k); if (map) xSky.c.setRGB(.01, .015, .04);
  xStars.material.opacity = map ? .9 : clamp((alt - 30000)/50000, 0, .9); xStars.position.copy(camera.position);
  xStars.scale.setScalar(Math.max(10, camera.far*.5));
  xAtm.visible = true;
  xMapPlace(ox, oy);
}
/* 지도: 앞으로의 길 · 달 궤도 */
function xOrbit(pts){ if (xOrbitLine){ xMap.remove(xOrbitLine); dispose(xOrbitLine); xOrbitLine = null; } if (!pts || pts.length < 2) return; }
function xMapPlace(ox, oy){
  const map = SPX.view === 'map' && SPX.sub === 'flight', P = SPX.pred;
  if (!xMoonLine){ const pts = []; for (let i = 0; i <= 256; i++){ const a = i/256*Math.PI*2; pts.push(new THREE.Vector3(SP.DM*Math.cos(a), SP.DM*Math.sin(a), 0)); } xMoonLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({color:0x8a94a8, transparent:true, opacity:.5})); xMoonLine.frustumCulled = false; xMap.add(xMoonLine); }
  xMoonLine.visible = map; xMoonLine.position.set(-ox, -oy, 0);
  if (!xOrbitLine){ xOrbitLine = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({color:0x8af0ff, side:THREE.DoubleSide, depthWrite:false, depthTest:false})); xOrbitLine.frustumCulled = false; xOrbitLine.renderOrder = 20; xMap.add(xOrbitLine); }
  const show = !!(P && P.pts.length > 1) && map;
  xOrbitLine.visible = show;
  if (show){   // 띠(리본)로 그린다: 화면에서 약 2.5픽셀 굵기
    const w = camera.position.z*Math.tan(rad(camera.fov/2))*2/stage.clientHeight*1.8, n = P.pts.length, pos = new Float32Array(n*6), idx = [];
    for (let i = 0; i < n; i++){ const a0 = P.pts[Math.max(0, i - 1)], a1 = P.pts[Math.min(n - 1, i + 1)], dx = a1[0] - a0[0], dy = a1[1] - a0[1], l = Math.hypot(dx, dy) || 1, nx = -dy/l*w, ny = dx/l*w, x = P.pts[i][0] - ox, y = P.pts[i][1] - oy;
      pos.set([x + nx, y + ny, 0, x - nx, y - ny, 0], i*6); if (i < n - 1) idx.push(2*i, 2*i + 1, 2*i + 2, 2*i + 1, 2*i + 3, 2*i + 2); }
    xOrbitLine.geometry.dispose(); xOrbitLine.geometry = new THREE.BufferGeometry(); xOrbitLine.geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3)); xOrbitLine.geometry.setIndex(idx);
  }
}

/* ═════════ 카메라 ═════════ */
const _camGoal72 = window.camGoal;
window.camGoal = function(){
  if (G.mode !== 'space') return _camGoal72();
  const s = SPX.s, fov = rad(camera.fov/2);
  if (SPX.sub === 'flight' && s && SPX.view === 'map'){
    // 앞으로의 길(+ 로켓)에 맞춰 화면을 잡는다: 닫힌 궤도면 천체가 통째로, 준궤도 · 포물선이면 그 호만 크게. 끌면 옮기고(SPX.pan) ◎로 돌아온다
    const [fx, fy] = xFocus(), o = orbitOf(s), R = o.b === 'moon' ? SP.RM : SP.RE;
    let x0 = s.x - fx, x1 = x0, y0 = s.y - fy, y1 = y0;
    if (SPX.pred) for (const p of SPX.pred.pts){ const px = p[0] - fx, py = p[1] - fy; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
    // 계기판(위) · 버튼(아래) · 확대 · 추력 막대(양옆)를 빼고 남는 칸에 맞춘다
    const W = stage.clientWidth, H = stage.clientHeight, top = 160, bot = W < 600 ? 200 : 125, aw = Math.max(120, W - 150), ah = Math.max(120, H - top - bot);
    const mpp0 = Math.min(SP.DM*2.6/H, Math.max(50000/ah, (x1 - x0)/aw, (y1 - y0)/ah)*1.12), half = mpp0*H/2;
    const dist = half/Math.tan(fov)/SPX.mzoom, cx = (x0 + x1)/2 + SPX.pan[0], cy = (y0 + y1)/2 + SPX.pan[1] - (bot - top)/2*mpp0/SPX.mzoom;
    SPX.mpp = 2*dist*Math.tan(fov)/stage.clientHeight; void R;
    goalPos.set(cx, cy, dist); goalLook.set(cx, cy, 0); camera.up.set(0, 1, 0); xCam(dist/2000, dist*4); return 1;
  }
  if (SPX.sub === 'flight' && s){
    const h = xRocket.userData.h || 30, up = V(Math.cos(s.th), Math.sin(s.th), 0), rad0 = V(s.x, s.y, 0).normalize(), dist = Math.max(28, h*1.7)*(camera.aspect < 1 ? 1.7 : 1)/SPX.zoom;
    const ctr = up.clone().multiplyScalar(h*.45), el = .18;
    goalPos.copy(ctr).addScaledVector(rad0, dist*Math.sin(el)).add(V(0, 0, dist*Math.cos(el))); goalLook.copy(ctr);
    camera.up.copy(rad0); xCam(Math.max(.3, dist/300), 4e8); return 1;
  }
  if (SPX.sub === 'station'){
    const L = Math.max(30, SPS().station.length*14), dist = L*1.6*(camera.aspect < 1.1 ? 1.6 : 1)/SPX.zoom, T = V(0, 0, 0), ce = Math.cos(SPX.el + .25), se = Math.sin(SPX.el + .25), c = CARDS.get('site');
    if (c){ const ppm = stage.clientHeight/(2*dist*Math.tan(fov)); if (!narrowUI()) T.add(V(Math.cos(SPX.az), 0, -Math.sin(SPX.az)).multiplyScalar((c.el.offsetWidth + 24)/2/ppm)); else T.y -= c.el.offsetHeight/2/ppm; }
    goalPos.set(T.x + dist*ce*Math.sin(SPX.az), T.y + dist*se, T.z + dist*ce*Math.cos(SPX.az)); goalLook.copy(T); camera.up.set(0, 1, 0); xCam(1, 4e8); return 1;
  }
  // 조립: 발사대 둘레를 돈다 (카드 자리만큼 비켜서)
  const h = xRocket.userData.h || 30, dist = Math.max(30, h*1.55 + 14)*(camera.aspect < 1.1 ? 1.5 : 1)/SPX.zoom, c = CARDS.get('site');
  let sx = 0, sy = 0; if (c){ const ppm = stage.clientHeight/(2*dist*Math.tan(fov)); if (!narrowUI()) sx = (c.el.offsetWidth + 24)/2/ppm; else sy = c.el.offsetHeight/2/ppm; }
  const T = V(0, h*.5, 0), ce = Math.cos(SPX.el), se = Math.sin(SPX.el), right = V(Math.cos(SPX.az), 0, -Math.sin(SPX.az));
  T.add(right.multiplyScalar(sx)); T.y -= sy;
  goalPos.set(T.x + dist*ce*Math.sin(SPX.az), Math.max(2, T.y + dist*se), T.z + dist*ce*Math.cos(SPX.az)); goalLook.copy(T); camera.up.set(0, 1, 0);
  xCam(.5, 4e7); return 1;
};
function xCam(n, f){ if (camera.near !== n || camera.far !== f){ camera.near = n; camera.far = f; camera.updateProjectionMatrix(); } }

/* ═════════ 끌기 · 확대 ═════════ */
const xPtr = new Map(); let xPinch = 0;
stage.addEventListener('pointerdown', ev => {
  if (G.mode !== 'space' || ev.target !== canvas) return;
  ev.stopPropagation(); try { canvas.setPointerCapture(ev.pointerId); } catch(e){}
  xPtr.set(ev.pointerId, {x:ev.clientX, y:ev.clientY});
  if (xPtr.size === 2){ const [a, b] = [...xPtr.values()]; xPinch = Math.hypot(a.x - b.x, a.y - b.y); }
}, true);
stage.addEventListener('pointermove', ev => {
  if (G.mode !== 'space' || !xPtr.has(ev.pointerId)) return;
  ev.stopPropagation(); const p = xPtr.get(ev.pointerId), dx = ev.clientX - p.x, dy = ev.clientY - p.y; p.x = ev.clientX; p.y = ev.clientY;
  if (xPtr.size === 2){ const [a, b] = [...xPtr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (xPinch > 0) xZoom(d/xPinch); xPinch = d; return; }
  if (SPX.sub !== 'flight'){ SPX.az -= dx*.007; SPX.el = clamp(SPX.el + dy*.004, -.1, 1.2); }
  else if (SPX.view === 'map'){ SPX.pan[0] -= dx*SPX.mpp; SPX.pan[1] += dy*SPX.mpp; }   // 지도: 한 손가락으로 끌어 옮기기
}, true);
for (const t of ['pointerup', 'pointercancel']) stage.addEventListener(t, ev => { if (G.mode !== 'space' || !xPtr.has(ev.pointerId)) return; ev.stopPropagation(); xPtr.delete(ev.pointerId); if (xPtr.size < 2) xPinch = 0; }, true);
stage.addEventListener('wheel', ev => { if (G.mode !== 'space') return; ev.preventDefault(); xZoom(ev.deltaY > 0 ? .88 : 1.14); }, {passive:false});
function xZoom(f){ if (SPX.view === 'map' && SPX.sub === 'flight') SPX.mzoom = clamp(SPX.mzoom*f, .3, 400); else SPX.zoom = clamp(SPX.zoom*f, .05, 8); }

/* ═════════ 비행 화면 (HUD · 조종) ═════════ */
const sfHud = document.createElement('div'); sfHud.id = 'sfHud'; sfHud.hidden = true;
sfHud.innerHTML = `<div class="sf-tel" id="sfTel"></div><div class="sf-msg" id="sfMsg" hidden></div><div id="sfMarks"></div><div class="sf-zoom" id="sfZoom" hidden><button type="button" data-sf="zin" aria-label="확대">＋</button><button type="button" data-sf="zout" aria-label="축소">－</button><button type="button" data-sf="center" id="sfCenter" aria-label="다시 맞추기">◎</button></div>
  <div class="sf-thr"><b id="sfThrV">0%</b><input id="sfThr" type="range" min="0" max="100" step="1" value="0" aria-label="추력"><span>추력</span></div>
  <div class="sf-ctl">
    <div class="sf-row"><button type="button" data-sf="left" aria-label="왼쪽으로 돌기">⟲</button><button type="button" data-sf="right" aria-label="오른쪽으로 돌기">⟳</button>
      <button type="button" data-sf="sas" id="sfSas">자세 · 끔</button><button type="button" data-sf="stage" id="sfStage">단 분리</button><button type="button" data-sf="fair" id="sfFair" hidden>페어링</button><button type="button" data-sf="deploy" id="sfDep" class="go">배치</button></div>
    <div class="sf-row"><button type="button" data-sf="warpDown" aria-label="시간 느리게">◀◀</button><b id="sfWarp">×1</b><button type="button" data-sf="warpUp" aria-label="시간 빠르게">▶▶</button>
      <button type="button" data-sf="map" id="sfMap">지도</button><button type="button" data-sf="full">최대</button><button type="button" data-sf="cut">0</button><button type="button" data-sf="end" id="sfEnd">끝내기</button></div>
  </div>`;
stage.appendChild(sfHud);
for (const ev of ['pointerdown', 'touchstart', 'wheel']) sfHud.addEventListener(ev, e => e.stopPropagation(), {passive:true});
sfHud.addEventListener('pointerdown', ev => { const b = ev.target.closest('[data-sf]'); if (!b) return; if (b.dataset.sf === 'left') SPX.turnBtn = 1; if (b.dataset.sf === 'right') SPX.turnBtn = -1; });
for (const t of ['pointerup', 'pointercancel', 'pointerleave']) sfHud.addEventListener(t, () => { SPX.turnBtn = 0; });
sfHud.addEventListener('click', ev => { const b = ev.target.closest('[data-sf]'); if (!b || b.disabled) return; sfAct(b.dataset.sf); });
sfHud.addEventListener('input', ev => { if (ev.target.id === 'sfThr') setThr(+ev.target.value/100); });
const SAS_ORDER = ['off', 'pro', 'retro', 'up'], SAS_NAME = {off:'끔', pro:'진행 방향', retro:'역방향', up:'수직'};
function sfAct(a){
  const s = SPX.s; if (!s) return;
  if (a === 'end'){ if (!s.dead && !SPX.endAsk && !(s.landed && s.landed.b === 'earth' && s.t < 1)){ SPX.endAsk = true; SPX.msg = {t:'한 번 더 누르면 비행을 끝내요 (로켓은 우주에 두고 나와요)'}; xHud(); setTimeout(() => { SPX.endAsk = false; }, 3000); return; } SPX.endAsk = false; return endFlight(); }
  if (s.dead) return;
  if (a === 'sas') SPX.c.sas = SAS_ORDER[(SAS_ORDER.indexOf(SPX.c.sas) + 1) % SAS_ORDER.length];
  else if (a === 'stage') stageNow();
  else if (a === 'fair') fairingDrop();
  else if (a === 'deploy') deploy();
  else if (a === 'warpUp') SPX.warp = Math.min(WARPS.length - 1, SPX.warp + 1);
  else if (a === 'warpDown') SPX.warp = Math.max(0, SPX.warp - 1);
  else if (a === 'map'){ SPX.view = SPX.view === 'map' ? 'near' : 'map'; SPX.predT = 0; SPX.pan = [0, 0]; SPX.mzoom = 1; }
  else if (a === 'center'){ SPX.pan = [0, 0]; SPX.mzoom = 1; }
  else if (a === 'zin') xZoom(1.5);
  else if (a === 'zout') xZoom(1/1.5);
  else if (a === 'full') setThr(1);
  else if (a === 'cut') setThr(0);
  xHud();
}
window.addEventListener('keydown', ev => {
  if (G.mode !== 'space' || SPX.sub !== 'flight' || ['INPUT', 'SELECT', 'TEXTAREA'].includes(ev.target.tagName)) return;
  const k = ev.key.toLowerCase(), m = {' ':'stage', m:'map', t:'sas', ',':'warpDown', '.':'warpUp', x:'cut', z:'full', b:'deploy', f:'fair'}[k];
  if (m){ ev.preventDefault(); sfAct(m); }
});
function xHud(){
  const on = G.mode === 'space' && SPX.sub === 'flight' && !!SPX.s; sfHud.hidden = !on; if (!on) return;
  if (SPX.msg && !SPX.msg.bad){ SPX.msg.at = SPX.msg.at || performance.now(); if (performance.now() - SPX.msg.at > 6000) SPX.msg = null; }
  const s = SPX.s, o = orbitOf(s), m = vMass(s.parts), pr = pressure(o.b === 'earth' ? o.alt : 1e9), T = thrustOf(s.parts, 1, pr, true), dv = deltaV(s.parts, 0).dv;
  const g = o.b === 'moon' ? SP.MUM/((o.alt + SP.RM)**2) : SP.MU/((o.alt + SP.RE)**2), body = o.b === 'moon' ? '달' : '지구';
  const fuelSt = (() => { let p = 0, p0 = 0; for (let i = activeFrom(s.parts); i < s.parts.length; i++){ const q = s.parts[i], P = SPARTS[q.k]; if (P.p){ p += q.p; p0 += P.p*(P.cat === 'eng' ? q.n : 1); } } return p0 ? p/p0 : 0; })();
  const row = (k, v, cls = '') => `<div class="${cls}"><span>${k}</span><b>${v}</b></div>`;
  const ap = o.ap === Infinity ? '탈출 궤도' : fmtKm(o.ap), pe = fmtKm(o.pe);
  $('sfTel').innerHTML = `${row(`${body} 고도`, fmtKm(o.alt))}${o.b === 'earth' && o.alt < 60000 ? row('땅 기준 속도', fmtV(Math.hypot(s.vx - earthSpin(s.x, s.y)[0], s.vy - earthSpin(s.x, s.y)[1]))) : row('궤도 속도', fmtV(o.v))}${row('원지점', ap)}${row('근지점', pe, o.pe > 140e3 && o.b === 'earth' ? 'ok' : o.pe < 0 ? 'warn' : '')}
    ${row('추력비', m ? (T.F/(m*g)).toFixed(2) : '0')}${row('남은 Δv', fmtV(dv))}${row('이 단 연료', `${Math.round(fuelSt*100)}%`)}${row('비행', fmtT(s.t))}`;
  const d = deployInfo(s), dep = $('sfDep'); dep.hidden = !d; if (d){ dep.disabled = !d.ok; dep.textContent = d.ok ? `${d.P.name} 배치!` : `배치: ${d.P.name}`; if (!d.ok) dep.dataset.why = d.why; else delete dep.dataset.why; }
  $('sfStage').disabled = lastDec(s.parts) < 0 || !!s.dead; $('sfFair').hidden = !(s.parts.length && s.parts[0].k === 'fair') || !!s.dead; $('sfSas').textContent = `자세 · ${SAS_NAME[SPX.c.sas]}`; $('sfSas').setAttribute('aria-pressed', SPX.c.sas !== 'off');
  $('sfWarp').textContent = `×${WARPS[SPX.warp].toLocaleString()}`; $('sfMap').setAttribute('aria-pressed', SPX.view === 'map'); $('sfZoom').hidden = false; $('sfCenter').hidden = SPX.view !== 'map'; $('sfEnd').textContent = s.dead ? '발사장으로' : '끝내기';
  const mg = $('sfMsg'), msg = SPX.msg; mg.hidden = !msg; if (msg){ mg.textContent = msg.t; mg.classList.toggle('bad', !!msg.bad); }
  setThr(SPX.c.thr);
}
const fmtT = t => { const d = Math.floor(t/86400), h = Math.floor(t/3600) % 24, mi = Math.floor(t/60) % 60, se = Math.floor(t) % 60; return d ? `${d}일 ${h}시간` : h ? `${h}:${String(mi).padStart(2, '0')}:${String(se).padStart(2, '0')}` : `${mi}:${String(se).padStart(2, '0')}`; };
/* 지도 표시: 로켓 · 원지점 · 근지점 (화면 좌표로) */
function xMarks(){
  const box = $('sfMarks'); if (!box) return;
  if (!(G.mode === 'space' && SPX.sub === 'flight' && SPX.view === 'map' && SPX.s)){ if (box.innerHTML) box.innerHTML = ''; return; }
  const s = SPX.s, [ox, oy] = xFocus(), W = stage.clientWidth, H = stage.clientHeight;
  const at = (x, y) => { const v = V(x - ox, y - oy, 0).project(camera); return [(v.x + 1)/2*W, (1 - v.y)/2*H]; };
  const o = orbitOf(s), items = [];
  const [rx, ry] = at(s.x, s.y); items.push(`<i class="sf-me" style="left:${rx}px;top:${ry}px;transform:translate(-50%,-50%) rotate(${-s.th + Math.PI/2}rad)">▲</i>`);
  if (SPX.pred && SPX.pred.pts.length > 2 && !s.landed){
    const [cx, cy] = o.b === 'moon' ? moonPos(s.t) : [0, 0]; let mx = null, mn = null;
    for (const p of SPX.pred.pts){ const r = Math.hypot(p[0] - cx, p[1] - cy); if (!mx || r > mx.r) mx = {p, r}; if (!mn || r < mn.r) mn = {p, r}; }
    const R = o.b === 'moon' ? SP.RM : SP.RE;
    const hitMoon = SPX.pred.hit && SPX.pred.hit.b === 'moon';
    if (o.ap !== Infinity && mx && !hitMoon){ const [x, y] = at(mx.p[0], mx.p[1]); items.push(`<i class="sf-ap" style="left:${x}px;top:${y}px">원 ${fmtKm(mx.r - R)}</i>`); }
    if (mn && o.pe > -R*.9){ const [x, y] = at(mn.p[0], mn.p[1]); items.push(`<i class="sf-pe" style="left:${x}px;top:${y}px">근 ${fmtKm(mn.r - R)}</i>`); }
    if (SPX.pred.hit && !hitMoon){ const [x, y] = at(SPX.pred.hit.x, SPX.pred.hit.y); items.push(`<i class="sf-hit" style="left:${x}px;top:${y}px">✕ 충돌</i>`); }
  }
  if (SPX.pred && SPX.pred.near){ const n = SPX.pred.near, [gx, gy] = at(n.x, n.y); items.push(`<i class="sf-moon ghost" style="left:${gx}px;top:${gy}px"><b></b>${fmtT(n.t)} 뒤 달${SPX.pred.hit && SPX.pred.hit.b === 'moon' ? '에 닿아요' : ` · ${fmtKm(Math.max(0, n.d - SP.RM))} 옆`}</i>`); }
  const [mx2, my2] = moonPos(s.t), [lx, ly] = at(mx2, my2); items.push(`<i class="sf-moon" style="left:${lx}px;top:${ly}px"><b></b>달</i>`);
  { const [ex, ey] = at(0, 0); items.push(`<i class="sf-earth" style="left:${ex}px;top:${ey}px">지구</i>`); }
  box.innerHTML = items.join('');
}

/* ═════════ 정거장 모형 · 탐사대 ═════════ */
function buildStation(){
  clearGroup(xStation); const st = SPS().station; if (!st.length) return;
  const white = std(0xf4f2ee), metal = std(0x9aa3b2, {metalness:.8, roughness:.3}), panel = std(0x1e3a7a, {metalness:.3, roughness:.3, emissive:0x0a1a40, emissiveIntensity:.3});
  const truss = new THREE.Mesh(new THREE.BoxGeometry(st.length*14 + 10, 1.2, 1.2), metal); xStation.add(truss);
  st.forEach((m, i) => {
    const x = (i - (st.length - 1)/2)*14, c = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 11, 24), m.k === 'lab' ? std(0xe9e4d8) : white); c.rotation.z = Math.PI/2; c.position.set(x, -3.4, 0); xStation.add(c);
    const node = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 12), metal); node.position.set(x, -.6, 0); xStation.add(node);
    if (m.k === 'sol' || i % 2 === 0) for (const s of [-1, 1]){ const p = new THREE.Mesh(new THREE.BoxGeometry(6, .08, 22), panel); p.position.set(x, 0, s*13); xStation.add(p); }
    if (m.k === 'hab'){ const w = new THREE.Mesh(new THREE.TorusGeometry(1.2, .25, 8, 20), std(0xffd166, {emissive:0x8a6010, emissiveIntensity:.5})); w.position.set(x, -3.4, 2.15); xStation.add(w); }
  });
}
const EXPS = ['mars', 'ceres', 'europa'];
function stationHtml(){
  const S = SPS(), R = RC(), n = S.station.length, names = {hab:'거주', lab:'실험', sol:'태양광'};
  const mods = n ? `<div class="chips">${S.station.map((m, i) => `<span class="sf-chip">${i + 1}. ${names[m.k]} 모듈</span>`).join('')}</div>` : '<p class="muted">아직 정거장이 없어요. 정거장 모듈을 300–500 km 원 궤도에 배치하면 생겨요.</p>';
  const rows = EXPS.map(k => { const X = DEST[k], f = R.flights.find(q => q.d === k), done = R.col[k], need = X.mods > n ? `정거장 모듈 ${X.mods}개 필요` : X.need && !R.col[X.need] ? `먼저: ${DEST[X.need].name}` : '';
    const btn = done ? '<b class="ok">세웠어요</b>' : f ? `<b>가는 중 · ${Math.max(0, f.at - G.wave)}밤 뒤</b>` : goldBtn('exp', `보내기 · ${gfmt(X.payCost)}`, X.payCost, `data-v="${k}"`, !need, need);
    return `<div class="rx-row rx-base"><div class="rx-g"><b>${X.ic} ${X.name}</b><small>${X.where} · 정거장에서 Δv 약 ${X.dvSt} km/s · ${X.days}밤 · 밤마다 +${X.inc.toLocaleString()}G · ${X.note}</small></div><div class="rx-h">${btn}</div></div>`; }).join('');
  return `<p class="muted">정거장 모듈 ${n}개${n ? ' · 3D로 보기 버튼으로 구경해요' : ''}</p>${mods}
    ${n ? `<button class="btn" type="button" data-xs="${SPX.sub === 'station' ? 'pad' : 'station'}">${SPX.sub === 'station' ? '발사대로 돌아가기' : '🛸 정거장 3D로 보기'}</button>` : ''}
    <div class="sg-lab">탐사대 (정거장에서 출발 · 밤이 지나면 도착)</div><div class="rx-tbl">${rows}</div>`;
}

/* ═════════ 조립 카드 ═════════ */
const CATS = [['top', '짐 · 조종'], ['tank', '탱크'], ['eng', '엔진'], ['misc', '기타']];
const PRESETS_SP = [
  {name:'새싹 1호 · 인공위성', stack:STARTER},
  {name:'정거장 수송선', stack:[{k:'fair'}, {k:'mod'}, {k:'kt2'}, {k:'kt1'}, {k:'kvac', n:2}, {k:'dec'}, {k:'kt3'}, {k:'kt3'}, {k:'big', n:2}]},
  {name:'정지궤도 통신선', stack:[{k:'fair'}, {k:'comsat'}, {k:'ht2'}, {k:'hydro', n:4}, {k:'dec'}, {k:'kt2'}, {k:'kvac', n:2}, {k:'dec'}, {k:'kt3'}, {k:'kero', n:9}]},
  {name:'달 착륙선', stack:[{k:'base'}, {k:'ht2'}, {k:'legs'}, {k:'hydro', n:2}, {k:'dec'}, {k:'ht3'}, {k:'hydro', n:9}, {k:'dec'}, {k:'kt3'}, {k:'kvac', n:5}, {k:'dec'}, {k:'kt4'}, {k:'kt4'}, {k:'big', n:5}]},
];
function buildHtml(){
  const S = SPS(), st = S.stack, v = vesselOf(st), dSl = deltaV(v, 1), dVac = deltaV(v, 0), cost = stackCost(st), why = stackProblem(st), sel = SPX.sel;
  const rows = st.map((q, i) => { const P = SPARTS[q.k], eng = P.cat === 'eng' && q.k !== 'solid';
    return `<div class="sf-part${sel === i ? ' on' : ''}" data-xs="sel" data-i="${i}"><span class="sf-pn"><b>${P.name}${P.cat === 'eng' && q.n > 1 ? ` ×${q.n}` : ''}</b><small>${(partMass({k:q.k, n:q.n || 1, p:(P.p || 0)*(P.cat === 'eng' ? q.n || 1 : 1)})).toFixed(1)} t${P.F ? ` · ${(P.F*(q.n || 1)/1000).toFixed(2)} MN` : ''}</small></span>
      ${eng ? `<span class="sf-n">${[1, 2, 3, 4, 5, 9].map(n => `<button type="button" data-xs="n" data-i="${i}" data-v="${n}" aria-pressed="${(q.n || 1) === n}">${n}</button>`).join('')}</span>` : ''}
      <span class="sf-mv"><button type="button" data-xs="up" data-i="${i}" ${i ? '' : 'disabled'} aria-label="위로">▲</button><button type="button" data-xs="dn" data-i="${i}" ${i < st.length - 1 ? '' : 'disabled'} aria-label="아래로">▼</button><button type="button" data-xs="del" data-i="${i}" aria-label="빼기">✕</button></span></div>`; }).join('');
  const pal = Object.entries(SPARTS).filter(([, P]) => P.cat === SPX.cat).map(([k, P]) => `<button type="button" class="sf-add" data-xs="add" data-v="${k}"><b>${P.name}</b><small>${P.m + (P.p || 0)} t${P.p ? ` (연료 ${P.p})` : ''}${P.F ? ` · ${P.F.toLocaleString()} kN · Isp ${P.isp[0]}/${P.isp[1]} s` : ''} · ${gfmt(P.cost)}${P.note ? ` · ${P.note}` : ''}</small></button>`).join('');
  const stages = dVac.st.map((x, i) => `<div><span>${i + 1}단</span><b>${fmtV(x.dv)}</b><small>추력비 ${(i === 0 ? dSl.st[i].twr : x.twr).toFixed(2)} · ${Math.round(x.burn)}초</small></div>`).join('');
  return `<div class="sg-lab">미리 만든 로켓</div><div class="chips">${PRESETS_SP.map((p, i) => `<button type="button" data-xs="preset" data-v="${i}">${p.name}</button>`).join('')}</div>
    <div class="st-grid sf-grid"><div>
      <div class="sg-lab">로켓 (위 → 아래 · 분리기 아래가 먼저 타요)</div><div class="sf-stack">${rows || '<p class="muted">비었어요</p>'}</div>
    </div><div>
      <div class="sg-lab">부품 붙이기 ${sel != null ? `(${SPARTS[st[sel].k].name} 아래에)` : '(맨 아래에)'}</div>
      <div class="chips">${CATS.map(([k, t]) => `<button type="button" data-xs="cat" data-v="${k}" aria-pressed="${SPX.cat === k}">${t}</button>`).join('')}</div>
      <div class="sf-pal">${pal}</div>
    </div></div>
    <div class="sf-dv"><div class="sf-dvh"><span>단마다 Δv (진공)</span><b>합계 ${fmtV(dVac.dv)}</b></div>${stages}</div>
    <p class="muted">대략 필요한 Δv: 저궤도 9.4 km/s(공기 · 중력 손해 포함) · 정지궤도 +3.9 · 달 표면 +5.9 · 무게 ${(vMass(v)/1000).toFixed(1)} t · 높이 ${rocketH(st).toFixed(1)} m</p>
    ${why ? `<p class="rx-msg bad">${why}</p>` : ''}
    ${goldBtn('x-launch', `🚀 발사! · ${gfmt(cost)}`, cost, 'primary', !why, why)}`;
}
function spacePanelHtml(){
  const R = RC(), head = `<div class="ed-head"><h3>🚀 우주 발사장</h3><span>💰 ${gfmt(G.gold)} · 발사 ${R.launches || 0}번</span></div>`;
  const tab = SPX.tab || 'build';
  return `${head}${warnLine}<div class="chips rx-tabs">${[['build', '조립'], ['station', `정거장 · 탐사대`], ['base', `기지 ${DEST_KEYS.filter(k => R.col[k]).length}/${DEST_KEYS.length}`]].map(([k, t]) => `<button type="button" data-xs="tab" data-v="${k}" aria-pressed="${tab === k}">${t}</button>`).join('')}</div>${rxMsg()}
    ${tab === 'build' ? buildHtml() : tab === 'station' ? stationHtml() : basesHtml()}`;
}
MODE3D.space = {
  scene:xScene, save:true,
  clear:() => xSky.c.getHex(),
  tick:(dt, t) => { xTick(dt, t); xMarks(); },
  panel(){
    if (!painted) return renderAll();
    xSync(); xHud();
    if (SPX.sub === 'flight') return;
    if (SPX.open !== false) paintPop('site', {fixed:'right'}, spacePanelHtml(), false, {cls:'site site-space3d'});
    else sign('xopen', () => V(0, (xRocket.userData.h || 30) + 8, 0), sgB('data-xs="open"', '🚀', '발사장 카드 열기', '조립 · 정거장 · 기지', 'go'));
  },
  tabs:() => SPX.sub === 'flight' ? '' : `<button class="tbtn" type="button" data-act="toMap">← 지도</button>`,
};
/* 카드 버튼 */
$('cards').addEventListener('click', ev => {
  const b = ev.target.closest('[data-xs],[data-rx="x-launch"],[data-rx="exp"]'); if (!b || b.disabled || G.mode !== 'space') return;
  const S = SPS(), st = S.stack, a = b.dataset.xs || b.dataset.rx, i = +b.dataset.i, v = b.dataset.v; UI.rx.msg = null;
  if (a === 'x-launch'){ launch3d(); return; }
  if (a === 'exp'){ const X = DEST[v]; if (!X || RC().col[v] || flying(v) || G.gold < X.payCost) return; G.gold -= X.payCost; RC().flights.push({d:v, at:G.wave + X.days}); UI.rx.msg = {t:`${X.ic} ${X.name} 출발! ${X.days}밤 뒤 도착해요`}; }
  else if (a === 'sel'){ if (ev.target.closest('button')) return; SPX.sel = SPX.sel === i ? null : i; }
  else if (a === 'tab') SPX.tab = v;
  else if (a === 'cat') SPX.cat = v;
  else if (a === 'add'){ const at = SPX.sel != null ? SPX.sel + 1 : st.length; st.splice(at, 0, {k:v, n:1}); SPX.sel = at; }
  else if (a === 'del'){ st.splice(i, 1); SPX.sel = null; }
  else if (a === 'up' && i > 0){ [st[i - 1], st[i]] = [st[i], st[i - 1]]; SPX.sel = i - 1; }
  else if (a === 'dn' && i < st.length - 1){ [st[i + 1], st[i]] = [st[i], st[i + 1]]; SPX.sel = i + 1; }
  else if (a === 'n'){ st[i].n = +v; }
  else if (a === 'preset'){ S.stack = PRESETS_SP[+v].stack.map(q => ({...q})); SPX.sel = null; UI.rx.msg = {t:`${PRESETS_SP[+v].name}을(를) 불러왔어요 · ${gfmt(stackCost(S.stack))}`}; }
  else if (a === 'station'){ SPX.sub = 'station'; buildStation(); }
  else if (a === 'pad'){ SPX.sub = 'build'; SPX.key = ''; }
  else return;
  renderAll();
});
window.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('button'); if (!b || G.mode !== 'space') return;
  if (b.dataset.xs === 'open'){ ev.stopPropagation(); SPX.open = true; renderAll(); }
  else if (b.dataset.pclose === 'site'){ SPX.open = false; }
}, true);
/* 지도의 발사장: 경고를 봤고 발사장이 있으면 바로 3D로 */
$('map').addEventListener('click', ev => {
  const g = ev.target.closest('.mp'); if (!g || g.dataset.go !== 'space' || mapStage() < 1) return;
  const R = RC(); if (!R.warned || !R.pad) return;
  ev.stopPropagation(); ev.stopImmediatePropagation(); enterSpace();
}, true);
window.addEventListener('resize', () => { if (G && G.mode === 'space') xHud(); });

/* ═════════ 모습 ═════════ */
(function(){
  const c = document.createElement('style');
  c.textContent = `
.pop.site-space3d{width:min(760px,calc(100% - 20px))}
.sf-grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.sf-stack{display:grid;gap:3px;max-height:min(46vh,380px);overflow:auto;padding-right:2px}
.sf-part{display:flex;align-items:center;gap:6px;padding:5px 7px;border:1px solid var(--line);border-radius:8px;background:var(--panel-2);cursor:pointer}
.sf-part.on{border-color:var(--ember);box-shadow:inset 0 0 0 1px var(--ember)}
.sf-pn{flex:1;min-width:0;display:grid}.sf-pn b{font-size:12px}.sf-pn small{font-size:10.5px;color:var(--muted)}
.sf-n,.sf-mv{display:flex;gap:2px}
.sf-n button,.sf-mv button{min-width:22px;padding:3px 5px;border-radius:6px;border:1px solid var(--line);background:var(--panel);font-size:11px}
.sf-n button[aria-pressed="true"]{border-color:var(--ember);color:var(--ember)}
.sf-pal{display:grid;gap:4px;max-height:min(40vh,320px);overflow:auto}
.sf-add{text-align:left;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:var(--panel-2);display:grid;gap:2px}
.sf-add b{font-size:12px}.sf-add small{font-size:10.5px;color:var(--muted);line-height:1.4}
.sf-dv{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:4px;margin:8px 0 4px}
.sf-dv > div{border:1px solid var(--line);border-radius:8px;padding:5px 7px;display:grid;font-size:11px}
.sf-dv > div b{font-size:13px}.sf-dv small{color:var(--muted);font-size:10px}
.sf-dvh{grid-column:1 / -1;display:flex !important;justify-content:space-between;align-items:baseline;border:none !important;padding:0 !important}
.sf-chip{font-size:11px;padding:3px 7px;border:1px solid var(--line);border-radius:999px}
#sfHud{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:var(--f-body)}
#sfHud > *{pointer-events:auto}
.sf-tel{position:absolute;left:calc(10px + env(safe-area-inset-left,0px));top:56px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 12px;padding:8px 10px;border-radius:10px;background:rgba(10,14,24,.72);color:#e8ecf4;font-size:11px;min-width:230px;backdrop-filter:blur(4px)}
.sf-tel div{display:flex;justify-content:space-between;gap:8px}.sf-tel span{color:#8e98b0}.sf-tel b{font-family:var(--f-mono);font-weight:600}
.sf-tel .ok b{color:#5ad48e}.sf-tel .warn b{color:#ff8a7a}
.sf-msg{position:absolute;left:50%;top:56px;transform:translateX(-50%);max-width:min(460px,calc(100% - 270px));padding:7px 12px;border-radius:10px;background:rgba(10,14,24,.78);color:#fff;font-size:12.5px;text-align:center}
.sf-msg.bad{background:rgba(120,24,24,.85)}
.sf-thr{position:absolute;right:calc(10px + env(safe-area-inset-right,0px));top:56px;bottom:120px;width:54px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 4px;border-radius:12px;background:rgba(10,14,24,.6);color:#fff;font-size:11px}
.sf-thr input{writing-mode:vertical-lr;direction:rtl;flex:1;width:28px;accent-color:#ff8a3d}
.sf-ctl{position:absolute;left:50%;bottom:calc(10px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:grid;gap:6px;width:min(640px,calc(100% - 20px))}
.sf-row{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;align-items:center}
.sf-row button{padding:9px 12px;min-width:44px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(10,14,24,.78);color:#fff;font-size:13px;font-weight:600;touch-action:none;user-select:none}
.sf-row button[aria-pressed="true"]{border-color:#ff8a3d;color:#ffb37a}
.sf-row button.go:not(:disabled){background:#ff8a3d;color:#1a0d04;border-color:#ff8a3d}
.sf-row button:disabled{opacity:.45}
.sf-row b{color:#fff;font-family:var(--f-mono);min-width:64px;text-align:center;font-size:12px}
#sfMarks i{position:absolute;font-style:normal;font-size:11px;color:#fff;pointer-events:none;white-space:nowrap}
#sfMarks .sf-me{color:#ffb347;font-size:16px}
#sfMarks .sf-ap,#sfMarks .sf-pe{transform:translate(-50%,-140%);background:rgba(10,14,24,.75);padding:1px 5px;border-radius:5px}
#sfMarks .sf-ap{color:#7fe0ff}#sfMarks .sf-pe{color:#ffd166}#sfMarks .sf-hit{color:#ff6b6b;transform:translate(-50%,-50%)}
#sfMarks .sf-moon{color:#e8ecf4;transform:translate(-50%,-50%);display:grid;justify-items:center;gap:2px;font-weight:700;text-shadow:0 1px 3px #000}
#sfMarks .sf-moon.ghost{opacity:.75;color:#ffd166}#sfMarks .sf-moon.ghost b{border-style:dashed;border-color:#ffd166;background:none}
#sfMarks .sf-moon b{width:14px;height:14px;border-radius:50%;border:2px solid #e8ecf4;background:rgba(200,200,200,.35)}
#sfMarks .sf-earth{color:#bfe3ff;font-weight:700;transform:translate(-50%,-50%);text-shadow:0 1px 3px #000;font-size:12px}
#sfMarks .sf-me{text-shadow:0 0 6px #000,0 0 2px #000}
.sf-zoom{position:absolute;left:calc(10px + env(safe-area-inset-left,0px));bottom:140px;display:grid;gap:6px}
.sf-zoom button{width:40px;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(10,14,24,.8);color:#fff;font-size:20px;font-weight:700}
@media (max-width:620px){ .sf-grid{grid-template-columns:minmax(0,1fr)} .sf-tel{min-width:0;width:calc(100% - 90px);grid-template-columns:repeat(2,minmax(0,1fr));font-size:10.5px} .sf-msg{top:auto;bottom:130px;max-width:calc(100% - 90px);left:10px;transform:none} .sf-thr{top:56px;bottom:130px} .sf-row button{padding:8px 8px;font-size:12px;min-width:40px} .sf-row{gap:4px} .sf-zoom{bottom:auto;top:50%} }`;
  document.head.appendChild(c);
})();
/* 다른 장면으로 가면 비행 화면을 숨긴다 */
const _renderAll72 = window.renderAll;
window.renderAll = function(){ const r = _renderAll72.apply(this, arguments); xHud(); return r; };
