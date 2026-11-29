'use strict';
/* ═════════ 7.2 사치 (부자 놀이 · 돈을 눈에 보이게 쓰는 곳) ═════════
   사용자: "뭔가 비주얼적인 돈낭비 컨텐츠도 필요할 듯" → 고른 7가지. 항구 카드의 「💎 사치」 탭에서 산다. 성 방어(화력)에는 도움이 없다.
   · 황금 동상: 성 마당에 주인공(얼굴 사진 그대로)을 금으로 · 단계마다 커진다
   · 금박: 흉벽 → 탑 → 성벽 앞면 → 지붕 · 깃발 순서로 금을 입힌다 (재질만 바꿔서 성벽 엑스레이도 그대로 된다)
   · 크리스털 성벽: 성벽 앞면이 수정이 된다. 밤에 탑 빔이 지나가면 앞 땅에 무지개가 펼쳐진다(프리즘 분산: 짧은 파장일수록 굴절률이 커서 더 꺾인다)
   · 불꽃놀이: 밤을 막으면 마당에서 쏘아 올린다. 원소마다 불꽃 색(불꽃 반응 = 들뜬 전자가 내려오며 내는 선 스펙트럼)
   · 레이저 쇼: 밤을 막으면 성 위에서 레이저로 하늘에 글자를 그린다
   · 내 이름 별: 바위산 관측소가 있으면 밤하늘의 별 하나에 이름을 붙인다
   · 달에 얼굴: 달 기지가 있으면 달 앞면에 성주 얼굴을 크레이터로 새긴다 (성의 밤하늘 달 · 우주 발사장의 달 둘 다)
   이 파일은 space3d.js 다음에 불러온다. 최상위에서 G를 만지지 않는다. */
const LUX_STATUE = [{h:2, cost:20000}, {h:4, cost:50000}, {h:6.5, cost:120000}, {h:9, cost:300000}, {h:13, cost:800000}];
const LUX_GILD = [{name:'흉벽 · 난간', cost:40000}, {name:'양쪽 탑', cost:120000}, {name:'성벽 앞면', cost:250000}, {name:'지붕 · 깃발', cost:60000}];
const LUX = {crystal:400000, fw:30000, fwNight:2000, laser:80000, laserNight:5000, star:50000, starMax:8, moon:1000000};
const FW_EL = [
  {el:'Li', name:'리튬', nm:671, col:0xff2a3a}, {el:'Na', name:'나트륨', nm:589, col:0xffc21a}, {el:'K', name:'칼륨', nm:404, col:0xb06cff},
  {el:'Cu', name:'구리', nm:515, col:0x2bf0b0}, {el:'Sr', name:'스트론튬', nm:650, col:0xff3b2a}, {el:'Ba', name:'바륨', nm:524, col:0x7dff4a}, {el:'Ca', name:'칼슘', nm:622, col:0xff7a2a},
];
const LX = () => { const R = RC(); R.lux = Object.assign({statue:0, gild:0, crystal:false, skin:'gold', fw:false, fwOn:true, laser:false, laserOn:true, text:'', stars:[], moon:false}, R.lux || {}); return R.lux; };

