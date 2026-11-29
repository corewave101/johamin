// 피직스 캐슬(6.0.0~): public/physics-castle/의 따로 된 게임 페이지가 제대로 연결 · 배포되는지 확인한다.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
const dir = path.join(root, 'public', 'physics-castle');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
let failed = 0;
const check = (ok, msg) => { if (!ok) { failed++; console.error('✗ ' + msg); } };

const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
check(/^<!doctype html>/i.test(html), 'index.html은 <!doctype html>로 시작해야 해요');
check(html.includes('<meta charset="utf-8">'), 'index.html에 charset이 있어야 해요');
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
check(scripts[0] === 'three.min.js', 'three.min.js를 먼저 불러야 해요(전역 THREE)');
check(!scripts.some(s => /^https?:/.test(s)), '스크립트는 저장소 안 파일만 써요(CDN 금지)');
for (const s of scripts){
  const file = path.join(dir, s);
  check(fs.existsSync(file), `${s} 파일이 있어야 해요`);
  if (s.startsWith('js/') && fs.existsSync(file)){
    try { execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' }); } catch (e){ check(false, `${s} 문법 오류: ${e.stderr}`); }
    const src = fs.readFileSync(file, 'utf8');
    for (const m of src.matchAll(/localStorage\.(?:getItem|setItem|removeItem)\(\s*(?:'([^']+)'|([A-Z_]+))/g)){ if (m[1]) check(m[1].startsWith('johamin-castle-'), `${s}: 저장 키 '${m[1]}'는 johamin-castle- 접두사여야 해요`); }
    check(!/\bimport\s|\bexport\s/.test(src), `${s}: 클래식 스크립트라 import/export를 쓰지 않아요`);
  }
}
const three = fs.readFileSync(path.join(dir, 'three.min.js'), 'utf8');
check(/REVISION\s*=\s*"128"|REVISION="128"/.test(three) || three.includes('"128"'), 'Three.js r128이어야 해요');
check(/SAVE_KEY = 'johamin-castle-save-v1'/.test(fs.readFileSync(path.join(dir, 'js/core.js'), 'utf8')), '진행 저장 키는 johamin-castle-save-v1');

// 앱 쪽 연결
check(/'castle'/.test(read('lib/labs.ts')), "LabKind에 'castle'이 있어야 해요");
check(/id: 'physics-yang-final'[^\n]*lab: \[[^\]]*'castle'/.test(read('data/final-subjects.ts')), '양동비T 기말 덱 lab에 castle이 있어야 해요');
check(/physics-castle\//.test(read('components/swipe/SubjectStudy.tsx')), '학습 메뉴 카드가 physics-castle/로 가야 해요');
// 오프라인: 미리 받기에서 빼고, 워커가 앱 첫 화면 사본으로 저장하지 않는다
check(/physics-castle/.test(read('vite.config.ts')), 'vite.config.ts가 physics-castle을 미리 받기에서 빼야 해요');
const sw = read('public/sw.js');
check(/physics-castle[\s\S]{0,80}castle\(request\)/.test(sw), 'sw.js가 physics-castle 요청을 castle()로 따로 처리해야 해요');
check(sw.indexOf('castle(request)') < sw.indexOf("request.mode === 'navigate') event.respondWith(page(request))"), 'physics-castle 검사가 page()보다 먼저여야 해요');

// 랭킹(6.1.0~): 앱 로그인을 같이 쓴다. 키 · 주소가 앱과 어긋나면 로그인해도 게임이 모른다.
const rank = fs.readFileSync(path.join(dir, 'js/rank.js'), 'utf8');
const authTs = read('lib/auth.ts'), cfg = read('lib/supabase-config.ts'), examTs = read('lib/exam.ts');
const val = (src, re) => { const m = src.match(re); return m && m[1]; };
check(scripts.includes('js/rank.js') && scripts.indexOf('js/rank.js') < scripts.indexOf('js/ui.js'), 'rank.js를 ui.js보다 먼저 불러야 해요');
check(val(rank, /RK_AUTH = '([^']+)'/) === val(authTs, /storageKey: '([^']+)'/), '게임의 로그인 키가 lib/auth.ts storageKey와 같아야 해요');
check(val(rank, /RK_RETURN = '([^']+)'/) === val(authTs, /RETURN_KEY = '([^']+)'/), '로그인 뒤 돌아오기 키가 lib/auth.ts RETURN_KEY와 같아야 해요');
check(val(rank, /RK_URL = '([^']+)'/) === val(cfg, /SUPABASE_URL = '([^']+)'/), 'Supabase 주소가 lib/supabase-config.ts와 같아야 해요');
check(val(rank, /RK_KEY = '([^']+)'/) === val(cfg, /SUPABASE_PUBLISHABLE_KEY = '([^']+)'/), '공개 키가 lib/supabase-config.ts와 같아야 해요');
check(/^sb_publishable_/.test(val(rank, /RK_KEY = '([^']+)'/) || ''), '게임에는 공개 키(sb_publishable_)만 넣어요');
check(!/service_role|sb_secret_/.test(rank), '비밀 키 금지');
for (const k of [...rank.matchAll(/const RK_(?:NICK|SENT) = '([^']+)'/g)].map(m => m[1])) check(k.startsWith('johamin-castle-'), `랭킹 저장 키 '${k}'는 johamin-castle- 접두사여야 해요`);
check(/CASTLE_URL = `\$\{BASE\}physics-castle\/`/.test(examTs) && /RETURN_URLS[^\n]*CASTLE_URL/.test(examTs), 'lib/exam.ts RETURN_URLS에 피직스 캐슬 주소가 있어야 해요');
check(/RETURN_URLS\.includes\(returnTo\)/.test(authTs), 'lib/auth.ts가 RETURN_URLS로 돌아갈 곳을 확인해야 해요');
const sql = read('db/castle-ranking-6.1.0.sql');
for (const fn of ['castle_submit', 'castle_board', 'castle_me', 'castle_forget']){
  check(new RegExp(`function public\\.${fn}\\(`).test(sql), `db: ${fn} 함수가 있어야 해요`);
  check(new RegExp(`revoke execute on function public\\.${fn}\\([^)]*\\) from public, anon`).test(sql), `db: ${fn}은 로그인 안 한 사람에게 막혀야 해요`);
  check(rank.includes(`'${fn}'`), `rank.js가 ${fn}을 불러야 해요`);
}
check(/castle_scores enable row level security/.test(sql) && !/create policy[^;]*castle_scores/i.test(sql), 'castle_scores는 RLS를 켜고 정책 없이 함수로만 써요');
check(!/email/i.test(sql.replace(/--[^\n]*/g, '')), '랭킹 표에 이메일을 저장하지 않아요');
check(/피직스 캐슬|랭킹/.test(read('public/privacy.html')) , '개인정보처리방침에 랭킹(별명 · 기록)을 적어야 해요');


// 광전류–전압 곡선(6.3.1~): village.js의 닫힌 식 labFrac이 모형의 정의를 그대로 적분한 값과 같은지 다시 계산한다.
// 정의: 운동 에너지 K ~ 고르게(0..Kmax), 모이는 비율 f(K) = min(1, max(0, k(1 + u/K)))   (u = eU)
{
  const vsrc = fs.readFileSync(path.join(dir, 'js/village.js'), 'utf8');
  const kM = vsrc.match(/const LAB_K = ([\d.]+);/), fM = vsrc.match(/function labFrac\(u, Km\)\{[\s\S]*?\n\}/);
  check(kM && fM, 'village.js에 LAB_K와 labFrac이 있어야 해요');
  if (kM && fM){
    const LAB_K = +kM[1], labFrac = new Function('LAB_K', `${fM[0]}; return labFrac;`)(LAB_K);
    const numeric = (u, Km) => { const n = 20000; let s = 0; for (let i = 0; i < n; i++){ const K = (i + .5)/n*Km; s += Math.min(1, Math.max(0, LAB_K*(1 + u/K))); } return s/n; };
    let worst = 0;
    for (const Km of [.15, .38, 1, 2.3]) for (let u = -Km*1.1; u <= 2.2; u += Km/37) worst = Math.max(worst, Math.abs(labFrac(u, Km) - numeric(u, Km)));
    check(worst < 2e-3, `광전류 닫힌 식이 정의를 적분한 값과 달라요 (최대 차이 ${worst.toFixed(4)})`);
    check(labFrac(-.38, .38) === 0 && labFrac(-.5, .38) === 0, '정지 전압 이하에서는 전류 0');
    check(Math.abs(labFrac(-1e-9, .38) - LAB_K) < 1e-6 && Math.abs(labFrac(1e-9, .38) - LAB_K) < 1e-6, '0 V에서 양쪽 식이 k로 이어져야 해요');
    check(labFrac(.38*(1 - LAB_K)/LAB_K + 1e-6, .38) === 1, '포화 전압 이상에서는 포화 전류');
  }
}

// 발전 패널(6.3.2~): 평행판 광전관 → 한 파장의 전류 비율 panelFrac = 1 − w + w ln w (계단 식이 아님)
{
  const csrc = fs.readFileSync(path.join(dir, 'js/core.js'), 'utf8');
  const m = csrc.match(/const panelFrac = ([^\n]*);/);
  check(m, 'core.js에 panelFrac이 있어야 해요');
  check(!/const currentAt = \(L, U\) => L\.filter\(l => l\.V > U\)/.test(csrc), '패널 전류를 계단 식(정지 전압이 U보다 큰 빛만 통째로)으로 더하지 않아요');
  if (m){
    const f = eval(m[1]); let worst = 0, prev = f(0, .8);
    for (let U = .001; U < .8; U += .001){ const v = f(U, .8); worst = Math.max(worst, Math.abs(v - prev)); prev = v; }
    check(f(0, .8) === 1 && f(.8, .8) === 0, '패널: U = 0이면 전부, U = Kmax면 0');
    check(worst < .01, `패널 전류 비율이 끊기지 않고 이어져야 해요 (최대 한 걸음 변화 ${worst.toFixed(4)})`);
  }
}

// 교전 범위 자격 시험(6.4~): 표의 정답이 렌즈 식 · 닮음으로 맞는지, 오답이 정답과 겹치지 않는지
{
  const fsrc = fs.readFileSync(path.join(dir, 'js/forge.js'), 'utf8');
  const m = fsrc.match(/const RANGE_Q = (\{[\s\S]*?\n\});/), wm = fsrc.match(/function wrongs\(ans, cands\)\{[^\n]*\n?/);
  check(m && wm, 'forge.js에 RANGE_Q와 wrongs가 있어야 해요');
  if (m && wm){
    const Q = eval('(' + m[1].replace(/\/\/[^\n]*/g, '') + ')'), wrongs = new Function(`${wm[0]}; return wrongs;`)();
    for (const [a, f, b] of Q.image) check(Math.abs(1/a + 1/b - 1/f) < 1e-9, `상 거리 문제 a=${a} f=${f} → b=${b}가 렌즈 식과 달라요`);
    for (const [a, b, f] of Q.focal) check(Math.abs(1/a + 1/b - 1/f) < 1e-9, `초점 거리 문제 a=${a} b=${b} → f=${f}가 렌즈 식과 달라요`);
    for (const [r, F, D, x] of Q.beam) check(D > F && Math.abs(r*(D - F)/F - x) < 1e-9, `빔 반지름 문제 r=${r} F=${F} D=${D} → ${x}가 닮음과 달라요`);
    for (const ans of [1, 2, 5, 18, 60]){ const w = wrongs(ans, [ans, ans + 1, ans + 1, -3]); check(w.length === 3 && !w.includes(ans) && new Set(w).size === 3, `오답 고르기(${ans})가 3개 · 서로 다름 · 정답 아님이어야 해요`); }
  }
  // 웨이브 곡선 (7.0.1 사용자가 만든 곡선): x = n − 1, B = 10 + 0.1x·ln(1+x)² + 0.1x·(sin x + 1) · 마리 수 상한
  //   (6.5의 '느는 양이 줄어든다 · 밤마다 는다' 검사는 뺐다: 사인파라서 쉬운 밤이 끼어드는 게 곡선의 뜻이다)
  const csrc = fs.readFileSync(path.join(dir, 'js/core.js'), 'utf8');
  const blk = csrc.slice(csrc.indexOf('const WAVE_CAP'), csrc.indexOf('function waveList'));
  const env = new Function('sq', 'clamp', `${blk}; return {waveB, waveSize, baseSize, waveEvent, WAVE_EVENTS, hpMul, eliteCount, ELITE_HP, WAVE_CAP};`)(n => Math.sqrt(Math.max(0, n - 1)), (v, a, b) => Math.max(a, Math.min(b, v)));
  check(Math.abs(env.waveB(1) - 10) < 1e-9, '웨이브 1의 총 체력은 10 (슬라임 10마리 몫)');
  for (const n of [2, 5, 10, 20, 30, 50, 60, 100, 200]){ const x = n - 1, l = Math.log(1 + x); check(Math.abs(env.waveB(n) - (10 + .1*x*l*l + .1*x*(Math.sin(x) + 1))*1.01**Math.max(0, n - 50)) < 1e-9, `밤 ${n}: 사용자 곡선(50밤부터 ×1.01씩)과 달라요`); }
  for (let n = 11; n <= 200; n++) check(env.waveB(n) > env.waveB(n - 10), `밤 ${n}: 10밤 전보다는 세야 해요`);
  // 실제 밤: 뽑힌 몬스터 몫을 다 더하면 총 체력 B(n) (거인 4.5마리 몫 · 박쥐 0.5 · 정예 ×4)
  { const ctx = {}; const run = new Function('ctx', csrc.replace(/^'use strict';/, '') + '; ctx.f = {waveList, waveHpMul, waveB, unitOf, FOES, waveTheme, waveEvent, WAVE_EVENTS}; ');
    try { run(ctx); } catch(e){ /* 브라우저 전용 코드가 섞여 있으면 건너뜀 */ }
    if (ctx.f){ for (let n = 1; n <= 40; n++){ const L = ctx.f.waveList(n), m = ctx.f.waveHpMul(L, n), tot = L.reduce((s, q) => s + (q.boss ? 0 : ctx.f.unitOf(q)*m), 0), ev = ctx.f.waveEvent(n); check(Math.abs(tot - ctx.f.waveB(n)*(ev ? ctx.f.WAVE_EVENTS[ev].hp : 1)) < 1e-6, `밤 ${n}: 몬스터 몫 × 배율 ≠ 총 체력(보스 빼고)`); check(L.length >= 3 || (ev && ctx.f.WAVE_EVENTS[ev].lone && L.length === 1), `밤 ${n}: 너무 적어요`); /* 외톨이 왕 밤은 한 마리 */ } }
  }
  // 7.0 경통 구경 · 램프 크기 · 벽: 휘도 보존(멀리서 몸에 맞는 빛은 램프 크기와 상관없고 구경 넓이에 비례) · 전기 ∝ 램프 넓이 · 큰 구경 포 = 빛 k²배
  { const ctx = {}; new Function('ctx', csrc.replace(/^'use strict';/, '') + '; newGame(); ctx.f = {hitD, traceD, FOES, PRESETS, srcPower, drawOf, lampOptics, siegeBig, lampR, apR, lensFor, LS_REF, fracAt, lampWaist};')(ctx); const f = ctx.f;
    const mk = (inch, ls, wall = 'black') => ({kind:'tower', source:'led', barrel:80, inch, ls, wall, els:[{type:'convex', x:78, f:f.lensFor(78, 20)}]});
    const onBody = (d, m, rb = 30) => { const t = f.traceD(d, m); return t.core*Math.min(1, (rb/t.w)**2) + (t.halo ? t.halo*Math.min(1, (rb/t.hw)**2) : 0); };
    const a = onBody(mk(6, 3), 80), b = onBody(mk(6, 7.6), 80);
    check(Math.abs(a/b - 1) < .2, `멀리서는 램프를 키워도 몸에 맞는 빛이 거의 같아야 해요 (${a.toFixed(1)} vs ${b.toFixed(1)})`);
    const c = onBody(mk(2, 2.5), 80), e = onBody(mk(6, 2.5), 80);
    check(e/c > 6 && e/c < 12, `멀리서 몸에 맞는 빛은 구경 넓이(×9)에 비례 (${(e/c).toFixed(2)})`);
    check(onBody(mk(6, 7.6), 6, 90) > 4*onBody(mk(6, 3), 6, 90), '가까이 · 큰 적에는 큰 램프가 훨씬 세요');
    check(Math.abs(f.drawOf(mk(2, 5.08 > 2.54 ? 2.54 : 1)) - f.drawOf(f.PRESETS.find(d => d.id === 'ledT'))) < 1e-9, '기준 램프(2.54 cm) 전기 = 예전 값');
    check(Math.abs(f.drawOf(mk(6, 5.08))/f.drawOf(mk(6, 2.54)) - 4) < 1e-9, '전기는 램프 넓이(r²)에 비례');
    check(f.lampR({source:'led', inch:2, ls:9, els:[], barrel:40}) === f.apR({inch:2}), '램프는 경통보다 클 수 없어요');
    check(f.lampR({source:'led', els:[], barrel:40}) === f.LS_REF, '옛 설계도(ls 없음)는 기준 램프');
    const bk = mk(4, 2), mr = mk(4, 2, 'mirror');
    check(f.srcPower(mr) > f.srcPower(bk) && Math.abs(f.lampOptics(mr).core - f.lampOptics(bk).core) < 1e-9, '거울 벽은 튕긴 빛만큼 더 나와요');
    check(onBody(mr, 40) < onBody(bk, 40)*1.15, '튕긴 빛은 넓게 번져서 멀리서는 거의 도움이 안 돼요');
    const vig = {kind:'tower', source:'bulb', barrel:160, inch:2, ls:2.5, els:[{type:'convex', x:10, f:40}, {type:'convex', x:150, f:200}]}, tv = f.traceD(vig, 30);
    check(tv.vig > 0 && tv.vig < 1, `흡수 벽: 퍼진 빛이 뒤쪽 렌즈에서 잘려야 해요 (×${tv.vig.toFixed(2)})`);
    const fl = f.PRESETS.find(d => d.id === 'fluoT'), big = f.siegeBig(fl, 32, 'max');   // 7.0 구경 두 배: 기본 4″ → 32″ = 8배
    check(Math.abs(f.srcPower(big)/f.srcPower(fl) - 64) < .64, `큰 구경 포(32″, 램프 최대) = 빛 k²배 (${(f.srcPower(big)/f.srcPower(fl)).toFixed(2)})`);
    const same = f.siegeBig(fl, 32, 'base'), zw = f.lampWaist(same).z/100; check(Math.abs(f.srcPower(same)/f.srcPower(fl) - 1) < .01 && f.traceD(same, zw).w < f.traceD(fl, zw).w/4, '램프 그대로 키운 포: 빛은 같고 상(초점 자리)은 작아져요');
  }
  // 7.0 램프 빛 다발 = 지나가는 광선 다각형 (경통 벽보다 큰 출구 빔은 없다)
  { const ctx = {}; new Function('ctx', csrc.replace(/^'use strict';/, '') + '; newGame(); ctx.f = {lampBundle, lampW, lampWaist, traceD, apR, lampR};')(ctx); const f = ctx.f;
    const bad = {kind:'tower', source:'led', barrel:80, inch:2, ls:.8, wall:'black', els:[{type:'convex', x:10, f:1}, {type:'convex', x:78, f:30}]};
    check(f.lampW(bad, 80) <= f.apR(bad) + 1e-9 && f.lampBundle(bad).vig < .01, `초점 1 cm 렌즈: 출구 빔은 경통 반지름 안, 빛은 거의 벽에 먹힘 (출구 ${f.lampW(bad, 80).toFixed(2)} cm · ×${f.lampBundle(bad).vig.toFixed(4)})`);
    // 무작위 광선으로 직접 쏴 본 것과 같아야 한다 (빔 반지름 · 통과 몫)
    let rnd = 7; const R = () => (rnd = (rnd*16807) % 2147483647)/2147483647;
    for (const d of [bad, {kind:'tower', source:'bulb', barrel:160, inch:4, ls:2, wall:'black', els:[{type:'convex', x:30, f:25}, {type:'concave', x:90, f:60}, {type:'convex', x:150, f:80}]},
                     {kind:'tower', source:'led', barrel:80, inch:2, ls:2.54, wall:'black', els:[{type:'convex', x:78, f:76}]}]){
      const b = f.lampBundle(d), a = f.apR(d), ls = f.lampR(d), x1 = b.x1, U = (a + ls)/x1, els = d.els.slice().sort((p, q) => p.x - q.x), B = d.barrel;
      let n1 = 0, n = 0, wMax = 0; const zT = B + 2000;
      for (let i = 0; i < 60000; i++){
        let y = (2*R() - 1)*ls, u = (2*R() - 1)*U, z = 0, ok = true, first = true;
        for (const e of [...els, {x:B, exit:true}]){ y += u*(e.x - z); z = e.x; if (Math.abs(y) > a){ ok = false; break; } if (first){ n1++; first = false; } if (!e.exit) u += (e.type === 'convex' ? -1 : 1)*y/e.f; }
        if (ok){ n++; wMax = Math.max(wMax, Math.abs(y + u*(zT - B))); }
      }
      const vigMC = (n/n1)**2, w = f.lampW(d, zT);
      check(Math.abs(vigMC - b.vig) < .02 + .03*b.vig && wMax <= w*1.0001 && wMax > w*.9, `다각형 = 직접 쏜 광선 (통과 ${b.vig.toFixed(3)} vs ${vigMC.toFixed(3)} · 20 m 반지름 ${w.toFixed(1)} vs ${wMax.toFixed(1)} cm)`);
    }
    // 렌즈 하나로 램프 상을 맺으면: 가장 가는 곳 = 상 자리, 반지름 = 램프 × 배율
    const img = {kind:'tower', source:'led', barrel:80, inch:4, ls:.5, wall:'black', els:[{type:'convex', x:70, f:60}]}, bI = 70*60/(70 - 60), wz = f.lampWaist(img);
    check(Math.abs(wz.z - (70 + bI)) < 1 && Math.abs(wz.w - .5*bI/70) < .02, `상 자리 ${(70 + bI).toFixed(0)} cm · 반지름 ${(.5*bI/70).toFixed(2)} cm (계산 ${wz.z.toFixed(1)} · ${wz.w.toFixed(3)})`);
    const big = {kind:'tower', source:'led', barrel:80, inch:2, ls:1, wall:'black', els:[{type:'convex', x:40, f:30}]};
    check(Math.abs(f.lampWaist(big).z - 80) < 1, '상이 경통보다 크면 출구가 가장 가는 곳이에요');
    for (const d of [bad, img]) check(f.lampW(d, 0) <= f.lampR(d) + 1e-9, '램프 면 빔 = 램프 반지름 이하');
  }
  // 7.0 집광 부품(반사갓 · 집광 렌즈): 에텐듀 보존 · 다발은 부품 출구 상자에서 시작 · 직접 쏜 광선과 같음 · 배터리 10배
  { const ctx = {}; new Function('ctx', csrc.replace(/^'use strict';/, '') + '; newGame(); ctx.f = {lampBundle, lampW, lampOptics, condR, condZ, apR, lampR, traceD, batteryCap, CONDS, hitD, FOES};')(ctx); const f = ctx.f;
    check(f.batteryCap() === 2000, `배터리 기본 용량은 2000 ⚡ (지금 ${f.batteryCap()})`);   // 7.0.1 2000 + 1000l + 100l(l+1)
    { const B = csrc.match(/const batteryAt = (l => [^;]+);/); const at = eval(B[1]); check(at(1) - at(0) === 1200 && at(2) - at(1) === 1400 && at(20) === 64000, '배터리: 단계마다 +1,200 · +1,400 … · 20단계 64,000 ⚡'); }
    for (const cond of ['refl', 'asph']) for (const [inch, ls, cr] of [[2, .5, 2.54], [10, 2.5, 8], [4, 1, null]]){
      const d = {kind:'tower', source:'bulb', barrel:80, inch, ls, wall:'black', cond, cr, els:[{type:'convex', x:60, f:50}, {type:'concave', x:70, f:40}]};
      const o = f.lampOptics(d), b = f.lampBundle(d), C = f.CONDS[cond];
      check(Math.abs(o.rc*o.uo - ls*C.sinC) < 1e-9 && o.rc <= f.apR(d) + 1e-9 && o.rc >= Math.min(f.apR(d), ls), `${C.name}: 입구 × 퍼짐 = 램프 r × sinθ (에텐듀)`);
      check(Math.abs(o.core - o.base*C.frac) < 1e-6 && b.vig <= 1 + 1e-9 && f.lampW(d, 80) <= f.apR(d) + 1e-9, `${C.name}: 모은 빛 = 램프 빛 × ${C.frac.toFixed(2)} · 출구 빔은 경통 안`);
      let rnd = 11; const R = () => (rnd = (rnd*16807) % 2147483647)/2147483647, a = f.apR(d), z0 = f.condZ(d);
      let n = 0, w = 0; const N = 40000;
      for (let i = 0; i < N; i++){ let y = (2*R() - 1)*o.rc, u = (2*R() - 1)*o.uo, z = z0, ok = true;
        for (const e of [...d.els, {x:80, exit:true}]){ y += u*(e.x - z); z = e.x; if (Math.abs(y) > a){ ok = false; break; } if (!e.exit) u += (e.type === 'convex' ? -1 : 1)*y/e.f; }
        if (ok){ n++; w = Math.max(w, Math.abs(y + u*1000)); } }
      check(Math.abs((n/N)**2 - b.vig) < .02 + .03*b.vig && w <= f.lampW(d, 1080)*1.0001 && w > f.lampW(d, 1080)*.9, `${C.name}: 다각형 = 직접 쏜 광선 (×${b.vig.toFixed(3)} vs ${((n/N)**2).toFixed(3)})`);
    }
  }
  // 7.0 휘도 보존(밝기 정리): 어떤 램프 설계도 몸에 닿는 빛이 "출구 넓이 × 몸이 보이는 입체각 × 램프 휘도"를 못 넘는다
  //   한계 = 램프 빛 × (a · rb / (램프 r · 거리))². 2D 다각형을 제곱해 3D를 어림하는 오차(정사각 ↔ 원, 최대 (4/π)²)까지만 봐준다
  { const ctx = {}; new Function('ctx', csrc.replace(/^'use strict';/, '') + '; newGame(); ctx.f = {hitD, FOES, lampOptics, apR, lampR, lensFor};')(ctx); const f = ctx.f;
    let rnd = 5; const R = () => (rnd = (rnd*16807) % 2147483647)/2147483647; let worst = 0;
    for (let i = 0; i < 300; i++){
      const inch = [2, 4, 6, 8, 10][Math.floor(R()*5)], a = inch*1.27, L = [20, 40, 80, 120, 160][Math.floor(R()*5)], ls = .2 + R()*(a - .2);
      const cond = [undefined, 'refl', 'asph'][Math.floor(R()*3)], wall = R() < .5 ? 'black' : 'mirror', x = Math.max(1, Math.round(R()*(L - 1)));
      const d = {kind:'tower', source:'bulb', barrel:L, inch, ls, wall, cond, cr:cond ? ls + R()*(a - ls) : undefined, els:R() < .2 ? [] : [{type:'convex', x, f:f.lensFor(x, 5 + R()*40)}]};
      const o = f.lampOptics(d);
      for (const m of [10, 20, 40]){ const h = f.hitD(d, f.FOES.cs, m, null), lim = o.base*Math.min(1, (a*30/(f.lampR(d)*m*100))**2); if (lim > 0) worst = Math.max(worst, h.Ph/lim); }
    }
    check(worst <= (4/Math.PI)**2 + .05, `램프 300개 설계 중 휘도 한계를 넘는 게 없어야 해요 (가장 큰 것 ×${worst.toFixed(2)})`);
  }
  // 7.0 특수 무기: 형광등 통나무는 역제곱 · 레일건은 ½mv² = F·s = 효율 × 전기 · 값 · 작업량은 정해진 대로
  { const ctx = {}; new Function('ctx', csrc.replace(/^'use strict';/, '') + '; newGame(); ctx.f = {hitIso, specialDesign, railShot, SPECIALS, costOf, workOf, drawOf, houseDuty, FOES, traceD};')(ctx); const f = ctx.f;
    const log = f.specialDesign('log'), a = f.hitIso(log, f.FOES.cs, 8), b = f.hitIso(log, f.FOES.cs, 16);
    check(Math.abs(b.Ph/a.Ph - .25) < 1e-9, `형광등 통나무: 거리 2배면 몸에 닿는 빛 ¼ (${(b.Ph/a.Ph).toFixed(3)})`);
    const r = f.railShot(), R = f.SPECIALS.rail;
    check(Math.abs(.5*R.mass*r.v**2 - r.KE) < 1e-6 && Math.abs(r.F*R.len - r.KE) < 1e-6 && Math.abs(r.I*R.B*R.gap - r.F) < 1e-6 && Math.abs(r.KE - R.shot*1000*R.eff) < 1e-6, '레일건: ½mv² = F·s = 효율 × 전기 · F = BIL');
    check(f.costOf(f.specialDesign('rail')) === 50000 && f.costOf(log) === 5000 && f.drawOf(f.specialDesign('rail')) === 0, '레일건 50000G · 형광등 통나무 5000G · 레일건은 한 발씩 전기를 써요');
    const h = f.specialDesign('house'); check(f.houseDuty(h, 20, 30) > 0 && f.houseDuty(h, 20, 30) < f.houseDuty(h, 10, 30), '회전 등대: 멀수록 빔이 지나가는 시간 몫이 작아요');
    { const H = f.SPECIALS.house, w = f.traceD(h, 10).w, want = Math.min(1, H.panels*2*(w + 30)/(2*Math.PI*1000));
      check(H.panels === 4 && Math.abs(f.houseDuty(h, 10, 30) - want) < 1e-12, '회전 등대: 시간 몫 = 면 4개 × 2(빔 반지름 + 몸 반지름) ÷ (2π × 거리)'); }
    check(f.SPECIALS.log.rings.reduce((a, b) => a + b, 0) === f.SPECIALS.log.tubes, '형광등 통나무: 묶음 그림의 관 수 = 계산에 쓰는 관 수');
    check(Math.abs(r.dmg*R.perDmg - r.KE) < 1e-6, '레일건 데미지 = 운동 에너지 ÷ 100 J');
  }
  // 6.4 몸 전체 판정: 빛이 몸 반지름 안에 다 들어가면 100%, 상이 커도 몸에 걸친 만큼 맞는다
  { const ctx = {}; new Function('ctx', csrc.replace(/^'use strict';/, '') + '; newGame(); ctx.f = {hitD, traceD, FOES, PRESETS, siegeDesign, srcPower, drawOf, BODY_REF, fracAt, lampOnBody};')(ctx); const f = ctx.f;
    const led = f.PRESETS.find(d => d.id === 'ledT');
    // 7.0: 램프는 몸에 닿는 몫을 광선 다각형으로 잰다(lampOnBody). 빛이 고르게 퍼졌다고 친 (rb/w)²와 거의 같고, 몸이 빔보다 크면 1
    for (const m of [10, 30, 60]){ const h = f.hitD(led, f.FOES.gt, m, null), tr = f.traceD(led, m), w = tr.w, on = f.lampOnBody(led, m*100, 90);
      check(Math.abs(h.frac - on*tr.vig) < 1e-12 && on <= 1 && (w <= 90 ? on === 1 : Math.abs(on - (90/w)**2) < .35), `거인 몸 판정 (${m} m)`); }
    const bulb = f.PRESETS.find(d => d.id === 'bulbT'), wide = f.traceD(bulb, 60).w;
    check(wide > 30 && f.hitD(bulb, f.FOES.ag, 60, null).v > 0, '상이 몸보다 커도 몸에 걸친 빛만큼은 데미지가 나야 해요');
    check(f.hitD(led, f.FOES.bt, 80, null).frac < f.hitD(led, f.FOES.cs, 80, null).frac, '작은 박쥐는 같은 빛이 덜 들어가야 해요');
    // 거인(R 40 kΩ)은 세기를 올리면 전압 포화로 막힌다
    const uvl = f.PRESETS.find(d => d.id === 'uv'), g1 = f.hitD(uvl, f.FOES.gt, 30, null), g4 = f.hitD(f.siegeDesign(uvl, 4), f.FOES.gt, 30, null);
    check(g1.sat && g4.v/g1.v > 1 && g4.v/g1.v < 4, `거인은 광원 4개로 늘려도 4배(N배)도 안 돼야 해요 · 전류 제한이면 16배 (×${(g4.v/g1.v).toFixed(2)})`);
    const s1 = f.hitD(led, f.FOES.cs, 30, null), s3 = f.hitD(f.siegeDesign(led, 3), f.FOES.cs, 30, null);
    check(s3.v/s1.v > 2.5, `전류 제한인 슬라임은 광원 3개면 크게 늘어야 해요 (×${(s3.v/s1.v).toFixed(2)})`);
    check(Math.abs(f.srcPower(f.siegeDesign(led, 3)) - 3*f.srcPower(led)) < 1e-9 && Math.abs(f.drawOf(f.siegeDesign(led, 3)) - 3*f.drawOf(led)) < 1e-9, '대형 무기: 광출력 · 전기 N배');
  }
  // 6.5 새 몬스터: 네온 정령은 준위 차(1.96 eV) 근처 빛만 흡수 · 양자 유령 줄 고르기는 밝기 ρ에 비례
  { const ctx = {}; new Function('ctx', csrc.replace(/^'use strict';/, '') + '; newGame(); ctx.f = {hitD, FOES, PRESETS, qgPick, QG_RHO};')(ctx); const f = ctx.f;
    const las = f.PRESETS.find(d => d.id === 'focus'), mk = m => Object.assign(JSON.parse(JSON.stringify(las)), {medium:m});
    check(f.hitD(mk('hene'), f.FOES.ne, 30, null).v > 0, '헬륨-네온 633 nm(1.96 eV)는 정령에 흡수돼야 해요');
    for (const m of ['ruby', 'green', 'argon', 'n2']) check(f.hitD(mk(m), f.FOES.ne, 30, null).why === '흡수선 밖', `${m}은 정령을 그냥 지나가야 해요`);
    const bulb = f.PRESETS.find(d => d.id === 'bulbT'), hb = f.hitD(bulb, f.FOES.ne, 15, null);
    check(hb.v > 0 && hb.abs > 0 && hb.abs < .2, `백열등은 흡수선에 걸친 조금만 흡수 (${(hb.abs*100).toFixed(1)}%)`);
    const cnt = {}; for (let i = 0; i < 5000; i++){ const r = (i + .5)/5000, k = f.qgPick(r); cnt[k] = (cnt[k] || 0) + 1; }
    const tot = f.QG_RHO.reduce((a, b) => a + b, 0); for (let k = -2; k <= 2; k++) check(Math.abs(cnt[k]/5000 - f.QG_RHO[k + 2]/tot) < .002, `유령 줄 ${k} 확률 = ρ 비율`);
    check(f.FOES.sp.split === 'sk' && f.FOES.sk.mini && f.FOES.sh.dark && f.FOES.qg.quantum, '새 몬스터 특성');
  }
  // 6.6 새 몬스터 5밤 간격 · 보스 밤과 안 겹침 · 보스는 10밤마다, 못 잡으면 다시
  { const ctx = {}; new Function('ctx', csrc.replace(/^'use strict';/, '') + '; newGame(); ctx.f = {FOE_FROM, FOES, bossFor, waveList, BOSS_ORDER, get G(){ return G; }};')(ctx); const f = ctx.f;
    const nights = [...new Set(Object.values(f.FOE_FROM))].sort((a, b) => a - b);
    for (let k = 1; k < nights.length; k++) check(nights[k] - nights[k - 1] >= 5, `새 몬스터 간격 ${nights[k - 1]} → ${nights[k]}밤`);
    for (const n of nights) check(n % 10 !== 0, `새 몬스터(${n}밤)가 보스 밤과 겹쳐요`);
    check(f.bossFor(10) === 'Bs' && f.bossFor(11) === null, '10밤 보스 = 슬라임 왕');
    check(f.bossFor(20) === 'Bs', '슬라임 왕을 못 잡으면 20밤에 또 와요');
    f.G.bosses.Bs = true; check(f.bossFor(20) === 'Bk', '잡으면 다음 보스(편광 기사왕)');
    for (const b of f.BOSS_ORDER) check(f.FOES[b].boss && f.FOES[b].mini && f.FOES[f.FOES[b].base], `보스 ${b}`);
    { const kinds = Object.keys(f.FOE_FROM), bases = f.BOSS_ORDER.map(b => f.FOES[b].base);   // 7.0: 보스 = 몬스터 종류 수 (집안마다 왕 하나)
      check(f.BOSS_ORDER.length === kinds.length && kinds.every(k => bases.includes(k)), `보스가 몬스터 종류마다 하나씩 있어야 해요 (${f.BOSS_ORDER.length}/${kinds.length})`);
      check(f.BOSS_ORDER.slice(0, 5).every((b, i) => f.FOES[b].ch === i + 1) && f.BOSS_ORDER.slice(5).every(b => f.FOES[b].prize > 0 && !f.FOES[b].ch), '앞 다섯 보스는 소굴 1~5장, 나머지는 상금');
      const fresh = {}; for (const b of f.BOSS_ORDER) fresh[b] = false; f.G.bosses = {}; const seenB = [];
      for (let n = 10; n <= 110; n += 10){ const b = f.bossFor(n); seenB.push(b); f.G.bosses[b] = true; }
      check(new Set(seenB).size === f.BOSS_ORDER.length && seenB.every((b, i) => f.FOES[b] && (i + 1)*10 > f.FOE_FROM[f.FOES[b].base]), `다 잡아 가면 10 ~ 110밤에 보스 ${f.BOSS_ORDER.length}종이 한 번씩 (${seenB.join(' ')})`); }
    const L = f.waveList(20); check(L[L.length - 1].type === 'Bk' && L[L.length - 1].boss, '보스는 웨이브 맨 뒤');
  }
  // 6.6 던전 퍼즐: 어떤 무작위 문제든 정답이 있고(슬라이더 눈금 위에서), 처음 값은 정답이 아니어야 해요
  { const dsrc = fs.readFileSync(path.join(dir, 'js/dungeon.js'), 'utf8');
    const blk = dsrc.slice(dsrc.indexOf('const PZ = {'), dsrc.indexOf('function pzHtml'));
    const cos2 = d => Math.cos(d*Math.PI/180)**2, rad = d => d*Math.PI/180;
    const PZ = new Function('cos2', 'rad', 'rnd', `${blk}; return PZ;`)(cos2, rad, a => a[0]);
    const combos = {photo:[[[2.3, '칼륨'], .5], [[2.3, '칼륨'], .7], [[2.1, '세슘'], .5], [[2.1, '세슘'], .7]], pol3:[[0]], dg:[[40], [50], [60]], lens:[[15], [20]], slit:[[2.0], [2.4], [3.0]]};
    for (const [type, list] of Object.entries(combos)) for (const c of list){
      let k = 0; const P = PZ[type], p = new Function('cos2', 'rad', 'rnd', `${blk}; return PZ;`)(cos2, rad, a => c[k++ % c.length] ?? a[0])[type].make();
      check(!P.solved(p), `${type} ${JSON.stringify(c)}: 처음부터 풀려 있으면 안 돼요`);
      const sl = P.slider(p), ch = P.chips(p); let ok = false;
      const chipVals = ch ? ch[0].map(x => x.v) : [null];
      for (const cv of chipVals){ if (ch) p[ch[1]] = ch[1] === 'mid' ? !!cv : cv; for (let v = sl.min; v <= sl.max + 1e-9 && !ok; v = Math.round((v + sl.step)*1000)/1000){ p.v = v; if (P.solved(p)) ok = true; } if (ok) break; }
      check(ok, `${type} ${JSON.stringify(c)}: 눈금 위에 정답이 있어야 해요`);
    }
    // 물리 값 확인: 데이비슨–저머 54 V 근처 · 니켈 50°, 렌즈 식, 이중 슬릿
    check(Math.abs(1.226/Math.sqrt(54) - 0.1668) < .001, '물질파 λ = 1.226/√V nm (54 V → 0.167 nm)');
    check(Math.abs(PZ.pol3.calc({v:45, mid:true}).I - .125) < 1e-9 && PZ.pol3.calc({v:0, mid:true}).I < 1e-12, '세 장 편광판: 45°에서 1/8, 0°에서 0');
    const ln = PZ.lens.calc({f:20, L:90, v:30}); check(Math.abs(ln.b - 60) < 1e-9 && ln.pass, '렌즈: a 30 · f 20 → b 60 · 배율 2');
    check(!PZ.lens.calc({f:20, L:90, v:60}).pass, '렌즈: a 60이면 또렷해도 축소라서 안 열려요');
    check(Math.abs(PZ.slit.calc({v:.5}).dx - 2.4) < 1e-9, '이중 슬릿: Δx = λL/d = 600 nm × 2 m / 0.5 mm = 2.4 mm');
  }
  // 6.7 내정: 마을 계산 · 전광판 · 현미경 · 광자 통신
  { const tsrc = fs.readFileSync(path.join(dir, 'js/town.js'), 'utf8').replace(/^'use strict';/, '');
    const stub = `const window = {mapSVG(){ return ''; }, siteHtml(){ return ''; }, waveCleared(){}, clearedPanel(){}}; const document = {addEventListener(){}, getElementById(){ return {addEventListener(){}}; }}; const SITE_KEYS = []; const UI = {}; const mapStage = () => 1; const hint = () => {}; const renderAll = () => {}; const cGold = () => ''; const showBossBanner = {};`;
    const ctx = {}; new Function('ctx', csrc.replace(/^'use strict';/, '') + stub + tsrc + '; newGame(); ctx.f = {T, townTick, TB, cap, foodProd, sanOf, happyTarget, taxGold, dispB, dispCalc, DISP_REQ, dispReq, microCalc, bb84, get G(){ return G; }};')(ctx); const f = ctx.f;
    const t = f.T(); check(t.pop <= f.cap() && f.foodProd() > t.pop, '처음 마을: 정원 안 · 식량이 남아요');
    check(Math.abs(f.dispB({lv:1}, 45) - .5) < 1e-12 && Math.abs(f.dispB({lv:1}, 90) - 1) < 1e-12 && f.dispB({lv:1}, 0) === 0, 'LCD 밝기 = sin²φ (말뤼스)');
    const lcd = {b:'board', lv:1, w:1}, oled = {b:'board', lv:2, w:1}; t.plots[5] = lcd;
    const R = f.dispReq(); R.set = [0, 0, 0]; const pL0 = f.dispCalc(lcd).power; R.set = [90, 90, 90]; const pL1 = f.dispCalc(lcd).power;
    R.set = [0, 0, 0]; const pO0 = f.dispCalc(oled).power; R.set = [100, 100, 100]; const pO1 = f.dispCalc(oled).power;
    check(pL0 === pL1 && pO0 === 0 && pO1 > 0, 'LCD는 그림과 상관없이 전기가 같고, OLED는 검은 화면이 0');
    t.plague = {kind:'bacteria', sick:2, days:0, found:false}; t.micro = {fo:16, fe:25, kv:1}; const clinic = {b:'clinic', lv:1, w:1};
    check(!f.microCalc(clinic).ok, '광학 100배: 세균 2 μm → 0.2 mm라 알아보기엔 작아요'); t.micro.fo = 4; check(f.microCalc(clinic).ok && f.microCalc(clinic).mag === 400, '광학 400배면 세균이 보여요');
    t.plague.kind = 'virus'; check(!f.microCalc(clinic).ok && f.microCalc(clinic).blur, '바이러스는 광학으로 배율을 올려도 안 보여요(분해능)');
    const em = {b:'clinic', lv:2, w:1}; t.micro.em = true; t.micro.kv = 1; check(!f.microCalc(em).ok, '전자 현미경 1 kV는 아직 흐려요');
    t.micro.kv = 10; const c10 = f.microCalc(em); check(c10.ok && Math.abs(c10.lam - 1.226/Math.sqrt(10000)) < 1e-12, '10 kV: λ = 1.226/√V nm로 보여요'); t.micro.kv = 30; check(!f.microCalc(em).ok && f.microCalc(em).burn, '30 kV는 시료가 타요');
    let k = 0, e = 0, k2 = 0, e2 = 0; for (let i = 0; i < 1500; i++){ for (const r of f.bb84(true)) if (r.keep){ k++; if (r.got !== r.bit) e++; } for (const r of f.bb84(false)) if (r.keep){ k2++; if (r.got !== r.bit) e2++; } }
    check(Math.abs(e/k - .25) < .02 && e2 === 0, `광자 통신: 도적이 있으면 남긴 비트의 25%가 틀려요 (${(e/k*100).toFixed(1)}%) · 없으면 0`);
    for (let d = 0; d < 40; d++) f.townTick(); check(t.pop >= 1 && t.food >= 0 && t.happy >= 0 && t.happy <= 100, '40일 돌려도 값이 망가지지 않아요');
  }
  check(env.waveB(30)/env.waveB(10) > 2 && env.waveB(30) < 80, '30밤은 10밤보다 세지만 6.4처럼 폭주하지 않아요');
  for (let n = 1; n <= 80; n++){ const c = env.baseSize(n);   // 보통 밤 기준 (이상한 밤은 아래서 따로)
 check(c >= 3 && c <= env.WAVE_CAP, `밤 ${n}의 마리 수 ${c}가 3~${env.WAVE_CAP} 밖이에요`); check(Math.abs((c + env.ELITE_HP*env.eliteCount(n))*env.hpMul(n) - env.waveB(n)) < 1e-6, `밤 ${n}: 마리 수 × 체력 ≠ 총 체력`); }
// 7.0 이상한 밤: 8밤부터 · 보스(10의 배수) · 정예(5의 배수) 밤이 아닐 때만 · 그 종류가 나온 뒤 · 마리 수는 정해진 만큼
{ let cnt = 0; for (let n = 1; n <= 200; n++){ const e = env.waveEvent(n); if (!e) continue; cnt++; const E = env.WAVE_EVENTS[e];
    check(n >= 8 && n % 5 !== 0 && n >= E.from && env.waveSize(n) === (E.count || env.baseSize(n)), `밤 ${n}: 이상한 밤(${e}) 조건이 틀려요`); }
  check(cnt >= 20 && cnt <= 60, `200밤 중 이상한 밤이 ${cnt}번 (20~60번이어야 재밌어요)`); }
  // 탑 광전관: solveCircuit이 u = R·I(u)를 풀었는지
  const sc = csrc.match(/function solveCircuit\(lines, R\)\{[\s\S]*?\n\}/), pf = csrc.match(/const panelFrac = ([^\n]*);/);
  check(sc && pf, 'core.js에 solveCircuit과 panelFrac이 있어야 해요');
  if (sc && pf){
    const panelFrac = eval(pf[1]), solve = new Function('panelFrac', `${sc[0]}; return solveCircuit;`)(panelFrac);
    for (const [lines, R] of [[[{I:.2, V:1.2}], 3], [[{I:.05, V:.4}, {I:.3, V:2.1}, {I:.1, V:.9}], 6], [[{I:2, V:.7}], 10], [[{I:.001, V:3}], 4]]){
      const c = solve(lines, R), Iu = lines.reduce((t, l) => t + l.I*panelFrac(c.u, l.V), 0);
      check(Math.abs(c.u - R*Iu) < 1e-6 && c.u >= 0 && c.u < Math.max(...lines.map(l => l.V)), `탑 회로식이 u = R·I(u)를 못 풀었어요 (R=${R})`);
    }
  }
}
// 6.5: 마을 3D · 성주관 걷기 파일은 town.js 다음에 · 업그레이드 상한이 표 길이를 넘지 않는다 · 성벽 수리는 낮에만
check(scripts.includes('js/town3d.js') && scripts.indexOf('js/town3d.js') > scripts.indexOf('js/town.js'), 'town3d.js는 town.js 다음에 불러야 해요');
check(scripts.includes('js/special3d.js') && scripts.indexOf('js/special3d.js') > scripts.indexOf('js/siege3d.js'), 'special3d.js는 siege3d.js 다음에 불러야 해요');
check(scripts.includes('js/rich.js') && scripts.indexOf('js/rich.js') > scripts.indexOf('js/special3d.js'), 'rich.js(항구 · 우주)는 special3d.js 다음에 불러야 해요');
// 7.1 수입 ∝ √(총 체력): 상금 배율 × 마리 몫이 √(B/10)에 비례 · 부자 놀이(로켓 Δv · 시세)
{ const ctx = {}; new Function('ctx', fs.readFileSync(path.join(dir, 'js/core.js'), 'utf8').replace(/^'use strict';/, '') + '; ctx.f = {waveB, hpMul, rewardMul, baseSize, eliteCount, ELITE_HP, SAVE_FIELDS, dayCharge, DAY_CHARGE};')(ctx); const f = ctx.f;
  for (const n of [1, 10, 30, 60, 100, 177]){ const u = f.waveB(n)/f.hpMul(n); check(Math.abs(u*f.rewardMul(n) - 10*Math.sqrt(f.waveB(n)/10)) < 1e-6, `밤 ${n}: 수입이 √(총 체력)에 비례하지 않아요`); }
  check(f.SAVE_FIELDS.includes('rich') && f.DAY_CHARGE === 5, '부자 놀이 저장 · 하루 충전 5배'); }
{ const rs = fs.readFileSync(path.join(dir, 'js/rich.js'), 'utf8');
  check(/광학이랑 상관없는/.test(rs) && /data-rx="warnOk"/.test(rs), '항구 · 발사장은 처음에 경고문부터 보여요');
  check(scripts.includes('js/space3d.js') && scripts.indexOf('js/space3d.js') > scripts.indexOf('js/rich.js'), 'space3d.js(3D 발사장)는 rich.js 다음에 불러야 해요');
  check(scripts.includes('js/luxury.js') && scripts.indexOf('js/luxury.js') > scripts.indexOf('js/space3d.js'), 'luxury.js(사치)는 space3d.js 다음에 불러야 해요');
  const lx = fs.readFileSync(path.join(dir, 'js/luxury.js'), 'utf8'), fw = eval('(' + lx.match(/const FW_EL = (\[[\s\S]*?\]);/)[1] + ')');
  const nm = Object.fromEntries(fw.map(e => [e.el, e.nm]));   // 불꽃 반응 대표 파장: Na 589 노랑 · Li 671 빨강 · Ba 524 초록 · Cu 청록
  check(nm.Na === 589 && nm.Li > 640 && nm.Ba > 500 && nm.Ba < 560 && nm.Cu > 490 && nm.Cu < 540, '불꽃놀이 원소 파장이 불꽃 반응과 달라요');
}
// 7.2 우주 발사장 물리 (space3d.js의 PHYS 블록을 그대로 떼어 돌린다)
{ const src = fs.readFileSync(path.join(dir, 'js/space3d.js'), 'utf8'), blk = src.slice(src.indexOf('/* PHYS-BEGIN */'), src.indexOf('/* PHYS-END */'));
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const E = new Function('clamp', `${blk}; return {SP, SPARTS, vesselOf, vMass, deltaV, sfsStep, orbitOf, stepSize, thrustOf, moonPos, landedFollow};`)(cl), SP = E.SP;
  // 치올콥스키: 한 단(케로신 탱크 M + 진공 엔진, 짐 1 t)의 진공 Δv = Isp·g₀·ln(m₀/m₁)
  const one = E.vesselOf([{k:'probe'}, {k:'kt2'}, {k:'kvac'}]), d1 = E.deltaV(one, 0).dv, m0 = (.1 + 4.5 + 100 + .5)*1000, m1 = m0 - 100000;
  check(Math.abs(d1 - 348*SP.G0*Math.log(m0/m1)) < 1e-6, `한 단 Δv ${d1}가 치올콥스키 식과 달라요`);
  // 실제로 태워 보면(빈 우주, 중력 무시할 만큼 먼 곳) 속도 변화가 Δv와 같다
  { const s = {x:3e9, y:0, vx:0, vy:0, t:0, th:Math.PI/2, parts:E.vesselOf([{k:'probe'}, {k:'kt2'}, {k:'kvac'}]), landed:null, lit:false};
    for (let i = 0; i < 20000 && E.thrustOf(s.parts, 1, 0, true).F > 0; i++) E.sfsStep(s, {thr:1, turn:0, sas:'off'}, .05);
    check(Math.abs(Math.hypot(s.vx, s.vy) - d1)/d1 < .01, `태운 뒤 속도 ${Math.hypot(s.vx, s.vy).toFixed(0)} m/s ≠ Δv ${d1.toFixed(0)}`); }
  // 원 궤도 10바퀴: 에너지가 거의 그대로 (시간 가속 걸음)
  { const r = SP.RE + 400e3, s = {x:0, y:r, vx:Math.sqrt(SP.MU/r), vy:0, t:0, th:0, parts:E.vesselOf([{k:'probe'}]), landed:null, lit:false}, o0 = E.orbitOf(s);
    while (s.t < 10*o0.T) E.sfsStep(s, {thr:0, turn:0, sas:'off'}, E.stepSize(s, false));
    const o1 = E.orbitOf(s); check(Math.abs((o1.E - o0.E)/o0.E) < 1e-4 && Math.abs(o1.pe - 400e3) < 5e3, `10바퀴 뒤 에너지 ${((o1.E - o0.E)/o0.E*100).toFixed(4)}% · 근지점 ${(o1.pe/1e3).toFixed(1)} km`); }
  // 저궤도에서 3.14 km/s 가속하면 사흘쯤 뒤 달에 닿는다 (지구 + 달 중력을 같이 계산)
  { const r = SP.RE + 200e3, v = Math.sqrt(SP.MU/r) + 3140, a = 255*Math.PI/180, s = {x:r*Math.cos(a), y:r*Math.sin(a), vx:v*Math.sin(a), vy:-v*Math.cos(a), t:0, th:0, parts:E.vesselOf([{k:'probe'}]), landed:null, lit:false};
    let near = 1e12; for (let i = 0; i < 20000 && s.t < 8*86400 && !s.dead && !s.landed; i++){ E.sfsStep(s, {thr:0, turn:0, sas:'off'}, E.stepSize(s, false)); const [mx, my] = E.moonPos(s.t); near = Math.min(near, Math.hypot(s.x - mx, s.y - my)); }
    check(near < SP.SOI_M && s.t > 2*86400 && s.t < 6*86400, `달 전이: 가장 가까이 ${(near/1e3).toFixed(0)} km · ${(s.t/86400).toFixed(1)}일`); }
  // 미리 만든 로켓: 이륙 추력비 > 1, 간단한 자동 조종으로 저궤도(근지점 150 km 위)에 올라간다
  const pre = eval('(' + src.slice(src.indexOf('const PRESETS_SP = [') + 19, src.indexOf('];', src.indexOf('const PRESETS_SP = [')) + 1).replace(/STARTER/g, src.match(/const STARTER = (\[[^;]*\]);/)[1]) + ')');
  const fly = (stack, AP, KICK) => {
    const s = {x:0, y:SP.RE, vx:0, vy:0, t:0, th:Math.PI/2, parts:E.vesselOf(stack), landed:{b:'earth', a:Math.PI/2}, lit:false}; E.landedFollow(s, 0); let ph = 'up';
    for (let i = 0; i < 60000; i++){
      const o = E.orbitOf(s), alt = o.alt, up = Math.atan2(s.y, s.x), c = {thr:1, turn:0, sas:'off'};
      if (ph === 'up' && alt > 500) ph = 'kick';
      if (ph === 'kick'){ c.turn = -.25; if (Math.abs(Math.atan2(Math.sin(s.th - up), Math.cos(s.th - up))) > KICK) ph = 'grav'; }
      if (ph === 'grav'){ c.sas = 'pro'; if (alt > 40e3 && o.vr < 150){ c.sas = 'off'; s.th = up - Math.PI/2 + cl((150 - o.vr)/400, 0, .7); } if (o.ap > AP) ph = 'coast'; }
      if (ph === 'coast'){ c.thr = 0; c.sas = 'pro'; if ((alt > AP - 60e3 && o.vr/9.5 < 60) || (o.vr < 0 && alt < AP - 60e3)) ph = 'circ'; }
      if (ph === 'circ'){ s.th = up - Math.PI/2 + cl(-o.vr/300, -.3, .6); if (o.pe > 150e3) return true; }
      if (E.thrustOf(s.parts, 1, 0, true).F === 0 && c.thr > 0){ const k = s.parts.map(q => q.k).lastIndexOf('dec'); if (k < 0) return false; s.parts = s.parts.slice(0, k); s.lit = false; }
      E.sfsStep(s, c, E.stepSize(s, c.thr > 0)); if (s.dead) return false;
    }
    return false;
  };
  for (const p of pre){ const v = E.vesselOf(p.stack); check(E.deltaV(v, 1).st[0].twr > 1.2, `${p.name}: 이륙 추력비가 1.2보다 작아요`);
    check([.15, .2, .3, .4].some(k => fly(p.stack.map(q => ({...q})), p.stack[0].k === 'mod' ? 420e3 : 220e3, k)), `${p.name}: 저궤도에 못 올라가요`); }
}

check(scripts.includes('js/siege3d.js') && scripts.indexOf('js/siege3d.js') > scripts.indexOf('js/town3d.js') && scripts.indexOf('js/siege3d.js') > scripts.indexOf('js/sites.js'), 'siege3d.js는 sites.js · town3d.js 다음에 불러야 해요');
{ const csrc65 = fs.readFileSync(path.join(dir, 'js/core.js'), 'utf8'), sp = csrc65.match(/speed:\s*\{[^\n]*max:(\d+)/), cs = csrc65.match(/const CRAFT_SPD = \[([^\]]*)\]/);
  check(sp && cs && +sp[1] < cs[1].split(',').length, '제작 속도 상한이 CRAFT_SPD 칸 수를 넘으면 안 돼요');
  const ac = csrc65.match(/sAcc:\s*\{[^\n]*max:(\d+)/); check(ac && .4 + .1*(+ac[1]) <= 1.0001, '쫄병 조준은 100%를 넘으면 안 돼요');
  const hsrc = fs.readFileSync(path.join(dir, 'js/hud.js'), 'utf8'); check(/sign\('wallfix'/.test(hsrc) && /const REPAIR_G = \d+/.test(hsrc), '낮 성벽에 수리 표지판이 있어야 해요'); }
if (failed){ console.error(`physics castle: ${failed}개 실패`); process.exit(1); }
console.log('physics castle ok');
