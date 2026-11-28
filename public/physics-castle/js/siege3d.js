'use strict';
/* ═════════ 7.0 · 3D 대형 무기 공방 ═════════
   사용자: "대형무기공방도 3d"
   · G.mode 'siege': 지도의 대형 무기 공방을 누르면 들어온다. 공방 작업대에 지금 고른 대형 포를 실제 크기(1 = 1 m)로 올린다.
     옆 작은 받침에 원래 탑을, 앞에 주인공(1.6 m)을 세워 크기를 비교한다. 경통은 반투명이라 램프 · 렌즈가 보인다.
   · 조작은 오른쪽 공방 카드(siegeHtml) 그대로. 카드를 닫으면 작업대 위 표지판으로 다시 연다.
   · 화면을 끌면 작업대 둘레를 돈다. 휠 · 두 손가락으로 가까이 · 멀리.
   이 파일은 town3d.js 다음, 맨 마지막에 불러온다. */
const gScene = new THREE.Scene(), gDyn = new THREE.Group(), gHero = new THREE.Group();
const GS = {az:-.7, el:.3, zoom:1, key:'', open:true, len:2, top:1.5, axis:1.2, picks:[]};
const G_BENCH = .85;   // 작업대 높이 (m)
(function(){
  gScene.background = new THREE.Color(0x2b2118); gScene.fog = new THREE.Fog(0x2b2118, 26, 60);
  gScene.add(new THREE.HemisphereLight(0xfff1dc, 0x4a3a2a, .7));
  const sun = new THREE.DirectionalLight(0xfff4e0, .75); sun.position.set(-6, 12, 9); gScene.add(sun);
  const lamp = new THREE.PointLight(0xffc98a, .8, 22); lamp.position.set(3, 5.4, 1); gScene.add(lamp);
  const wood = c => std(c, {roughness:.85, flatShading:true});
  // 바닥 · 공방 (앞이 트인 헛간)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), std(0x57504a, {roughness:.95})); floor.rotation.x = -Math.PI/2; gScene.add(floor);
  const planks = new THREE.Mesh(new THREE.PlaneGeometry(18, 11), wood(0x6e5a44)); planks.rotation.x = -Math.PI/2; planks.position.set(3, .01, -1); gScene.add(planks);
  const back = new THREE.Mesh(new THREE.BoxGeometry(18, 6.2, .35), wood(0x8a6a48)); back.position.set(3, 3.1, -6.5); gScene.add(back);
  for (const sx of [-1, 1]){ const w = new THREE.Mesh(new THREE.BoxGeometry(.35, 6.2, 11), wood(0x84644a)); w.position.set(3 + sx*9, 3.1, -1); gScene.add(w); }
  for (const x of [-5.8, 11.8]){ const p = new THREE.Mesh(new THREE.BoxGeometry(.4, 6.2, .4), wood(0x5a3e28)); p.position.set(x, 3.1, 4.4); gScene.add(p); }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(18.4, .45, .45), wood(0x5a3e28)); beam.position.set(3, 6.1, 4.4); gScene.add(beam);
  for (const s of [-1, 1]){ const r = new THREE.Mesh(new THREE.BoxGeometry(18.8, .25, 6.6), wood(0xa0442e)); r.position.set(3, 7.1, -1 + s*2.85); r.rotation.x = s*.32; gScene.add(r); }
  // 벽 선반 · 렌즈 걸이 · 상자
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(6, .12, .6), wood(0x5a3e28)); shelf.position.set(-1.5, 2.6, -6.1); gScene.add(shelf);
  for (let i = 0; i < 5; i++){ const l = new THREE.Mesh(new THREE.CylinderGeometry(.22 + i*.05, .22 + i*.05, .04, 24), std(0xa8e6ff, {transparent:true, opacity:.6, roughness:.05})); l.rotation.z = Math.PI/2; l.position.set(-3.6 + i*1.05, 3.05 + i*.05, -6.05); gScene.add(l); }
  for (const [x, z, s] of [[9.5, -4.6, 1], [10.6, -4.8, .8], [9.9, -3.6, .7], [-4.4, -4.8, .9]]){ const c = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), wood(0x9a7448)); c.position.set(x, s/2, z); c.rotation.y = x*.3; gScene.add(c); }
  // 작업대 (긴 탁자)
  const top = new THREE.Mesh(new THREE.BoxGeometry(7.6, .12, 1.8), wood(0x6b4a2c)); top.position.set(3, G_BENCH - .06, 0); gScene.add(top);
  for (const x of [-.6, 6.6]) for (const z of [-.75, .75]){ const leg = new THREE.Mesh(new THREE.BoxGeometry(.14, G_BENCH - .12, .14), wood(0x4e3420)); leg.position.set(x, (G_BENCH - .12)/2, z); gScene.add(leg); }
  // 원래 탑 받침 (작업대 앞 왼쪽)
  const ped = new THREE.Mesh(new THREE.BoxGeometry(1.4, G_BENCH, .7), wood(0x6b4a2c)); ped.position.set(1, G_BENCH/2, 1.9); gScene.add(ped);
  gScene.add(gDyn, gHero);
})();