/* ── 사치 탭 (항구 카드 rich.js의 portHtml이 부른다) ── */
function luxHtml(){
  const L = LX(), R = RC(), row = (ic, name, desc, btn) => `<div class="lx-row"><div class="lx-ic">${ic}</div><div class="lx-t"><b>${name}</b><small>${desc}</small></div><div class="lx-b">${btn}</div></div>`;
  const st = LUX_STATUE[L.statue], gd = LUX_GILD[L.gild];
  const rows = [
    row('🗿', `황금 동상 ${L.statue ? `· ${LUX_STATUE[L.statue - 1].h} m` : ''}`, '성 마당에 주인공을 금으로 세워요 · 얼굴 사진도 그대로 · 돈을 넣을수록 커져요',
      st ? goldBtn('lux', `${L.statue ? '키우기' : '세우기'} ${st.h} m · ${gfmt(st.cost)}`, st.cost, 'data-v="statue"') : '<b class="ok">최대 크기</b>'),
    row('✨', `금박 ${L.gild}/${LUX_GILD.length}`, `성에 금을 입혀요 · ${LUX_GILD.map((g, i) => i < L.gild ? `<s>${g.name}</s>` : g.name).join(' → ')}`,
      gd ? goldBtn('lux', `${gd.name} · ${gfmt(gd.cost)}`, gd.cost, 'data-v="gild"') : '<b class="ok">온통 금</b>'),
    row('💎', '크리스털 성벽', '성벽 앞면이 수정이 돼요 · 밤에 탑 빔이 지나가면 앞 땅에 무지개(빨강이 덜, 보라가 더 꺾여요)',
      L.crystal ? (L.gild > 2 ? `<span class="chips">${['gold', 'crystal'].map(k => `<button type="button" data-rx="luxSkin" data-v="${k}" aria-pressed="${L.skin === k}">${k === 'gold' ? '금' : '수정'}</button>`).join('')}</span>` : '<b class="ok">세웠어요</b>') : goldBtn('lux', `수정으로 · ${gfmt(LUX.crystal)}`, LUX.crystal, 'data-v="crystal"')),
    row('🎆', '불꽃놀이', `밤을 막을 때마다 마당에서 쏘아 올려요 · 한 번에 ${gfmt(LUX.fwNight)} · 원소마다 불꽃 색이 달라요(Na 589 nm 노랑 …)`,
      L.fw ? `<label class="lx-on"><input type="checkbox" data-rx="luxOn" data-v="fwOn" ${L.fwOn ? 'checked' : ''}> 밤마다 켜기</label>` : goldBtn('lux', `발사대 사기 · ${gfmt(LUX.fw)}`, LUX.fw, 'data-v="fw"')),
    row('🟩', '레이저 쇼', `밤을 막을 때마다 하늘에 레이저로 글자를 써요 · 한 번에 ${gfmt(LUX.laserNight)}`,
      L.laser ? `<span class="lx-laser"><input id="lxText" maxlength="10" value="${(L.text || '').replace(/"/g, '&quot;')}" placeholder="하늘에 쓸 말"><label class="lx-on"><input type="checkbox" data-rx="luxOn" data-v="laserOn" ${L.laserOn ? 'checked' : ''}> 켜기</label></span>` : goldBtn('lux', `무대 사기 · ${gfmt(LUX.laser)}`, LUX.laser, 'data-v="laser"')),
    row('⭐', `내 이름 별 ${L.stars.length}/${LUX.starMax}`, `밤하늘 별에 이름을 붙여요 · 바위산 관측소가 있어야 해요${L.stars.length ? ` · ${L.stars.map(s => s.name).join(', ')}` : ''}`,
      L.stars.length < LUX.starMax ? `<span class="lx-laser"><input id="lxStar" maxlength="8" placeholder="별 이름">${goldBtn('lux', `붙이기 · ${gfmt(LUX.star)}`, LUX.star, 'data-v="star"', !!G.sites.mount, '먼저: 바위산 관측소')}</span>` : '<b class="ok">다 붙였어요</b>'),
    row('🌕', '달에 얼굴 새기기', '달 앞면에 성주 얼굴을 크레이터로 새겨요 · 성의 밤하늘 · 우주 발사장의 달 모두 · 꾸미기의 얼굴 사진을 써요',
      L.moon ? '<b class="ok">새겼어요</b>' : goldBtn('lux', `새기기 · ${gfmt(LUX.moon)}`, LUX.moon, 'data-v="moon"', !!R.col.moon, '먼저: 달 기지')),
  ];
  return `<p class="muted">돈을 눈에 보이게 쓰는 곳이에요. 성 방어에는 도움이 안 돼요. 💰 ${gfmt(G.gold)}</p><div class="lx-list">${rows.join('')}</div>`;
}
$('cards').addEventListener('click', ev => {
  const b = ev.target.closest('[data-rx="lux"],[data-rx="luxSkin"]'); if (!b || b.disabled) return;
  const L = LX(), v = b.dataset.v, pay = c => { if (G.gold < c) return false; G.gold -= c; return true; };
  if (b.dataset.rx === 'luxSkin'){ L.skin = v; }
  else if (v === 'statue'){ const s = LUX_STATUE[L.statue]; if (!s || !pay(s.cost)) return; L.statue++; UI.rx.msg = {t:`🗿 황금 동상이 ${s.h} m가 됐어요`}; }
  else if (v === 'gild'){ const s = LUX_GILD[L.gild]; if (!s || !pay(s.cost)) return; L.gild++; L.skin = 'gold'; UI.rx.msg = {t:`✨ ${s.name}에 금을 입혔어요`}; }
  else if (v === 'crystal'){ if (L.crystal || !pay(LUX.crystal)) return; L.crystal = true; L.skin = 'crystal'; UI.rx.msg = {t:'💎 성벽 앞면이 수정이 됐어요 · 밤에 빔이 지나가면 무지개가 떠요'}; }
  else if (v === 'fw'){ if (L.fw || !pay(LUX.fw)) return; L.fw = true; UI.rx.msg = {t:'🎆 불꽃 발사대를 샀어요 · 밤을 막으면 터져요'}; }
  else if (v === 'laser'){ if (L.laser || !pay(LUX.laser)) return; L.laser = true; L.text = L.text || '조하민'; UI.rx.msg = {t:'🟩 레이저 무대를 샀어요 · 하늘에 쓸 말을 적어요'}; }
  else if (v === 'star'){ const el = document.getElementById('lxStar'), name = (el && el.value.trim()) || `별 ${L.stars.length + 1}`; if (!G.sites.mount || L.stars.length >= LUX.starMax || !pay(LUX.star)) return;
    L.stars.push({name:name.slice(0, 8), k:L.stars.length}); UI.rx.msg = {t:`⭐ 밤하늘 별에 「${name}」 이름을 붙였어요`}; }
  else if (v === 'moon'){ if (L.moon || !RC().col.moon || !pay(LUX.moon)) return; L.moon = true; UI.rx.msg = {t:'🌕 달에 얼굴을 새겼어요 · 밤하늘을 봐요'}; }
  else return;
  luxKey = ''; renderAll();
});
$('cards').addEventListener('change', ev => { const el = ev.target; if (el.dataset && el.dataset.rx === 'luxOn'){ LX()[el.dataset.v] = el.checked; } });
document.addEventListener('input', ev => { if (ev.target.id === 'lxText'){ LX().text = ev.target.value.slice(0, 10); } });

/* ── 성 모습에 입히기 ── */
const lxMat = {gold:std(0xf0c850, {metalness:.35, roughness:.3, emissive:0x6a4a10, emissiveIntensity:.35}), goldD:std(0xdcb040, {metalness:.35, roughness:.34, emissive:0x5a3e0c, emissiveIntensity:.3}),
  crystal:new THREE.MeshStandardMaterial({color:0xcff6ff, metalness:.1, roughness:.04, transparent:true, opacity:.42, emissive:0x2a7ab8, emissiveIntensity:.25, depthWrite:false})};
const lxOrig = new Map(); let luxKey = '', lxStatue = null, lxStars = null;
function lxSwap(mesh, mat){ if (!lxOrig.has(mesh)) lxOrig.set(mesh, mesh.material); mesh.material = mat || lxOrig.get(mesh); }
function luxParts(){
  const P = {rail:[], tower:[], facade:[], roof:[]};
  wScene.traverse(o => {
    if (!o.isMesh) return; const g = o.geometry, pr = g.parameters || {};
    if (o.userData.wallPart === 2) P.rail.push(o);
    else if (o.userData.wallPart === 1) P.facade.push(o);
    else if (g.type === 'CylinderGeometry' && pr.radiusTop === 2.4) P.tower.push(o);
    else if (g.type === 'BoxGeometry' && pr.width === .8 && pr.height === .8 && Math.abs(Math.abs(o.position.x) - 20.2) < 3) P.tower.push(o);
    else if (g.type === 'ConeGeometry' && pr.radius === 3 && Math.abs(Math.abs(o.position.x) - 20.2) < .1) P.roof.push(o);
    else if (g.type === 'PlaneGeometry' && (pr.width === 1.2 && pr.height === .7 || pr.width === 1.4 && pr.height === 3.2)) P.roof.push(o);
  });
  return P;
}
let lxP = null;
function luxApply(){
  const L = (G && G.rich && G.rich.lux) || {}, key = JSON.stringify([L.statue, L.gild, L.crystal, L.skin, L.stars, L.moon, lookOf().face, !!faceImg]);
  if (key === luxKey) return; luxKey = key;
  lxP = lxP || luxParts();
  const gild = L.gild || 0, cr = L.crystal && (L.skin === 'crystal' || gild < 3);
  for (const m of lxP.rail) lxSwap(m, gild >= 1 ? lxMat.goldD : null);
  for (const m of lxP.tower) lxSwap(m, gild >= 2 ? lxMat.gold : null);
  for (const m of lxP.facade) lxSwap(m, cr ? lxMat.crystal : gild >= 3 ? lxMat.gold : null);
  for (const m of lxP.roof) lxSwap(m, gild >= 4 ? lxMat.gold : null);
  // 동상
  if (lxStatue){ wScene.remove(lxStatue); dispose(lxStatue); lxStatue = null; }
  if (L.statue){
    const h = LUX_STATUE[L.statue - 1].h, g = new THREE.Group(), hero = new THREE.Group(); buildHeroInto(hero, lookOf());
    hero.traverse(o => { if (o.isMesh && !(o.material && o.material.map)) o.material = lxMat.gold; });
    const k = h/1.75; hero.scale.setScalar(k); hero.position.y = .5; g.add(hero);
    const ped = new THREE.Mesh(new THREE.BoxGeometry(1.4*k*.6 + 1, .5, 1.4*k*.6 + 1), std(0xe8e2d4, {roughness:.5})); ped.position.y = .25; g.add(ped);
    const pl = label([`성주 황금 동상`, `${h} m`], {size:18, bold:true, color:'#ffe08a', sub:'#ffd9a8', bg:'rgba(30,18,10,.6)', h:.02}); pl.position.set(0, h + 1.3, 0); g.add(pl);
    g.position.set(-27, 0, -64); g.rotation.y = Math.PI - .35; wScene.add(g); lxStatue = g;   // 강 건너 왼쪽 숲 앞 (밤 화면 · 전체 보기에서 보이고 들판은 안 가림), 성 쪽을 본다
  }
  // 이름 붙인 별 (밤에만)
  if (lxStars){ wScene.remove(lxStars); dispose(lxStars); lxStars = null; }
  if (L.stars && L.stars.length){
    lxStars = new THREE.Group();
    L.stars.forEach((s, i) => { const a = -1.1 + i*.32, y = 60 + (i % 3)*14;
      const st = new THREE.Sprite(new THREE.SpriteMaterial({map:lxStarTex(), color:0xfff6d0, transparent:true, depthWrite:false, fog:false})); st.scale.setScalar(5); st.position.set(Math.sin(a)*150, y, -Math.cos(a)*150); lxStars.add(st);
      const nl = label([`★ ${s.name}`], {size:20, bold:true, color:'#fff3c4', h:.07}); nl.position.copy(st.position).add(V(0, -4.5, 0)); lxStars.add(nl); });
    wScene.add(lxStars);
  }
  lxMoon(L.moon);
}
let lxStarT = null;
function lxStarTex(){ if (lxStarT) return lxStarT; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,240,200,.9)'); g.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(31, 0, 2, 64); x.fillRect(0, 31, 64, 2); return (lxStarT = new THREE.CanvasTexture(c)); }
/* 달 얼굴: 회색 달에 얼굴을 흑백 · 오목하게(크레이터처럼) 그린다 */
let lxMoonOn = null, lxMoonOld = null, lxSpaceOld = null;
function moonFaceCanvas(w, h, cx, cy, r){
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = '#a7a7a2'; x.fillRect(0, 0, w, h); seed = 77; for (let i = 0; i < 180; i++){ x.fillStyle = srand() < .5 ? 'rgba(60,60,64,.3)' : 'rgba(230,230,225,.25)'; x.beginPath(); x.arc(srand()*w, srand()*h, 2 + srand()*w/40, 0, Math.PI*2); x.fill(); }
  const f = document.createElement('canvas'); f.width = f.height = 256; const q = f.getContext('2d');
  if (faceImg){ q.filter = 'grayscale(1) contrast(1.4)'; q.drawImage(faceImg, 0, 0, 256, 256); q.filter = 'none'; }
  else { q.fillStyle = '#888'; q.fillRect(0, 0, 256, 256); q.fillStyle = '#333'; q.beginPath(); q.arc(85, 100, 18, 0, 7); q.arc(171, 100, 18, 0, 7); q.fill(); q.lineWidth = 12; q.strokeStyle = '#333'; q.beginPath(); q.arc(128, 140, 60, .2, Math.PI - .2); q.stroke(); }
  const g = q.createRadialGradient(128, 128, 70, 128, 128, 128); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.globalCompositeOperation = 'destination-in'; q.fillStyle = g; q.fillRect(0, 0, 256, 256);
  x.globalAlpha = .75; x.globalCompositeOperation = 'multiply'; x.drawImage(f, cx - r, cy - r, 2*r, 2*r); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  x.strokeStyle = 'rgba(70,70,70,.5)'; x.lineWidth = Math.max(2, r*.05); x.beginPath(); x.arc(cx, cy, r*.98, 0, Math.PI*2); x.stroke();   // 크레이터 테두리
  return c;
}
function lxMoon(on){
  const mk = `${!!on}${!!faceImg}`; if (mk === lxMoonOn) return; lxMoonOn = mk; on = !!on;
  if (!lxMoonOld) lxMoonOld = moon.material;
  if (on){
    // 성의 달: 구 UV에서 앞(카메라 쪽 +z, u = 0.25)에 얼굴
    const t = new THREE.CanvasTexture(moonFaceCanvas(512, 256, 128, 128, 70)); moon.material = new THREE.MeshBasicMaterial({map:t, fog:false}); moon.rotation.y = 0;
    // 우주 발사장의 달: 지구를 보는 쪽(경도 각 MOON0 → u = (MOON0 − π)/2π)
    if (typeof xMoon !== 'undefined' && xMoon.children[0]){ const m = xMoon.children[0]; if (!lxSpaceOld) lxSpaceOld = m.material.map; const u = ((SP.MOON0 - Math.PI)/(2*Math.PI) + 1) % 1;
      m.material.map = new THREE.CanvasTexture(moonFaceCanvas(2048, 1024, u*2048, 512, 150)); m.material.needsUpdate = true; }
  } else {
    moon.material = lxMoonOld;
    if (lxSpaceOld && typeof xMoon !== 'undefined' && xMoon.children[0]){ xMoon.children[0].material.map = lxSpaceOld; xMoon.children[0].material.needsUpdate = true; }
  }
}
/* ── 불꽃놀이 · 레이저 쇼 (밤을 막으면) ── */
const lxFx = new THREE.Group(); wScene.add(lxFx);
const LXS = {fw:[], shells:[], laser:null, t:0, rain:[]};
function fireworksStart(){
  LXS.shells = []; for (let i = 0; i < 14; i++) LXS.shells.push({t0:i*.55 + Math.random()*.3, x:-26 + Math.random()*52, z:-14 - Math.random()*32, y1:13 + Math.random()*10, el:FW_EL[i % FW_EL.length], m:null, done:false});
  LXS.t = 0; LXS.on = true;
}
function fwTick(dt){
  if (!LXS.on) return; LXS.t += dt;
  for (const s of LXS.shells){
    if (s.done || LXS.t < s.t0) continue;
    const tt = LXS.t - s.t0;
    if (!s.m){ s.m = new THREE.Mesh(new THREE.SphereGeometry(.18, 6, 4), new THREE.MeshBasicMaterial({color:0xfff2c0})); lxFx.add(s.m); }
    if (tt < 1.1){ const k = 1 - (1 - tt/1.1)**2; s.m.position.set(s.x*k, WALL_TOP + 1 + (s.y1 - WALL_TOP - 1)*k, 1 + (s.z - 1)*k); continue; }   // 성 위에서 쏘아 올려 앞 들판 위에서 터진다
    if (!s.burst){ lxFx.remove(s.m); dispose(s.m);
      const n = 110, pos = new Float32Array(n*3), vel = []; for (let i = 0; i < n; i++){ const u = Math.random()*2 - 1, a = Math.random()*Math.PI*2, r = Math.sqrt(1 - u*u), sp = 9 + Math.random()*3; vel.push([r*Math.cos(a)*sp, u*sp, r*Math.sin(a)*sp]); pos.set([s.x, s.y1, s.z], i*3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      s.burst = new THREE.Points(g, new THREE.PointsMaterial({color:s.el.col, map:lxStarTex(), size:1.6, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending})); s.vel = vel; lxFx.add(s.burst);
      s.lab = label([`${s.el.el} · ${s.el.name}`, `${s.el.nm} nm`], {size:18, bold:true, color:`#${s.el.col.toString(16).padStart(6, '0')}`, sub:'#fff', h:.05}); s.lab.position.set(s.x, s.y1 + 5, s.z); lxFx.add(s.lab); s.tb = tt; }
    const bt = tt - s.tb, p = s.burst.geometry.attributes.position;
    for (let i = 0; i < s.vel.length; i++){ const v = s.vel[i]; v[1] -= 9.8*dt*.35; v[0] *= .985; v[1] *= .985; v[2] *= .985; p.array[i*3] += v[0]*dt; p.array[i*3 + 1] += v[1]*dt; p.array[i*3 + 2] += v[2]*dt; }
    p.needsUpdate = true; s.burst.material.opacity = Math.max(0, 1 - bt/2.4); s.lab.material.opacity = Math.max(0, 1 - bt/2.6);
    if (bt > 2.6){ lxFx.remove(s.burst); lxFx.remove(s.lab); dispose(s.burst); dispose(s.lab); s.done = true; }
  }
  if (LXS.shells.every(s => s.done)) LXS.on = false;
}
function laserStart(text){
  laserStop(); const g = new THREE.Group();
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d');
  x.font = '700 150px "IBM Plex Sans KR", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#3dff6a'; x.shadowBlur = 30; x.strokeStyle = '#7dff9a'; x.lineWidth = 7; x.strokeText(text, 512, 132); x.shadowBlur = 0; x.strokeStyle = '#e8ffe8'; x.lineWidth = 2; x.strokeText(text, 512, 132);
  const t = new THREE.CanvasTexture(c), board = new THREE.Mesh(new THREE.PlaneGeometry(64, 16), new THREE.MeshBasicMaterial({map:t, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, fog:false, opacity:0}));
  board.rotation.x = -Math.PI/2; board.position.set(0, .4, -58); g.add(board);   // 들판에 비추는 글자 (밤 화면 · 낮 결과 화면 모두 위에서 보인다)
  const beams = []; for (let i = 0; i < 6; i++){ const b = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 1, 6, 1, true), new THREE.MeshBasicMaterial({color:0x5dff7a, transparent:true, opacity:.75, depthWrite:false, blending:THREE.AdditiveBlending, fog:false})); g.add(b); beams.push(b); }
  wScene.add(g); LXS.laser = {g, board, beams, t:0};
}
function laserStop(){ if (LXS.laser){ wScene.remove(LXS.laser.g); dispose(LXS.laser.g); LXS.laser = null; } }
function laserTick(dt){
  const L = LXS.laser; if (!L) return; L.t += dt;
  const a = Math.min(1, L.t/1.2)*Math.max(0, Math.min(1, (10 - L.t)/1.5)); L.board.material.opacity = a;
  const from = V(0, WALL_TOP + 3, 2);
  L.beams.forEach((b, i) => { const tx = -30 + 60*((Math.sin(L.t*2.3 + i*1.7) + 1)/2), tz = -52 - 12*((Math.sin(L.t*3.1 + i) + 1)/2), to = V(tx, .4, tz), d = to.clone().sub(from), len = d.length();
    b.position.copy(from).addScaledVector(d, .5); b.scale.set(1, len, 1); b.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); b.material.opacity = .75*a; });
  if (L.t > 10) laserStop();
}
/* 크리스털 무지개: 빔이 켜진 탑 아래 성벽 앞 땅에 7색 부채 (빨강은 덜, 보라는 더 꺾인다) */
const RAINBOW = [0xff2a2a, 0xff8a1a, 0xffe21a, 0x3dff4a, 0x2ab8ff, 0x3a4aff, 0xa040ff];
const lxRain = new THREE.Group(); wScene.add(lxRain);
function rainTick(time){
  const L = (G && G.rich && G.rich.lux) || {}, on = L.crystal && (L.skin === 'crystal' || (L.gild || 0) < 3) && ['wave', 'sortie'].includes(G.mode);
  const want = on ? SOCKETS.filter(so => so.tower && so.tower.beam && so.tower.beam.visible) : [];
  while (lxRain.children.length > want.length){ const o = lxRain.children.pop(); dispose(o); }
  while (lxRain.children.length < want.length){
    const g = new THREE.Group(); RAINBOW.forEach((c, i) => { const n = 1.5 + .012*i*i, ang = .1 + i*.045; const m = new THREE.Mesh(new THREE.PlaneGeometry(.45, 7), new THREE.MeshBasicMaterial({color:c, transparent:true, opacity:.5, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide}));
      m.rotation.x = -Math.PI/2; m.position.set((i - 3)*.42*(1 + n - 1.5), .06, -4.6 - i*.18); m.rotation.z = (i - 3)*ang*.25; g.add(m); });
    lxRain.add(g);
  }
  want.forEach((so, i) => { const g = lxRain.children[i]; g.position.set(so.x, 0, 0); g.children.forEach((m, k) => { m.material.opacity = .35 + .2*Math.sin(time*6 + k); }); });
}
const _wAnimate72 = window.wAnimate;
window.wAnimate = function(t){
  _wAnimate72.apply(this, arguments);
  const now = performance.now(), dt = Math.min(.05, (now - (LXS.last || now))/1000); LXS.last = now;
  fwTick(dt); laserTick(dt); rainTick(t);
  if (lxStars) lxStars.visible = !!isNight;
  if (G) luxApply();
};
const _waveCleared72 = window.waveCleared;
window.waveCleared = function(){
  _waveCleared72.apply(this, arguments);
  const L = G.rich && G.rich.lux; if (!L) return;
  let spent = 0;
  if (L.fw && L.fwOn && G.gold >= LUX.fwNight){ G.gold -= LUX.fwNight; spent += LUX.fwNight; fireworksStart(); }
  if (L.laser && L.laserOn && G.gold >= LUX.laserNight){ G.gold -= LUX.laserNight; spent += LUX.laserNight; setTimeout(() => laserStart((L.text || '조하민').slice(0, 10)), 2500); }
  if (spent && G.report){ G.report.lux = spent; renderAll(); }
};
const _clearedPanel72 = window.clearedPanel;
window.clearedPanel = function(){
  _clearedPanel72();
  const s = (G.report || {}).lux, d = $('result'); if (!s || !d) return;
  const rows = d.querySelector('.rows'); if (rows && !rows.querySelector('.lx-r')) rows.insertAdjacentHTML('beforeend', `<div class="row lx-r"><span>사치 (불꽃 · 레이저)</span><b>−${s.toLocaleString()}G</b></div>`);
};
for (const fn of ['startWave', 'restart']){ const old = window[fn]; if (typeof old === 'function') window[fn] = function(...a){ laserStop(); for (const s of LXS.shells){ for (const o of [s.m, s.burst, s.lab]) if (o){ lxFx.remove(o); dispose(o); } } LXS.shells = []; LXS.on = false; luxKey = ''; return old.apply(this, a); }; }

(function(){
  const c = document.createElement('style');
  c.textContent = `
.lx-list{display:grid;gap:5px;margin-top:6px}
.lx-row{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:8px;align-items:center;padding:7px 8px;border:1px solid var(--line);border-radius:9px;background:var(--panel-2)}
.lx-ic{font-size:24px;text-align:center}
.lx-t{display:grid;min-width:0}.lx-t b{font-size:12.5px}.lx-t small{font-size:10.5px;color:var(--muted);line-height:1.4}
.lx-b .btn{font-size:12px;padding:7px 9px;white-space:nowrap}
.lx-on{display:flex;gap:5px;align-items:center;font-size:12px;white-space:nowrap}
.lx-laser{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
.lx-laser input:not([type]),.lx-laser input[type=text]{width:110px;padding:6px 8px;border-radius:7px;border:1px solid var(--line);background:var(--panel);color:var(--ink);font-size:12px}
@media (max-width:620px){ .lx-row{grid-template-columns:30px minmax(0,1fr)} .lx-b{grid-column:1 / -1;display:flex;justify-content:flex-end} }`;
  document.head.appendChild(c);
})();