/* 지금 공방 카드에서 고른 것 (siegeHtml과 같은 규칙) */
function gPick(){
  const towers = G.designs.filter(d => d.kind === 'tower');
  if (!towers.find(d => d.id === UI.sg.base)) UI.sg.base = (towers[0] || {}).id;
  const base = towers.find(d => d.id === UI.sg.base); if (!base) return null;
  const q = sgVar(UI.sg.v); return {base, q, sd:sgMake(base, q)};
}
/* 포 한 대 (실제 크기, 원점 = 경통 뒤끝 · 축 높이): 반투명 경통 · 테 · 램프(또는 레이저 매질) · 렌즈 · 편광판 */
function gCannon(d){
  const g = new THREE.Group(), L = barrelOf(d)/100, r = inchOf(d)*INCH_CM/200, mir = wallOf(d) === 'mirror', col = new THREE.Color(beamColor(d));
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 40, 1, true), std(mir ? 0xdfe7f0 : 0x262b36, {metalness:mir ? .9 : .35, roughness:mir ? .12 : .6, transparent:true, opacity:mir ? .5 : .42, side:THREE.DoubleSide, depthWrite:false}));
  tube.rotation.z = Math.PI/2; tube.position.x = L/2; g.add(tube);
  const rimT = Math.max(.006, r*.07);
  for (const x of [0, L]){ const rim = new THREE.Mesh(new THREE.TorusGeometry(r, rimT, 8, 40), std(0x9aa3b2, {metalness:.75, roughness:.3})); rim.rotation.y = Math.PI/2; rim.position.x = x; g.add(rim); }
  const cap = new THREE.Mesh(new THREE.CircleGeometry(r, 40), std(0x1b1f28, {side:THREE.DoubleSide})); cap.rotation.y = Math.PI/2; cap.position.x = -.002; g.add(cap);
  if (isLaser(d)){
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(Math.min(r*.4, .03), Math.min(r*.4, .03), L*.5, 16), std(col.getHex(), {emissive:col.getHex(), emissiveIntensity:.6}));
    rod.rotation.z = Math.PI/2; rod.position.x = L*.3; g.add(rod);
  } else {
    const ls = lampR(d)/100, mat = std(0xfff6e6, {emissive:col.clone().lerp(new THREE.Color(0xffffff), .4).getHex(), emissiveIntensity:1.1});
    const R = Math.max(.004, ls), b = new THREE.Mesh(new THREE.SphereGeometry(R, 20, 14), mat); b.position.set(R, 0, 0); g.add(b);
    const glow = new THREE.PointLight(col.getHex(), .9, Math.max(1.5, L*1.4)); glow.position.set(Math.max(.05, ls*2), 0, 0); g.add(glow);
  }
  for (const e of d.els){
    const x = e.x/100;
    if (e.type === 'pol'){ const p = new THREE.Mesh(new THREE.CylinderGeometry(r*.97, r*.97, Math.max(.004, r*.04), 32), std(0x27324a, {transparent:true, opacity:.6})); p.rotation.z = Math.PI/2; p.position.x = x; g.add(p); continue; }
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(r*.97, r*.97, Math.max(.005, r*.1), 36), std(0xa8e6ff, {transparent:true, opacity:.5, roughness:.05, emissive:0x2a90c8, emissiveIntensity:.25}));
    lens.rotation.z = Math.PI/2; lens.position.x = x; g.add(lens);
  }
  return {g, L, r};
}
/* 묶기 ×n: 같은 경통 n개를 한 포가에 묶는다 (경통마다 램프 하나 → 출구 넓이도 n배라 휘도 보존을 어기지 않는다) */
function gBundle(d, n){
  if (n <= 1) return gCannon(d);
  const g = new THREE.Group(), one = gCannon(d), r = one.r, ring = n === 2 ? r*1.08 : r*1.08/Math.sin(Math.PI/n);
  for (let i = 0; i < n; i++){ const a = (i/n + (n === 4 ? .125 : n === 3 ? .25 : 0))*Math.PI*2, c = i ? gCannon(d) : one; c.g.position.set(0, Math.sin(a)*ring, Math.cos(a)*ring); g.add(c.g); }
  for (const f of [.15, .85]){ const band = new THREE.Mesh(new THREE.TorusGeometry(ring + r*1.02, Math.max(.006, r*.08), 8, 40), std(0x6b5a44, {metalness:.6, roughness:.4})); band.rotation.y = Math.PI/2; band.position.x = one.L*f; g.add(band); }
  return {g, L:one.L, r:ring + r};
}
/* 7.0 특수 무기 모형 (실제 크기): 형광등 통나무 · 회전 등대 · 빛의 레일건 */
function gSpecial(k){
  const g = new THREE.Group(), X = SPECIALS[k];
  if (k === 'log'){   // 형광등 12개를 통나무처럼: 길이 1.2 m · 관 지름 2.6 cm
    const L = 1.2, tr = .013, n = X.tubes, glow = std(0xeef8ff, {emissive:0xcfe9ff, emissiveIntensity:1.2});
    for (let i = 0; i < n; i++){ const ring = i < 4 ? .03 : .065, j = i < 4 ? i/4 : (i - 4)/(n - 4), a = j*Math.PI*2 + (i < 4 ? .4 : 0), t = new THREE.Mesh(new THREE.CylinderGeometry(tr, tr, L, 12), glow); t.rotation.z = Math.PI/2; t.position.set(L/2, Math.sin(a)*ring, Math.cos(a)*ring); g.add(t); }
    for (const x of [.08, L/2, L - .08]){ const b = new THREE.Mesh(new THREE.TorusGeometry(.082, .008, 8, 30), std(0x8a5a32, {roughness:.8})); b.rotation.y = Math.PI/2; b.position.x = x; g.add(b); }
    const pl = new THREE.PointLight(0xdff1ff, 1.2, 6); pl.position.set(L/2, 0, 0); g.add(pl);
    return {g, L, r:.09};
  }
  if (k === 'house'){   // 회전 등대: 24″ 프레넬 렌즈(동심원 띠) + 짧은 몸통
    const one = gCannon(specialDesign('house')), R = one.r;
    for (let i = 1; i <= 6; i++){ const ring = new THREE.Mesh(new THREE.TorusGeometry(R*i/6.3, R*.025, 6, 48), std(0xbfe9ff, {transparent:true, opacity:.7, emissive:0x4aa8d8, emissiveIntensity:.4})); ring.rotation.y = Math.PI/2; ring.position.x = one.L - .01; one.g.add(ring); }
    return one;
  }
  // 빛의 레일건: 레일 두 줄(간격 0.2 m · 길이 4 m) · 탄 · 콘덴서 상자 · 자석
  const L = X.len, metal = std(0xb9c3cf, {metalness:.85, roughness:.25});
  for (const s of [-1, 1]){ const rail = new THREE.Mesh(new THREE.BoxGeometry(L, .06, .04), metal); rail.position.set(L/2, 0, s*X.gap/2); g.add(rail); }
  const slug = new THREE.Mesh(new THREE.BoxGeometry(.18, .07, X.gap - .04), std(0xe0a040, {metalness:.7, roughness:.3})); slug.position.set(.15, 0, 0); g.add(slug);
  for (let i = 0; i < 5; i++){ const m = new THREE.Mesh(new THREE.BoxGeometry(.5, .1, .5), std(0x3a2f6a, {metalness:.4})); m.position.set(.4 + i*.8, -.09, 0); g.add(m); }   // 자석 (자기장 B)
  for (let i = 0; i < 3; i++){ const c = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .4, 16), std(0x2b6cb0, {metalness:.5})); c.position.set(-.35, 0, (i - 1)*.32); g.add(c); }   // 콘덴서
  const arc = new THREE.Mesh(new THREE.BoxGeometry(L*.95, .012, .012), new THREE.MeshBasicMaterial({color:0x9fe0ff})); arc.position.set(L*.5, .05, 0); g.add(arc);
  return {g, L, r:.3};
}
/* 받침대 두 개 (경통을 축 높이 h에 올린다) */
function gCradle(x, r, h, floorY){
  const g = new THREE.Group(), w = Math.max(.12, r*1.3), wood = std(0x4e3420, {roughness:.85, flatShading:true});
  const post = new THREE.Mesh(new THREE.BoxGeometry(.1, Math.max(.02, h - r - floorY), w*.6), wood); post.position.set(x, floorY + (h - r - floorY)/2, 0); g.add(post);
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(.14, .06, w*1.4), wood); saddle.position.set(x, h - r - .03, 0); g.add(saddle);
  return g;
}
const gKey = P => P ? JSON.stringify([G.sites.siege, P.base.id, P.q.k, UI.sg.lamp, P.sd.barrel, P.sd.inch, P.sd.ls, P.sd.wall, P.sd.source, P.sd.mods, P.sd.els, lookOf()]) : `none${G.sites.siege}`;
function gSync(force){
  const P = G.sites.siege ? gPick() : null, key = gKey(P);
  if (!force && key === GS.key) return; GS.key = key;
  clearGroup(gDyn); GS.picks = [];
  clearGroup(gHero); buildHeroInto(gHero, lookOf());
  if (!G.sites.siege){
    // 아직 공방 터: 쌓인 목재 · 표지
    for (let i = 0; i < 6; i++){ const p = new THREE.Mesh(new THREE.BoxGeometry(3.2, .14, .3), std(0x9a7448, {flatShading:true})); p.position.set(3 + (i%2)*.3, G_BENCH + .07 + Math.floor(i/2)*.15, -.4 + (i%3)*.35); gDyn.add(p); }
    const l = label(['공방 터', '공방을 지으면 여기서 대형 포를 만들어요'], {size:22, bold:true, color:'#fff6e6', sub:'#ffd9b8', bg:'rgba(43,33,24,.85)', h:.0075}); l.position.set(3, 2.2, 0); gDyn.add(l);
    GS.len = 4; GS.axis = 1.2; GS.top = 1.6; gHero.position.set(7.5, 0, .2); gHero.rotation.y = -1.1; return;
  }
  if (!P){ GS.len = 4; GS.axis = 1.2; GS.top = 1.6; gHero.position.set(7.5, 0, .2); return; }
  const n = P.q.n || 1, big = P.q.sp ? gSpecial(P.q.sp) : gBundle(P.sd, n), L = big.L, r = big.r, axis = G_BENCH + r + .16, x0 = 3 - L/2, lk = Math.max(1, (Math.max(L, 2.4)*1.2 + 3.6)/6);   // 카메라가 멀어지면 이름표도 키운다
  if (big.stand) big.g.position.set(3.2, 0, -.9); else big.g.position.set(x0, axis, 0);   // 등대 렌즈는 작업대 뒤 바닥에 세움
  gDyn.add(big.g); GS.picks.push(big.g);
  if (!big.stand) for (const f of [.18, .82]) gDyn.add(gCradle(x0 + L*f, r, axis, G_BENCH));
  // 원래 탑 (받침 위) · 주인공 (앞)
  const one = gCannon(P.base), oy = G_BENCH + one.r + .12;   // (특수 무기도 비교용으로 고른 탑을 그대로 둔다)
  one.g.position.set(1 - one.L/2, oy, 1.9); gDyn.add(one.g);
  for (const f of [.2, .8]){ const c = gCradle(1 - one.L/2 + one.L*f, one.r, oy, G_BENCH); c.position.z = 1.9; gDyn.add(c); }
  const ol = label([`원래 탑 · ${inchOf(P.base)}″`, `경통 ${barrelOf(P.base)} cm`], {size:18, color:'#fff6e6', sub:'#ffd9b8', bg:'rgba(43,33,24,.8)', h:.0055*lk}); ol.position.set(1, oy + one.r + .35, 1.9); gDyn.add(ol);
  gHero.position.set(7.5, 0, .2); gHero.rotation.y = -1.1;   // 작업대 오른쪽 끝 옆 (포를 안 가리게)
  const sub = P.q.sp ? SPECIALS[P.q.sp].sub : isLaser(P.sd) ? `경통 ${fmtLen(barrelOf(P.sd))} · ${inchOf(P.sd)}″` : `지름 ${fmtLen(r*200)} · 경통 ${fmtLen(barrelOf(P.sd))} · 램프 r ${lampR(P.sd).toFixed(1)} cm${n > 1 ? ` · 경통 ${n}개` : ''}`;
  const tl = label([P.sd.name, sub], {size:22, bold:true, color:'#fff6e6', sub:'#ffd9b8', bg:'rgba(43,33,24,.85)', h:.0075*lk}); tl.position.set(3, big.stand ? big.top + .45 : axis + r + .55, big.stand ? -.9 : 0); gDyn.add(tl);
  GS.len = Math.max(L, 2.4); GS.axis = big.stand ? big.top/2 : axis; GS.top = big.stand ? big.top : axis + r;
}
function enterSiege(){
  G.mode = 'siege'; G.showSettings = false; UI.site = null; GS.open = true; gSync(true); renderAll();
  hint('대형 무기 공방이에요 · 화면을 끌면 작업대 둘레를 돌아요 · 주인공(1.6 m)과 원래 탑으로 크기를 비교해 봐요');
}
window.siegePanel = function(){
  if (!painted) return renderAll();
  gSync();
  if (GS.open) paintPop('site', {fixed:'right'}, siegeHtml(), false, {cls:'site site-siege'});
  else sign('gopen', () => V(3, GS.top + 1.2, 0), sgB('data-gs="open"', '🛠', '공방 카드 열기', G.sites.siege ? '설계 · 방식 · 램프 · 만들기' : '공방 짓기', 'go'));
};
/* 지도의 공방을 누르면 3D 공방으로 */
$('map').addEventListener('click', ev => {
  const g = ev.target.closest('.mp'); if (!g || g.dataset.go !== 'siege') return;
  ev.stopPropagation(); ev.stopImmediatePropagation(); enterSiege();
}, true);
// window에 걸어야 hud의 ✕ 처리(document)보다 먼저 돈다 → 닫은 뒤 다시 그릴 때 카드 대신 표지판
window.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('button'); if (!b) return;
  if (b.dataset.gs === 'open'){ ev.stopPropagation(); GS.open = true; renderAll(); }
  else if (b.dataset.pclose === 'site' && G.mode === 'siege'){ GS.open = false; }
}, true);
/* 끌어서 돌리기 · 휠/두 손가락으로 가까이 · 누르면 카드 */
const gPtr = new Map(); let gPinch = 0, gMoved = 0;
stage.addEventListener('pointerdown', ev => {
  if (G.mode !== 'siege' || ev.target !== canvas) return;
  ev.stopPropagation(); try { canvas.setPointerCapture(ev.pointerId); } catch(e){}
  gPtr.set(ev.pointerId, {x:ev.clientX, y:ev.clientY}); gMoved = 0;
  if (gPtr.size === 2){ const [a, b] = [...gPtr.values()]; gPinch = Math.hypot(a.x - b.x, a.y - b.y); }
}, true);
stage.addEventListener('pointermove', ev => {
  if (G.mode !== 'siege' || !gPtr.has(ev.pointerId)) return;
  ev.stopPropagation(); const p = gPtr.get(ev.pointerId), dx = ev.clientX - p.x, dy = ev.clientY - p.y; p.x = ev.clientX; p.y = ev.clientY;
  if (gPtr.size === 2){ const [a, b] = [...gPtr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (gPinch > 0) GS.zoom = clamp(GS.zoom*d/gPinch, .5, 3); gPinch = d; gMoved += 99; return; }
  gMoved += Math.abs(dx) + Math.abs(dy); GS.az = clamp(GS.az - dx*.007, -1.35, 1.35);   // 공방 앞쪽 반원에서만 GS.el = clamp(GS.el + dy*.004, .08, 1.05);
}, true);
for (const t of ['pointerup', 'pointercancel']) stage.addEventListener(t, ev => {
  if (G.mode !== 'siege' || !gPtr.has(ev.pointerId)) return;
  ev.stopPropagation(); gPtr.delete(ev.pointerId); if (gPtr.size < 2) gPinch = 0;
  if (t === 'pointerup' && gMoved < 9 && gPtr.size === 0){
    setRay(ev); const hit = ray.intersectObjects(GS.picks, true)[0];
    if (hit && !GS.open){ GS.open = true; renderAll(); }
  }
}, true);
stage.addEventListener('wheel', ev => { if (G.mode !== 'siege') return; ev.preventDefault(); GS.zoom = clamp(GS.zoom*(ev.deltaY > 0 ? .9 : 1.1), .5, 3); }, {passive:false});
const _camGoal70 = window.camGoal;
window.camGoal = function(){
  if (G.mode === 'siege'){
    const tall = camera.aspect < 1.1, dist = Math.max(6, GS.len*1.2 + 3.6)*(tall ? 1.6 : 1)/GS.zoom, c = CARDS.get('site');
    let sx = 0; if (c && !narrowUI()){ const ppm = stage.clientHeight/(2*dist*Math.tan(rad(camera.fov/2))); sx = (c.el.offsetWidth + 24)/2/ppm; }
    let sy = 0; if (c && narrowUI()){ const ppm = stage.clientHeight/(2*dist*Math.tan(rad(camera.fov/2))); sy = c.el.offsetHeight/2/ppm; }   // 폰: 아래 카드 위로 포가 오게
    const T = V(3, GS.axis, 0), ce = Math.cos(GS.el), se = Math.sin(GS.el);
    const right = V(Math.cos(GS.az), 0, -Math.sin(GS.az)), up = V(-se*Math.sin(GS.az), ce, -se*Math.cos(GS.az));   // 화면 오른쪽 · 위 방향
    T.add(right.multiplyScalar(sx)).sub(up.multiplyScalar(sy));
    goalPos.set(T.x + dist*ce*Math.sin(GS.az), Math.min(5.8, T.y + dist*se), T.z + dist*ce*Math.cos(GS.az)); goalLook.copy(T); return .14;   // 지붕 밑에서
  }
  return _camGoal70();
};
