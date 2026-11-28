'use strict';
/* ═════════ 성 (월드) ═════════ */
const wScene = new THREE.Scene();
wScene.fog = new THREE.Fog(0x0b1220, 90, 210);
wScene.add(new THREE.HemisphereLight(0xbfd2ff, 0x1a2418, .75));
{ const m = new THREE.DirectionalLight(0xdfe8ff, .85); m.position.set(-14, 30, 18); wScene.add(m); }
const M2W = .55, dToZ = d => -1.3 - d*M2W, zToD = z => (-1.3 - z)/M2W;
const WALL_TOP = 8, STAIR_X = 17.8;
const RIVER = [40, 48];
const FLOORS = {4:{y:WALL_TOP, z:.35, name:'옥상'}, 3:{y:6, z:.75, name:'3층'}, 2:{y:4, z:.75, name:'2층'}, 1:{y:2, z:.75, name:'1층'}};
const SOCKETS = [
  ...[-14, -8.5, -3, 3, 8.5, 14].map(x => ({x, floor:4})),
  ...[3, 2, 1].flatMap(f => [-12, -6, 6, 12].map(x => ({x, floor:f}))),
].map((so, i) => Object.assign(so, {i, tower:null, y:FLOORS[so.floor].y, z:so.floor === 4 ? -.25 : .15}));
const sockName = so => so.floor === 4 ? `옥상 ${so.i + 1}` : `${FLOORS[so.floor].name} ${SOCKETS.filter(q => q.floor === so.floor).indexOf(so) + 1}`;
const built = f => !!G.floors[f];
const builtFloors = () => [4, 3, 2, 1].filter(built);
let walkways = [], river, gate, aimMark;
const wallMats = [];
const sockPicks = [], floorGroups = {};
const hero = new THREE.Group();
const heroBeam = beamMesh(0xffffff), sortieBeam = beamMesh(0xffffff), previewGroup = new THREE.Group(), fxGroup = new THREE.Group();
function wBuild(){
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), std(0x22352b, {roughness:.9})); ground.rotation.x = -Math.PI/2; wScene.add(ground);
  const court = new THREE.Mesh(new THREE.PlaneGeometry(44, 22), std(0x262b36)); court.rotation.x = -Math.PI/2; court.position.set(0, .02, 11); wScene.add(court);
  for (let d = 10; d <= 100; d += 10){
    const ln = new THREE.Mesh(new THREE.PlaneGeometry(40, .06), new THREE.MeshBasicMaterial({color:0x8e98b0, transparent:true, opacity:.28})); ln.rotation.x = -Math.PI/2; ln.position.set(0, .03, dToZ(d)); wScene.add(ln);
    const l = label(`${d} m`, {size:20, color:'#9fb0cc', h:.03}); l.position.set(-15.5, .4, dToZ(d)); wScene.add(l);
  }
  const z0 = dToZ(RIVER[0]), z1 = dToZ(RIVER[1]);
  river = new THREE.Mesh(new THREE.PlaneGeometry(80, z0 - z1), new THREE.MeshStandardMaterial({color:0x2b6f9e, roughness:.25, metalness:.2, emissive:0x0d3552, emissiveIntensity:.6, transparent:true, opacity:.9}));
  river.rotation.x = -Math.PI/2; river.position.set(0, .04, (z0 + z1)/2); wScene.add(river);
  const rl = label(['얕은 강', '40–48 m · 적이 느려져요'], {size:22, color:'#bfe3ff', sub:'#8fc3e8', h:.032}); rl.position.set(9, .8, (z0 + z1)/2); wScene.add(rl);
  const stone = std(0x5a6178, {roughness:.85}), stoneD = std(0x4a5065, {roughness:.85}), wallStone = std(0x5a6178, {roughness:.85}), wallStoneD = std(0x4a5065, {roughness:.85});
  wallMats.push(wallStone, wallStoneD);
  const facade = new THREE.Mesh(new THREE.BoxGeometry(37, WALL_TOP - .06, .96), wallStone); facade.position.set(0, (WALL_TOP - .06)/2, -.7); facade.userData.wallPart = 1; wScene.add(facade);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(36.96, .3, 2.54), std(0x6b7289)); roof.position.set(0, WALL_TOP - .15, .12); wScene.add(roof); roof.userData.floor = 4; walkways.push(roof);
  for (let x = -17.8; x <= 17.8; x += 1.8){ const mer = new THREE.Mesh(new THREE.BoxGeometry(1, 1, .45), wallStoneD); mer.position.set(x, WALL_TOP + .5, -1); mer.userData.wallPart = 2; wScene.add(mer); }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(37, .45, .2), wallStoneD); rail.position.set(0, WALL_TOP + .22, 1.3); rail.userData.wallPart = 2; wScene.add(rail);
  gate = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, .1), std(0x2a1d14)); gate.position.set(0, 1.7, -1.27); wScene.add(gate);
  for (const s of [-1, 1]){
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, WALL_TOP + 1.6, 28), stone); tw.position.set(s*20.2, (WALL_TOP + 1.6)/2, 0); wScene.add(tw);
    for (let a = 0; a < 12; a += 2){ const m = new THREE.Mesh(new THREE.BoxGeometry(.8, .8, .5), stoneD), t = a/12*Math.PI*2; m.position.set(s*20.2 + Math.cos(t)*2.2, WALL_TOP + 2, Math.sin(t)*2.2); m.rotation.y = -t; wScene.add(m); }
    for (let k = 0; k < 16; k++){ const st = new THREE.Mesh(new THREE.BoxGeometry(1.1, .22, .8), std(0x7a8196)); st.position.set(s*(18.3 + (k % 2)*.35), k*.5 + .2, 2.2 - (k % 4)*.12); wScene.add(st); }
    const sl = label('계단', {size:18, color:'#c9d1e3', h:.026}); sl.position.set(s*18.5, 1.2, 3.2); wScene.add(sl);
  }
  for (const f of [3, 2, 1]){
    const g = new THREE.Group(), y = FLOORS[f].y;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(36.96, .25, 1.74), std(0x6b7289)); slab.position.set(0, y - .125, .73); slab.userData.floor = f; g.add(slab); walkways.push(slab);
    const rl2 = new THREE.Mesh(new THREE.BoxGeometry(37, .45, .12), wallStoneD); rl2.position.set(0, y + .22, 1.55); rl2.userData.wallPart = 2; g.add(rl2);
    for (const so of SOCKETS.filter(q => q.floor === f)){ const slit = new THREE.Mesh(new THREE.BoxGeometry(.5, 1.1, .05), std(0x0b0f18)); slit.position.set(so.x, y + .95, -1.24); g.add(slit); }
    const fl = label(FLOORS[f].name, {size:20, color:'#ffb27a', bold:true, h:.028}); fl.position.set(-16.2, y + .5, 1.7); g.add(fl);
    g.visible = false; wScene.add(g); floorGroups[f] = g;
  }
  { const fl = label('옥상 (4층)', {size:20, color:'#ffb27a', bold:true, h:.028}); fl.position.set(-16.2, WALL_TOP + .5, 1.7); wScene.add(fl); }
  for (const so of SOCKETS){
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.6, .07, 8, 40), new THREE.MeshBasicMaterial({color:0xff8a3d})); ring.rotation.x = -Math.PI/2; ring.position.set(so.x, so.y + .03, so.z + (so.floor === 4 ? 0 : .3)); wScene.add(ring); so.ring = ring;
    const pick = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 1.4, 12), new THREE.MeshBasicMaterial({visible:false})); pick.position.set(so.x, so.y + .6, so.z + .3); pick.userData.sock = so; wScene.add(pick); sockPicks.push(pick);
  }
  // 주인공
  const hood = std(0xff8a3d, {roughness:.7});
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.27, .33, .85, 16), hood); body.position.y = .62; hero.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.24, 16, 12), std(0xf1d2b6)); head.position.y = 1.27; hero.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.26, 16, 12, 0, Math.PI*2, 0, Math.PI*.55), std(0x8a4f2a)); hair.position.y = 1.3; hero.add(hair);
  const tail = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), std(0x8a4f2a)); tail.position.set(0, 1.18, .27); tail.scale.set(1, 1.5, 1); hero.add(tail);
  const gun = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .6), std(0x2b3346, {metalness:.6})); gun.position.set(.3, .85, -.25); hero.add(gun);
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .3, 8), std(0x2b3346)); legL.position.set(-.12, .15, 0); hero.add(legL);
  const legR = legL.clone(); legR.position.x = .12; hero.add(legR); hero.userData.legs = [legL, legR];
  aimMark = new THREE.Mesh(new THREE.RingGeometry(.55, .75, 40), new THREE.MeshBasicMaterial({color:0xffd166, transparent:true, opacity:.85, side:THREE.DoubleSide, depthTest:false, fog:false})); aimMark.rotation.x = -Math.PI/2; aimMark.renderOrder = 9; aimMark.visible = false;
  wScene.add(hero, heroBeam, sortieBeam, previewGroup, fxGroup, aimMark);
  updateFloors();
}
function updateFloors(){ for (const f of [3, 2, 1]) floorGroups[f].visible = built(f); }
/* 밤에는 성벽을 반투명하게: 성벽 바로 앞(0–10 m)이 가려지지 않게 */
let xray = null;
function setWallXray(on){ if (xray === on) return; xray = on; for (const m of wallMats){ m.transparent = on; m.opacity = on ? .28 : 1; m.depthWrite = !on; m.needsUpdate = true; } }
function soldierMesh(s){
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.22, .27, .75, 12), std(0x5b6f96)); b.position.y = .55; g.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 10), std(0xe8c9a8)); h.position.y = 1.1; g.add(h);
  const helm = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 8, 0, Math.PI*2, 0, Math.PI*.5), std(0x8a99ad, {metalness:.6})); helm.position.y = 1.13; g.add(helm);
  const gd = s ? gunOf(s) : SOLDIER_GUN, gl = .35 + barrelOf(gd)/160*.6;
  const gun = new THREE.Mesh(new THREE.BoxGeometry(.1, .1, gl), std(0x2b3346, {metalness:.6})); gun.position.set(.26, .72, -gl/2 + .05); g.add(gun);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({color:new THREE.Color(beamColor(gd))})); tip.position.set(.26, .72, -gl + .05); g.add(tip);
  return g;
}
function towerMesh(d){
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, .45, 20), std(0x3a4152, {metalness:.4})); base.position.y = .22; g.add(base);
  const head = new THREE.Group(); head.position.y = .8; g.add(head);
  const blen = .7 + Math.min(barrelOf(d), 160)/160*1.3 + Math.max(0, barrelOf(d) - 160)/440*1.2, br = .2*Math.sqrt(inchOf(d)/2);   // 7.0 구경만큼 굵게(√ 배로 눌러서)
  const hb = new THREE.Mesh(new THREE.BoxGeometry(.62, .5, 1.1), std(0x232a3a, {metalness:.5, roughness:.4})); head.add(hb);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(br, br*1.1, blen, 16), std(wallOf(d) === 'mirror' ? 0x8e9ab0 : 0x2b3346, {metalness:.6, roughness:.35})); bar.rotation.x = Math.PI/2; bar.position.set(0, .05, -.55 - blen/2); head.add(bar);
  if (isLaser(d)){ const m = MEDIA[d.medium]; const rod = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 1, 12), std(m.color, {emissive:m.color, emissiveIntensity:.8})); rod.rotation.x = Math.PI/2; rod.position.y = .3; head.add(rod); }
  else { const lm = lampModel(d.source, .5); lm.rotation.y = Math.PI/2; lm.position.set(0, .35, .1); head.add(lm); }
  let z = -.62 - blen*.25;
  for (const e of d.els){
    if (e.type === 'pol'){
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .04, 24), std(0x2b3346, {transparent:true, opacity:.8})); disc.rotation.x = Math.PI/2; disc.position.z = z; head.add(disc);
      const ax = new THREE.Group(); ax.position.z = z; ax.rotation.z = rad(e.theta); ax.add(new THREE.Mesh(new THREE.BoxGeometry(.05, .6, .06), std(0xffd166, {emissive:0xffb020, emissiveIntensity:.6}))); head.add(ax);
      if (!head.userData.polAxis) head.userData.polAxis = ax;
    } else { const l = new THREE.Mesh(new THREE.SphereGeometry(.34, 20, 12), std(0xa8e6ff, {transparent:true, opacity:.6, roughness:.05, emissive:0x2a90c8, emissiveIntensity:.4})); l.scale.set(1, 1, e.type === 'convex' ? .35 : .15); l.position.z = z; head.add(l); }
    z -= .14;
  }
  g.userData.head = head; return g;
}
function addAutoMesh(T){
  const ant = new THREE.Group();
  ant.add(new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .55, 6), std(0xaab3c5)));
  const dish = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), std(0x5ad48e, {emissive:0x2a7a4a, emissiveIntensity:.8})); dish.position.y = .3; ant.add(dish);
  ant.position.set(.35, .8, .35); T.mesh.add(ant);
}
function setOperator(T, s){
  if (T.opMesh){ T.mesh.remove(T.opMesh); dispose(T.opMesh); T.opMesh = null; }
  T.soldier = s ? s.id : null;
  if (s){ T.opMesh = soldierMesh(s);T.opMesh.position.set(-.75, 0, .35); T.mesh.add(T.opMesh); }
}
function placeTower(so, item, auto){
  const mesh = towerMesh(item.design); if (item.design.kind === 'siege' && !item.design.special) mesh.scale.setScalar(1.25 + .1*modsOf(item.design)); mesh.position.set(so.x, so.y, so.z); mesh.userData.sock = so; wScene.add(mesh);
  so.tower = {design:item.design, uid:item.uid, mesh, auto:false, autoOn:true, soldier:null, beam:beamMesh(beamColor(item.design))};
  wScene.add(so.tower.beam);
  if (auto){ so.tower.auto = true; addAutoMesh(so.tower); }
}
function removeTower(so){
  const T = so.tower; if (!T) return;
  const s = G.soldiers.find(q => q.id === T.soldier); if (s){ s.role = 'idle'; s.sock = null; }
  wScene.remove(T.mesh); dispose(T.mesh); wScene.remove(T.beam); dispose(T.beam);
  G.inventory.push({uid:T.uid, design:T.design}); if (T.auto) G.gold += AUTO_PRICE/2;
  so.tower = null;
}
function buildPreview(){
  clearGroup(previewGroup);
  if (G.mode !== 'place' || G.sel == null) return;
  const so = SOCKETS[G.sel], d = so.tower ? so.tower.design : (G.inventory.find(it => it.uid === G.previewUid && isMount(it.design)) || {}).design; if (!d) return;
  const col = new THREE.Color(beamColor(d)), pos = [], cols = [], idx = []; let cap = 1e-9; for (let m = 1; m <= 100; m++) cap = Math.max(cap, fracAt(d, m));
  for (let m = 0; m <= 100; m++){
    const tr = traceD(d, Math.max(.01, m)), fr = fracAt(d, m), hw = clamp(.15 + tr.w*.012, .15, 1.6), z = dToZ(m), b = clamp(Math.sqrt(fr/cap), .06, 1)*Math.max(.15, tr.t);
    pos.push(so.x - hw, .06, z, so.x + hw, .06, z); for (let k = 0; k < 2; k++) cols.push(col.r*b, col.g*b, col.b*b);
    if (m){ const a = (m - 1)*2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx);
  previewGroup.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors:true, transparent:true, opacity:.85, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide, fog:false})));
  const bd = band(d), mid = bd ? (bd[0] + bd[1])/2 : 15;
  const l = label(bd ? ['빛이 잘 모이는 구간', `${bd[0]}–${bd[1]} m`] : ['모이지 않는 빛', '가까울수록 셈'], {size:22, color:'#ffffff', sub:'#ffd9b8', bg:'rgba(11,18,32,.85)', h:.03});
  l.position.set(so.x, 1.6, dToZ(clamp(mid, 5, 95))); previewGroup.add(l);
}

/* ═════════ 주인공 이동 (층 · 계단) ═════════ */
const H = () => G.hero;
function heroY(){ const h = H(); if (h.climb){ const a = FLOORS[h.climb.from].y, b = FLOORS[h.climb.to].y, t = h.climb.t; return a + (b - a)*t; } return FLOORS[h.floor].y; }
function heroZ(){ const h = H(); if (h.climb) return 2.2; return FLOORS[h.floor].z; }
function nextFloor(f, dir){ const fl = builtFloors().sort((a, b) => a - b); return dir > 0 ? fl.find(q => q > f) : fl.slice().reverse().find(q => q < f); }
function goTo(x, floor){
  const h = H(); x = clamp(x, -STAIR_X, STAIR_X);
  if (floor === h.floor && !h.climb){ h.route = [{x}]; return; }
  const sx = (Math.abs(h.x - STAIR_X) + Math.abs(STAIR_X - x)) < (Math.abs(h.x + STAIR_X) + Math.abs(-STAIR_X - x)) ? STAIR_X : -STAIR_X;
  h.route = [{x:sx}, {floor}, {x}];
}
function stepHero(dt){
  const h = H(), sp = 7*heroSpeed();
  if (h.climb){ h.climb.t += dt/.5; if (h.climb.t >= 1){ h.floor = h.climb.to; h.climb = null; } return true; }
  const st = h.route[0]; if (!st) return false;
  if (st.x != null){ const dx = st.x - h.x; if (Math.abs(dx) <= sp*dt){ h.x = st.x; h.route.shift(); } else h.x += Math.sign(dx)*sp*dt; h.walkDir = Math.sign(dx); return true; }
  if (st.floor != null){
    if (st.floor === h.floor){ h.route.shift(); return true; }
    const nf = nextFloor(h.floor, st.floor > h.floor ? 1 : -1); if (nf == null){ h.route = []; return false; }
    h.climb = {from:h.floor, to:nf, t:0}; return true;
  }
  return false;
}
const inStairs = () => Math.abs(H().x) > STAIR_X - .6;
const atSocket = i => i != null && SOCKETS[i].floor === H().floor && !H().climb && Math.abs(H().x - SOCKETS[i].x) < .3;
const nearSockets = () => SOCKETS.filter(s => built(s.floor) && s.floor === H().floor && !H().climb && Math.abs(H().x - s.x) < (G.mode === 'wave' ? 1.2 : .3)).sort((a, b) => Math.abs(H().x - a.x) - Math.abs(H().x - b.x));
function selectSocket(i){
  G.sel = i; const so = SOCKETS[i]; goTo(so.x, so.floor);
  G.previewUid = (G.inventory.find(it => isMount(it.design)) || {}).uid;
  buildPreview(); hint(so.tower ? `${sockName(so)} · 바닥 띠가 센 구간이에요` : `${sockName(so)} 자리로 가는 중`); renderAll();
}

/* ═════════ 웨이브 ═════════ */
function foeMesh(type, armor, scale = 1){
  const f = FOES[type], mat = std(f.color, {emissive:f.color, emissiveIntensity:.15, roughness:.5});
  if (f.boss) scale *= f.scale;
  const g = new THREE.Group(), body = foeBody(f.boss ? f.base : type, armor, mat);
  if (f.boss){ // 왕관
    const crown = new THREE.Group(), gold = new THREE.MeshStandardMaterial({color:0xffd166, emissive:0xffb020, emissiveIntensity:.6, metalness:.7, roughness:.3});
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(.22, .25, .14, 16, 1, true), gold); crown.add(ring);
    for (let i = 0; i < 5; i++){ const sp = new THREE.Mesh(new THREE.ConeGeometry(.06, .2, 6), gold); const a = i/5*Math.PI*2; sp.position.set(Math.cos(a)*.22, .15, Math.sin(a)*.22); crown.add(sp); }
    const top = {cs:1.05, kn:1.75, ca:1.55, sh:1.68, qg:1.1}[f.base] || 1.2; crown.position.y = top - (FOE_OFF[f.base] || .5); body.add(crown); }
  const bt = f.boss ? f.base : type;
  body.position.y = f.boss ? .5*scale : bt === 'ca' ? .75 : bt === 'na' ? .6 : bt === 'bt' ? 1.4 : bt === 'gt' ? .6 : bt === 'ne' ? 1.0 : bt === 'sh' ? .6 : .5; body.scale.setScalar(scale*(bt === 'ca' ? 1.25 : 1)); g.add(body);
  g.userData.body = body.userData.body;
  if (f.quantum){ const sh = []; body.traverse(o => { if (o.material && !o.userData.eye){ o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .1; o.material.depthWrite = false; sh.push(o.material); } }); g.userData.shade = sh;
    // 땅 위 간섭무늬: 밝은 줄 5개(밝기 = ρ). 유령이 퍼져 있는 동안만 보인다
    const fr = new THREE.Group();
    QG_RHO.forEach((rho, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 4.2), new THREE.MeshBasicMaterial({color:0xb8f0ff, transparent:true, opacity:.2 + .6*rho, depthWrite:false, fog:false})); m.rotation.x = -Math.PI/2; m.position.set((i - 2)*QG_DX*M2W, .06, 0); fr.add(m); });
    g.add(fr); g.userData.fringe = fr; }
  if (f.dark){ const sh = []; body.traverse(o => { if (o.material && !o.userData.eye){ o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .16; sh.push(o.material); } }); g.userData.shade = sh; }
  const bar = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .12), new THREE.MeshBasicMaterial({color:0x5ad48e, fog:false})); bar.position.y = f.boss ? 1.9*scale + .4 : type === 'ca' ? 2.1 : type === 'gt' ? 3.2*scale : type === 'bt' || type === 'ne' ? 2.1 : type === 'sh' ? 2.0 : type === 'sk' ? 1.0 : 1.55; g.add(bar); g.userData.bar = bar;
  return g;
}
function startWave(){
  G.queue = waveList(G.wave); G.waveMul = waveHpMul(G.queue, G.wave); G.total = G.queue.length; G.kills = 0; G.waveGold = 0; G.spawnT = .5; G.enemies = []; G.waveT = 0;
  G.mode = 'wave'; G.sel = null; G.ride = null; G.showSettings = false; G.sortieUsed = false; G.sortieResult = null; G.building = null;
  if (G.settings.autoClose) G.winOpen = false;
  H().route = []; buildPreview(); setWallXray(true);
  heroBeam.material.color.set(beamColor(G.weapon));
  const fresh = Object.keys(FOE_FROM).filter(k => FOE_FROM[k] === G.wave);
  hint(fresh.length ? `밤 ${G.wave} · 새 몬스터! ${fresh.map(k => FOE_TIP[k]).join(' / ')}` : `밤 ${G.wave} · 적이 온다! 화면을 누르면 그 지점으로 쏴요`);
  renderAll();
}
function spawnFoe(spec){
  const f = FOES[spec.type], hp = Math.round(f.hp*(spec.boss && !G.dgRun ? BOSS_MUL(G.wave) : (G.waveMul || hpMul(G.wave)))*(spec.elite ? ELITE_HP : 1)), mesh = foeMesh(spec.type, spec.armor, spec.elite ? 1.45 : 1), x = f.quantum ? 0 : -15 + Math.random()*30;
  mesh.position.set(x, 0, dToZ(100)); wScene.add(mesh);
  if (f.boss){ const l = label(f.name, {size:22, color:'#1a0d04', bg:'rgba(255,140,80,.95)', h:.03, bold:true}); l.position.set(0, 1.9*f.scale + 1.1, 0); mesh.add(l); showBossBanner(f); }
  if (spec.elite){ const l = label('정예', {size:18, color:'#1a0d04', bg:'rgba(255,209,102,.95)', h:.022, bold:true}); l.position.set(0, 3.1, 0); mesh.add(l); hint(`정예 ${josa(f.short, '이', '가')} 나타났어요 · 체력 ×${ELITE_HP} · 몸 ×1.45`); }
  G.enemies.push({type:spec.type, armor:spec.armor, mesh, x, d:100, hp, max:hp, hitT:0, elite:!!spec.elite, boss:!!f.boss, sum:0});
}
function killFoe(e, list){ wScene.remove(e.mesh); dispose(e.mesh); list.splice(list.indexOf(e), 1); }
function floatText(text, pos, bad){
  if (!G.settings.dmgText) return;
  const s = label(text, {size:20, color:'#ffffff', bg:bad ? 'rgba(200,50,70,.9)' : 'rgba(11,18,32,.85)', h:.03, bold:true});
  s.position.copy(pos); fxGroup.add(s); G.floats.push({s, life:1.1});
}
const tA = V(), tB = V();
const beamW = w => clamp(.04 + w*.004, .04, .5);
const spreadW = w => Math.min(w/100, 2.5)*M2W;   // 빔 반지름(cm) → 월드 반지름
/* 7.0 실제 빔 모양: 출구부터 표적까지 BEAM_RINGS곳의 빔 반지름(월드). 초점에서 가늘고 멀면 굵다 */
function beamProf(design, distM){
  const out = [];
  const m0 = Math.min(distM, barrelOf(design)/100 + .05);   // 경통 출구부터
  for (let k = 0; k < BEAM_RINGS; k++){ const m = Math.max(.3, m0 + (distM - m0)*k/(BEAM_RINGS - 1)); out.push(clamp(traceD(design, m).w/100*M2W, .02, 2.5*M2W)); }
  return out;
}
function towerOrigin(so){ return tA.set(so.x, so.y + 1.05, so.floor === 4 ? -.95 : -1.45); }
/* ═════════ 보스 ═════════ */
function bossStep(e, dt){
  const f = FOES[e.type];
  if (f.spin){ e.armor = ((e.armor || 0) + f.spin*dt) % 180; const sh = e.mesh.children[0] && e.mesh.children[0].userData.shield; if (sh) sh.rotation.z = rad(e.armor); }
  if (f.regen && e.hp > 0) e.hp = Math.min(e.max, e.hp + e.max*f.regen*dt);   // 젤리 여왕: 떨어진 젤리가 다시 붙어요
  if (f.dash){ const [every, len, mul] = f.dash; e.dashT = (e.dashT ?? every) - dt; if (e.dashT < 0){ if (e.dashT > -len) e.d -= f.speed*(mul - 1)*spdMul(G.wave)*dt; else e.dashT = every; } }   // 고블린 대장: 몇 초마다 돌진
  const th = [.75, .5, .25][e.sum]; if (th != null && e.hp < e.max*th){ e.sum++;
    const [t, n] = f.summon; for (let i = 0; i < n; i++){ spawnFoe({type:t, armor:t === 'kn' ? rnd([0, 90]) : null}); const k = G.enemies[G.enemies.length - 1]; k.mesh.position.set(e.mesh.position.x + (i - (n - 1)/2)*1.6, 0, e.mesh.position.z + .8); k.x = k.mesh.position.x; k.d = Math.max(1, zToD(k.mesh.position.z)); }
    G.total += n; floatText(`졸개 ${n}마리!`, V(e.mesh.position.x, 3.4, e.mesh.position.z), true); }
}
function showBossBanner(f){
  const b = $('banner'); if (!b) return;
  const tip = {Bs:'체력이 줄 때마다 슬라임을 불러요', Bk:'편광 방패가 계속 돌아요 · 편광된 빛은 cos²으로 출렁이고, 편광 안 된 빛은 늘 절반', Bg:'일함수 3.2 eV · 자외선만 통해요', Bd:'램프 빛 안에서만 보여요', Bq:'간섭무늬 밝은 줄에서만 · 경로 측정기를 켜면 두 줄로', Bn:'6초마다 세 배 빠르게 돌진해요 · 멀리서부터 쳐야 해요', Bb:'몸이 작고(28 cm) 빨라요 · 빛을 작게 모아야 다 맞아요', Bp:'쓰러지면 분열 슬라임 둘로 갈라져요', Be:'1.96 eV 근처 광자만 흡수 · 헬륨-네온 레이저나 빨간빛', Bt:'저항이 커서(60) 전압이 금방 막혀요 · 진동수 높은 빛으로', Ba:'1초에 체력 2.5%씩 다시 붙어요 · 한꺼번에 세게'}[Object.keys(FOES).find(k => FOES[k] === f)] || '';
  b.innerHTML = G.dgRun ? `<b>챕터 우두머리 · ${f.name}</b><span>${tip}<br>쓰러뜨리면 유물을 얻어요</span>` : `<b>보스 등장 · ${f.name}</b><span>${tip}<br>${f.ch ? '쓰러뜨리면 적의 소굴에 새 챕터가 열려요' : `처음 쓰러뜨리면 상금 ${f.prize}G`}</span>`; b.hidden = false; clearTimeout(showBossBanner.t); showBossBanner.t = setTimeout(() => { b.hidden = true; }, 5200);
}
function bossDefeated(e, f){
  if (G.dgRun) return;   // 던전 우두머리는 dungeon.js가 처리
  const id = e.type, first = !G.bosses[id]; G.bosses[id] = true; G.bossDown = true;
  floatText(`${f.name} 격파!`, V(e.mesh.position.x, 4, e.mesh.position.z));
  if (first && f.prize) G.gold += f.prize;
  if (first){ const b = $('banner'); if (b){ b.innerHTML = f.ch ? `<b>${f.name} 격파!</b><span>적의 소굴 ${f.ch}장 · ${DG_CH[f.ch].name}이 열렸어요<br>낮에 지도 북쪽으로 올라가요</span>` : `<b>${f.name} 격파!</b><span>처음 잡은 상금 ${f.prize}G</span>`; b.hidden = false; clearTimeout(showBossBanner.t); showBossBanner.t = setTimeout(() => { b.hidden = true; }, 5200); } }
}
/* 그림자 도깨비: 램프 빛이 닿는 곳에서만 보인다 (자동 조준 · 쫄병이 못 본다) */
const seen = e => (!FOES[e.type].dark || e.lit || e.d < SHADOW_NEAR) && (!FOES[e.type].quantum || e.qShow > 0);
/* 양자 유령: 퍼져 있다가(QG_SPREAD초) 한 줄에서 관측되어 나타난다(QG_SHOW초) */
const WHICH_X = 4, WHICH_DRAW = 1;
function quantumStep(e, dt){
  const u = e.mesh.userData;
  // 경로 측정기(상보성): 어느 문으로 왔는지 재면 간섭무늬가 사라지고, 두 문 자리(±4 m) 중 한 줄로만 늘 보이며 온다
  if (G.which && G.energy > 0 && !G.dgRun){
    if (e.slit == null) e.slit = Math.random() < .5 ? -1 : 1;
    e.qShow = 1; e.x = e.slit*WHICH_X*M2W*(FOES[e.type].boss ? .5 : 1); e.mesh.position.x = e.x;
    for (const m of u.shade || []) m.opacity = .9; if (u.fringe) u.fringe.visible = false; return;
  }
  if (e.qShow > 0){ e.qShow -= dt; if (e.qShow <= 0){ e.qWait = QG_SPREAD*(.7 + .6*Math.random()); e.x = 0; e.mesh.position.x = 0; } }
  else { e.qWait = (e.qWait ?? QG_SPREAD) - dt; if (e.qWait <= 0){ const k = qgPick(Math.random()); e.qShow = QG_SHOW; e.x = k*QG_DX*M2W; e.mesh.position.x = e.x;
    if (!G.toldGhost){ G.toldGhost = true; hint(`양자 유령: 두 문을 지나 간섭무늬 밝은 줄에서만 나타나요 · 줄 간격 Δx = λL/d = ${QG_DX} m · 가운데 줄이 제일 자주`); } } }
  const show = e.qShow > 0;
  for (const m of u.shade || []) m.opacity = show ? .9 : .1;
  if (u.fringe){ u.fringe.visible = !show; u.fringe.position.x = -e.mesh.position.x; }
}
function lightShadows(){
  const lamps = [];
  for (const so of SOCKETS) if (so.tower && !isLaser(so.tower.design)) lamps.push([so.x, towerOrigin(so).z]);
  if (G.weapon && !isLaser(G.weapon)) lamps.push(G.sortie && !G.sortie.auto ? [G.sortie.x, G.sortie.z] : [H().x, heroZ()]);
  const R = LAMP_LIGHT*M2W;
  for (const e of G.enemies){ if (!FOES[e.type].dark) continue;
    const was = e.lit; e.lit = lamps.some(([x, z]) => Math.hypot(e.mesh.position.x - x, e.mesh.position.z - z) < R);
    const v = seen(e), op = v ? 1 : .16; for (const m of e.mesh.userData.shade || []) m.opacity = op;
    if (v && !was && !e.toldLit && !G.toldShadow){ G.toldShadow = true; hint('그림자 도깨비는 램프 빛(램프 탑 · 주인공 램프 25 m 안)이나 성벽 12 m 안에서만 보여요'); }
  }
}
function pickNearest(ox, oz, list, cone, maxD, design){
  let best = null, bd = 1e9, good = null, gd = 1e9;
  for (const e of list){ if (!seen(e)) continue;
    const dx = e.mesh.position.x - ox, dz = e.mesh.position.z - oz; if (cone && dz > 0) continue;
    if (cone && Math.atan2(Math.abs(dx), -dz) > rad(cone)) continue;
    const dist = Math.hypot(dx, dz)/M2W; if (dist > maxD) continue;
    if (dist < bd){ bd = dist; best = e; }
    if (design && dist < gd && hitD(design, foeOf(e), dist, e.armor, null).v > 0){ gd = dist; good = e; }
  }
  if (good) return {e:good, dist:gd};
  return best ? {e:best, dist:bd} : null;
}
/* 탑의 표적: 교전 범위 [최소–최대 m] 밖은 안 본다(안 쏘니 전기도 안 쓴다).
   자동: 데미지가 나는 가장 가까운 적. 효율 문턱(Ⅲ)을 켜면 그 탑 최고 데미지의 35%보다 약하게 맞는 적은 건너뛴다 */
function pickTower(T, o, op){
  const [lo, hi] = rangeOf(T), eff = T.rng && T.rng.eff && G.research.range3;
  let best = null, bd = 1e9, good = null, gd = 1e9;
  for (const e of G.enemies){ if (!seen(e)) continue;
    const dx = e.mesh.position.x - o.x, dz = e.mesh.position.z - o.z; if (dz > 0 || Math.atan2(Math.abs(dx), -dz) > rad(42)) continue;
    const dist = Math.hypot(dx, dz)/M2W; if (dist < lo || dist > hi) continue;
    if (dist < bd){ bd = dist; best = e; }
    if (op === 'auto' && dist < gd){ const v = hitD(T.design, foeOf(e), dist, e.armor, null).v; if (v > 0 && (!eff || v >= EFF_MIN*peakV(T.design, e.type, e.armor))){ gd = dist; good = e; } }
  }
  if (good) return {e:good, dist:gd};
  if (eff) return null;
  return best ? {e:best, dist:bd} : null;
}
function applyHit(design, e, dist, dt, polTheta, acc = 1, scale){
  if (FOES[e.type].quantum && !(e.qShow > 0)) return {v:0, why:'퍼져 있음', w:1};
  const r = hitD(design, foeOf(e), dist, e.armor, polTheta, scale);
  if (r.v){ e.hp -= r.v*dt*acc; e.hitT = .1; bumpBest(r.v); }
  return r;
}
/* 넓게 퍼진 빛은 빔 안에 있는 적을 여러 마리 맞혀요 (대신 한 마리당 세기는 약해요) */
function splash(design, center, dist, dt, r, acc = 1, scale, origin){
  if (origin && !isLaser(design)) return beamSplash(design, center, origin, dt, acc, scale);
  const R = spreadW(r.w); if (R < .35) return;
  for (const o of G.enemies) if (o !== center && o.mesh.position.distanceTo(center.mesh.position) < R + .3) applyHit(design, o, dist, dt, null, acc, scale);
}
/* 7.0 램프 빔 안에 든 적은 전부 맞는다: 탑 → 표적 선분 위, 그 자리의 빔 반지름 + 몸 반지름 안. 각자 자기 거리로 계산 */
function beamSplash(design, center, o, dt, acc, scale){
  const dx0 = center.mesh.position.x - o.x, dz0 = center.mesh.position.z - o.z, L = Math.hypot(dx0, dz0) || 1, ux = dx0/L, uz = dz0/L;
  for (const q of G.enemies){
    if (q === center) continue;
    const px = q.mesh.position.x - o.x, pz = q.mesh.position.z - o.z, t = px*ux + pz*uz; if (t <= 0 || t > L + .6) continue;
    const dist = t/M2W, lat = Math.abs(px*uz - pz*ux), w = traceD(design, Math.max(.3, dist)).w;
    if (lat < (foeOf(q).rb + w)/100*M2W) applyHit(design, q, dist, dt, null, acc, scale);
  }
}
/* 대형 무기: 굵은 빔이 첫 적을 지나 같은 줄에 선 적들도 비춘다 (각자 자기 거리 · 자기 몸 크기로 계산) */
function pierce(design, o, first, dt, acc = 1){
  const dx0 = first.mesh.position.x - o.x, dz0 = first.mesh.position.z - o.z, L = Math.hypot(dx0, dz0) || 1, ux = dx0/L, uz = dz0/L;
  for (const q of G.enemies){
    if (q === first) continue;
    const px = q.mesh.position.x - o.x, pz = q.mesh.position.z - o.z, t = px*ux + pz*uz; if (t <= L*.98) continue;
    const dist = t/M2W, lat = Math.abs(px*uz - pz*ux), w = traceD(design, dist).w;
    if (lat < (foeOf(q).rb/100)*M2W + spreadW(w) + .15) applyHit(design, q, dist, dt, null, acc);
  }
}
/* ═════════ 7.0 특수 무기 (대형 무기 공방) ═════════ */
function specialGlow(T){
  if (T.glow) return T.glow;
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({color:0xdff1ff, transparent:true, opacity:.18, blending:THREE.AdditiveBlending, depthWrite:false}));
  g.add(m); const l = new THREE.PointLight(0xdff1ff, 1.6, 30); g.add(l); g.userData = {m, l}; T.mesh.add(g); g.position.y = (T.mesh.userData.head ? T.mesh.userData.head.position.y : 1) + .4; T.glow = g; return g;   // 탑에 붙여서 탑과 같이 사라진다
}
function specialTick(T, so, o, op, dt, noPower){
  const d = T.design, k = d.special, X = SPECIALS[k], head = T.mesh.userData.head, acc = op === 'soldier' ? .5 + .5*soldierAcc() : 1;
  const hitRaw = (e, v) => { if (FOES[e.type].quantum && !(e.qShow > 0)) return; e.hp -= v; e.hitT = .1; };
  if (k === 'log'){   // 형광등 통나무: 사방으로 · 역제곱
    T.beam.visible = false; const gl = specialGlow(T), draw = drawOf(d);
    if (G.energy < draw*dt){ gl.visible = false; return noPower(); }
    G.energy -= draw*dt; let n = 0;
    for (const e of G.enemies){ const dist = Math.hypot(e.mesh.position.x - o.x, e.mesh.position.z - o.z)/M2W; if (dist > X.range) continue;
      const r = hitIso(d, foeOf(e), dist); if (r.v){ hitRaw(e, r.v*dt*acc); bumpBest(r.v); n++; } }
    gl.visible = true; const R = X.range*M2W*(.9 + .05*Math.sin(performance.now()/160))/(T.mesh.scale.x || 1); gl.userData.m.scale.setScalar(R); gl.userData.m.material.opacity = n ? .16 : .07; gl.userData.l.intensity = n ? 2.2 : 1;
    return;
  }
  if (k === 'house'){   // 회전 등대: 120° 부채꼴을 쓴다
    const draw = drawOf(d); if (G.energy < draw*dt) return noPower();
    G.energy -= draw*dt; T.ph = (T.ph || 0) + dt*2*Math.PI/X.period;
    const yaw = rad(X.arc/2)*Math.sin(T.ph), dx = -Math.sin(yaw), dz = -Math.cos(yaw); head.rotation.y = yaw;
    for (const e of G.enemies){
      const px = e.mesh.position.x - o.x, pz = e.mesh.position.z - o.z, t = px*dx + pz*dz; if (t <= 0 || t > X.range*M2W) continue;
      const dist = t/M2W, lat = Math.abs(px*dz - pz*dx), w = traceD(d, dist).w;
      if (lat < (w + (foeOf(e).rb || BODY_REF))/100*M2W) applyHit(d, e, dist, dt, null, acc);
    }
    setBeam(T.beam, o, V(o.x + dx*X.range*M2W, .6, o.z + dz*X.range*M2W), beamW(traceD(d, 30).w), .55, beamProf(d, X.range));
    return;
  }
  if (k === 'rail'){   // 빛의 레일건: 배터리 → 콘덴서 → 한 발
    const take = Math.max(0, Math.min(X.rate*dt, G.energy, X.shot - (T.charge || 0))); G.energy -= take; T.charge = (T.charge || 0) + take;
    T.flash = (T.flash || 0) - dt; if (T.flash <= 0) T.beam.visible = false;
    if (T.charge < X.shot){ if (G.energy <= 0 && take === 0) noPower(); return; }
    const nb = pickTower(T, o, op); if (!nb) return;
    const e0 = nb.e, L = Math.hypot(e0.mesh.position.x - o.x, e0.mesh.position.z - o.z) || 1, dx = (e0.mesh.position.x - o.x)/L, dz = (e0.mesh.position.z - o.z)/L, sh = railShot();
    head.rotation.y = Math.atan2(-dx, -dz); let n = 0;
    for (const e of G.enemies){ const px = e.mesh.position.x - o.x, pz = e.mesh.position.z - o.z, t = px*dx + pz*dz; if (t <= 0) continue;
      if (Math.abs(px*dz - pz*dx) < X.lane*M2W + (foeOf(e).rb || BODY_REF)/100*M2W){ hitRaw(e, sh.dmg*acc*kindScale(d)); n++; } }
    T.charge = 0; T.flash = .18; floatText(`레일건 ${Math.round(sh.v)} m/s · ${n}마리 관통`, V(e0.mesh.position.x, 2.8, e0.mesh.position.z));
    setBeam(T.beam, o, V(o.x + dx*100*M2W, .7, o.z + dz*100*M2W), .08, 1); T.beam.visible = true;
  }
}
function fireAlong(design, origin, dirX, dirZ, dt, polTheta, zeroCtx){
  let best = null, bt = 1e9;
  for (const e of G.enemies){
    const px = e.mesh.position.x - origin.x, pz = e.mesh.position.z - origin.z, t = px*dirX + pz*dirZ; if (t <= 0) continue;
    const lat = Math.abs(px*dirZ - pz*dirX), w = traceD(design, t/M2W).w;
    if (lat < .65 + spreadW(w) && t < bt){ bt = t; best = e; }
  }
  const endT = best ? bt : 100*M2W;
  tB.set(origin.x + dirX*endT, best ? .9 : .3, origin.z + dirZ*endT);
  if (best){
    const dist = bt/M2W, r = applyHit(design, best, dist, dt, polTheta);
    splash(design, best, dist, dt, r, 1, undefined, origin);
    if (!r.v && zeroCtx){ zeroCtx.t -= dt; if (zeroCtx.t <= 0){ zeroCtx.t = 1.1; floatText(r.why, V(best.mesh.position.x, 2.6, best.mesh.position.z), true); } }
    return {target:best, end:tB, w:r.w, zero:!r.v, hit:r};
  }
  return {target:null, end:tB, w:1, zero:false};
}
const heroZero = {t:0}, rideZero = {t:0};
const SENS = {s:45, m:75, l:115};
function updateWave(dt){
  const S = G.sortie;
  G.waveT = (G.waveT || 0) + dt;
  if (G.queue.length){ G.spawnT -= dt; if (G.spawnT <= 0){ G.spawnT = Math.max(.5, 1.1 - .04*sq(G.wave)); spawnFoe(G.queue.shift()); } }
  if (S) sortieMove(dt);
  const sm = spdMul(G.wave);
  for (const e of G.enemies){
    const slow = !FOES[e.type].fly && e.d <= RIVER[1] && e.d >= RIVER[0] ? .35 : 1, sp = FOES[e.type].speed*slow*sm;
    e.hitT = Math.max(0, e.hitT - dt);
    let chased = false;
    if (S){
      let tgt = null, td = CHASE_R;
      for (const u of sortieUnits()){ const dd = Math.hypot(u.x - e.mesh.position.x, u.z - e.mesh.position.z); if (dd < td){ td = dd; tgt = u; } }
      e.chase = tgt;
      if (tgt){
        chased = true;
        const dx = tgt.x - e.mesh.position.x, dz = tgt.z - e.mesh.position.z;
        if (td > .8){ e.mesh.position.x += dx/td*sp*M2W*dt; e.mesh.position.z += dz/td*sp*M2W*dt; e.x = e.mesh.position.x; e.d = Math.max(0, zToD(e.mesh.position.z)); }
        e.cool = (e.cool || 0) - dt;
        if (td < .95 && e.cool <= 0){ e.cool = .8; tgt.hurt(FOES[e.type].wall); }
      }
    }
    if (!chased){ e.d -= sp*dt; e.mesh.position.z = dToZ(e.d); }
    // 몬스터가 노려보는 쪽: 토벌 중엔 쫓는 상대, 아니면 성벽 위 주인공
    if (!FOES[e.type].quantum){ let lx, lz; if (chased && e.chase){ lx = e.chase.x; lz = e.chase.z; } else { lx = S && !S.auto ? S.x : H().x; lz = S && !S.auto ? S.z : heroZ(); }
      const want = Math.atan2(lx - e.mesh.position.x, lz - e.mesh.position.z); let df = want - e.mesh.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); e.mesh.rotation.y += df*Math.min(1, dt*6); }
    { const fb = e.mesh.children[0]; if (fb && fb.userData.anim) fb.userData.anim(G.waveT + e.x); }
    e.mesh.position.y = slow < 1 ? -.25 : 0;
  }
  // 자동 출병
  if (!S && !G.sortieUsed && G.autoSortie !== 'off' && G.mode === 'wave' && G.soldiers.some(s => s.role === 'sortie' && !s.down)){
    if ((G.autoSortie === 'start' && G.waveT > 3 && G.enemies.length) || (G.autoSortie === 'half' && G.kills >= Math.ceil(G.total/2) && G.enemies.length)) startSortie(true);
  }
  // 탑: 탑승(수동) · 쫄병(조준 낮음) · 자동 모듈. 토벌 중에는 전부 정지
  aimMark.visible = false;
  if (!S) for (const so of SOCKETS){
    const T = so.tower; if (!T) continue;
    const o = towerOrigin(so).clone(), head = T.mesh.userData.head, draw = drawOf(T.design);
    const noPower = () => { T.beam.visible = false; T.zeroT = (T.zeroT || 0) - dt; if (T.zeroT <= 0){ T.zeroT = 1.6; floatText('전기 부족', V(o.x, o.y + 1.2, o.z), true); } };
    if (G.ride && G.ride.sock === so.i && !T.design.special){
      const [mx, mz] = moveInput(), rate = SENS[G.settings.sens] || 75;
      G.ride.yaw = clamp(G.ride.yaw - mx*rad(rate)*dt, -rad(62), rad(62));
      G.ride.aimD = clamp(G.ride.aimD - mz*rate*.55*dt, 2, 100);
      head.rotation.y = G.ride.yaw;
      if (head.userData.polAxis) head.userData.polAxis.rotation.z = rad(G.ride.theta);
      const dx = -Math.sin(G.ride.yaw), dz = -Math.cos(G.ride.yaw), ad = G.ride.aimD*M2W;
      aimMark.position.set(o.x + dx*ad, .08, o.z + dz*ad); aimMark.visible = true;
      if (!(G.ride.firing || G.keys[' '])){ T.beam.visible = false; G.ride.target = null; continue; }
      if (G.energy < draw*dt){ noPower(); continue; }
      G.energy -= draw*dt;
      const r = fireAlong(T.design, o, dx, dz, dt, hasPol(T.design) ? G.ride.theta : null, rideZero);
      G.ride.target = r.target;
      setBeam(T.beam, o, r.end, beamW(r.w), r.zero ? .25 : .8, beamProf(T.design, o.distanceTo(r.end)/M2W));
      continue;
    }
    if (head.userData.polAxis) head.userData.polAxis.rotation.z = rad(firstPol(T.design));
    const op = T.soldier != null ? 'soldier' : (T.auto && T.autoOn) ? 'auto' : null;
    if (!op){ T.beam.visible = false; if (T.glow) T.glow.visible = false; continue; }
    if (op === 'auto') G.energy = Math.max(0, G.energy - autoUpkeep()*dt);
    if (T.design.special){ specialTick(T, so, o, op, dt, noPower); continue; }   // 7.0 특수 무기
    const nb = pickTower(T, o, op);
    if (!nb){ T.beam.visible = false; continue; }
    if (G.energy < draw*dt){ noPower(); continue; }
    G.energy -= draw*dt;
    const e = nb.e, acc = op === 'soldier' ? soldierAcc() : 1;
    const jit = (1 - acc)*1.6, jx = (Math.random() - .5)*jit, jz = (Math.random() - .5)*jit;
    head.rotation.y = Math.atan2(-(e.mesh.position.x + jx - o.x), -(e.mesh.position.z + jz - o.z));
    const r = applyHit(T.design, e, nb.dist, dt, null, op === 'soldier' ? .5 + .5*acc : 1); splash(T.design, e, nb.dist, dt, r, op === 'soldier' ? .5 + .5*acc : 1, undefined, o);
    if (T.design.kind === 'siege') pierce(T.design, o, e, dt, op === 'soldier' ? .5 + .5*acc : 1);
    T.zeroT = (T.zeroT || 0) - dt;
    if (!r.v && T.zeroT <= 0){ T.zeroT = 1.2; floatText(r.why, V(e.mesh.position.x, 2.6, e.mesh.position.z), true); }
    setBeam(T.beam, o, tB.set(e.mesh.position.x + jx, e.mesh.position.y + .8, e.mesh.position.z + jz), beamW(r.w), r.v ? (r.sat ? .8 : .5) : .2, beamProf(T.design, nb.dist));
  } else for (const so of SOCKETS) if (so.tower){ so.tower.beam.visible = false; if (so.tower.glow) so.tower.glow.visible = false; }
  // 주인공 무기
  if (S && !S.auto) sortieFire(dt);
  else {
    if (S) sortieFire(dt);
    if (!G.ride){
      const o = V(H().x + .25, heroY() + 1.0, heroZ() - (H().floor === 4 ? .35 : 2.2));
      let target = null, dist = 0, end = null;
      if (G.aimHeld && G.aim){
        let bd = 2.5; for (const e of G.enemies){ const q = Math.hypot(e.mesh.position.x - G.aim.x, e.mesh.position.z - G.aim.z); if (q < bd){ bd = q; target = e; } }
        if (!target) end = V(G.aim.x, .2, G.aim.z);
      } else { const nb = pickNearest(o.x, o.z, G.enemies, 50, 70, G.weapon); if (nb) target = nb.e; }
      if (target){ dist = Math.hypot(target.mesh.position.x - o.x, target.mesh.position.z - o.z)/M2W; end = V(target.mesh.position.x, target.mesh.position.y + .8, target.mesh.position.z);
        const r = applyHit(G.weapon, target, dist, dt, null); splash(G.weapon, target, dist, dt, r, 1, undefined, o);
        heroZero.t -= dt; if (!r.v && heroZero.t <= 0){ heroZero.t = 1.2; floatText(r.why, V(target.mesh.position.x, 2.6, target.mesh.position.z), true); } }
      if (end){ setBeam(heroBeam, o, end, .06, target ? .75 : .3, beamProf(G.weapon, o.distanceTo(end)/M2W)); H().yaw = Math.atan2(-(end.x - o.x), -(end.z - o.z)); }
      else heroBeam.visible = false;
    } else heroBeam.visible = false;
  }
  // 보스: 방패 회전(편광 기사왕) · 체력 3/4 · 1/2 · 1/4마다 졸개 부르기
  for (const e of G.enemies) if (e.boss) bossStep(e, dt);
  // 정리
  lightShadows();
  for (const e of G.enemies) if (FOES[e.type].quantum) quantumStep(e, dt);
  if (G.which && G.enemies.some(e => FOES[e.type].quantum)) G.energy = Math.max(0, G.energy - WHICH_DRAW*dt);
  const rm = rewardMul(G.wave);
  for (const e of G.enemies.slice()){
    if (e.hp <= 0){
      const f = FOES[e.type], rw = Math.round(f.reward*rm*(e.elite ? ELITE_HP : 1)); G.kills++;
      if (DROP_METAL[e.type] && Math.random() < .35){ const mt = DROP_METAL[e.type]; G.metals[mt] = (G.metals[mt] || 0) + 1; floatText(`+${METALS[mt].name} 조각`, V(e.mesh.position.x, 3.0, e.mesh.position.z)); }
      if (S){ const v = Math.round(rw*1.5), cr = new THREE.Mesh(new THREE.OctahedronGeometry(.3), new THREE.MeshStandardMaterial({color:0xffd166, emissive:0xffb020, emissiveIntensity:.8})); cr.position.set(e.mesh.position.x, .5, e.mesh.position.z); wScene.add(cr); S.drops.push({m:cr, v}); }
      else { G.gold += rw; G.waveGold += rw; floatText(`+${rw}G`, V(e.mesh.position.x, 2.2, e.mesh.position.z)); }
      if (f.boss) bossDefeated(e, f);
      if (f.split){ for (const s of [-1, 1]){ spawnFoe({type:f.split}); const k = G.enemies[G.enemies.length - 1]; k.mesh.position.set(e.mesh.position.x + s*.7, 0, e.mesh.position.z - .3); k.x = k.mesh.position.x; k.d = Math.max(.5, zToD(k.mesh.position.z)); } G.total += 2; floatText('갈라졌어요!', V(e.mesh.position.x, 2.8, e.mesh.position.z), true); }
      killFoe(e, G.enemies);
    }
    else if (e.d <= 0){ G.wallHp -= FOES[e.type].wall; killFoe(e, G.enemies); hint(`${josa(FOES[e.type].name, '이', '가')} 성벽에 닿았어요 −${FOES[e.type].wall}`); if (G.wallHp <= 0) return gameOver(); }
    else { e.mesh.userData.bar.scale.x = Math.max(.02, e.hp/e.max); e.mesh.userData.bar.quaternion.copy(e.mesh.quaternion).invert().multiply(camera.quaternion); e.mesh.userData.body.material.emissiveIntensity = e.hitT ? .9 : .15; }
  }
  if (S){
    sortieCollect(dt);
    const alive = S.squad.filter(u => !u.down).length;
    $('timer').textContent = S.auto ? `토벌대 ${alive}/${S.squad.length} · 결정 ${S.gold}G · 남은 적 ${G.enemies.length + G.queue.length}` : `♥ ${Math.max(0, S.hp)} · 결정 ${S.gold}G · 남은 적 ${G.enemies.length + G.queue.length}`;
    if (!S.auto && S.hp <= 0){ endSortie('fall'); return; }
    if (S.auto && alive*2 < S.squad.length){ endSortie('retreat'); return; }
  }
  if (!G.queue.length && !G.enemies.length){ if (G.sortie) endSortie('clear'); waveCleared(); }
}
function hideBeams(){ heroBeam.visible = false; aimMark.visible = false; for (const so of SOCKETS) if (so.tower) so.tower.beam.visible = false; }
function waveCleared(){
  const bonus = Math.round((25 + 10*sq(G.wave)*3)*rewardMul(G.wave)/1.2);
  G.gold += bonus; G.waveGold += bonus;
  G.best.wave = Math.max(G.best.wave, G.wave); bestDirty = true;
  const before = G.energy, crafted = advanceCraft();
  G.energy = Math.min(batteryCap(), G.energy + dayCharge());
  for (const s of G.soldiers) s.down = false;
  G.report = {wave:G.wave, gold:G.waveGold, bonus, crafted, charged:Math.round(G.energy - before), sortie:G.sortieResult};
  G.wave++; G.mode = 'cleared'; G.winOpen = true; G.ride = null; G.aimHeld = false; G.aim = null; hideBeams(); setWallXray(false);
  hint(`밤 ${G.report.wave} 방어 성공 · 날이 밝았어요 · 자동 저장했어요`); renderAll();
}
function gameOver(){
  if (G.sortie) endSortie('lost');
  G.mode = 'over'; G.wallHp = 0; G.ride = null; hideBeams(); setWallXray(false);
  for (const e of G.enemies.slice()) killFoe(e, G.enemies); G.queue = [];
  bestDirty = true; clearSave(); renderAll();
}

/* ═════════ 토벌 (웨이브 중 한 번 · 쫄병 동행 · 자동 출병) ═════════ */
const SOR_BOUNDS = {x0:-30, x1:30, z0:dToZ(3), z1:dToZ(110)};
const CHASE_R = 9, SLOT_DX = 1.2, SLOT_DZ = 1.1;
const slotOff = s => s.slot ? [s.slot[0]*SLOT_DX, (s.slot[1] + 1)*SLOT_DZ] : [0, 1.5];
const gunOf = s => s.weapon || SOLDIER_GUN;
function sortieUnits(){
  const S = G.sortie, out = S.auto ? [] : [{x:S.x, z:S.z, hurt:n => { S.hp -= n; floatText(`−${n}`, V(S.x, 2.2, S.z), true); }}];
  for (const u of S.squad) if (!u.down) out.push({x:u.mesh.position.x, z:u.mesh.position.z, hurt:n => { u.hp -= n; if (u.hp <= 0){ u.down = true; u.mesh.visible = false; u.beam.visible = false; u.s.down = true; floatText('쫄병 기절', V(u.mesh.position.x, 2, u.mesh.position.z), true); } }});
  return out;
}
function startSortie(auto){
  if (G.mode !== 'wave' || G.sortieUsed || G.sortie) return;
  if (!auto && G.ride) return;
  const squad = G.soldiers.filter(s => s.role === 'sortie' && !s.down);
  if (auto && !squad.length) return;
  G.sortieUsed = true; gate.visible = false;
  if (!auto){ G.mode = 'sortie'; G.aim = null; G.aimHeld = false; }
  const hp = heroHpMax();
  G.sortie = {auto:!!auto, hp, max:hp, x:0, z:dToZ(4), drops:[], gold:0, zero:{t:0}, squad:[]};
  for (const s of squad){
    const m = soldierMesh(s), off = slotOff(s); m.position.set(off[0], 0, dToZ(4) + off[1]); wScene.add(m);
    const gun = gunOf(s), b = beamMesh(beamColor(gun)); wScene.add(b);
    G.sortie.squad.push({s, mesh:m, beam:b, off, gun, hp:soldierHpMax(), down:false, retarget:0, target:null});
  }
  for (const u of G.sortie.squad) u.mesh.rotation.y = 0;
  if (!auto){ hero.position.set(0, 0, G.sortie.z); hero.rotation.y = 0; hero.visible = true; sortieBeam.material.color.set(beamColor(G.weapon)); }
  for (const so of SOCKETS) if (so.tower) so.tower.beam.visible = false;
  hint(auto ? `토벌대 자동 출병 · ${squad.length}명 · 탑은 꺼졌어요 · 절반이 쓰러지면 알아서 퇴각` : `성문 개방 · 쫄병 ${squad.length}명 동행 · 탑은 전부 꺼졌어요`); renderAll();
}
function sortieMove(dt){
  const S = G.sortie;
  if (S.auto){
    let tgt = null, td = 1e9; for (const e of G.enemies){ const d = Math.hypot(e.mesh.position.x - S.x, e.mesh.position.z - S.z); if (d < td){ td = d; tgt = e; } }
    const gx = tgt ? clamp(tgt.mesh.position.x, -14, 14) : 0, gz = tgt ? Math.min(dToZ(4), tgt.mesh.position.z + 5) : dToZ(4);
    const dx = gx - S.x, dz = gz - S.z, d = Math.hypot(dx, dz);
    if (d > .1){ const sp = Math.min(d, 3.2*dt); S.x += dx/d*sp; S.z += dz/d*sp; S.heading = Math.atan2(-dx, -dz); }
  } else {
    const [mx, mz] = moveInput(), ml = Math.hypot(mx, mz);
    if (ml > .05){ const sp = 4.2*heroSpeed()*Math.min(1, ml); const Bd = S.bounds || SOR_BOUNDS; S.x = clamp(S.x + mx/ml*sp*dt, Bd.x0, Bd.x1); S.z = clamp(S.z + mz/ml*sp*dt, Bd.z1, Bd.z0); hero.rotation.y = Math.atan2(-mx, -mz); }
    hero.position.set(S.x, 0, S.z);
  }
  // 대형은 대장이 보는 방향을 따라 돌아가고, 쏠 적이 없으면 다들 대장과 같은 쪽을 봐요
  const hd = S.auto ? (S.heading || 0) : hero.rotation.y, ch = Math.cos(hd), sh = Math.sin(hd);
  for (const u of S.squad){
    if (u.down) continue;
    const ox = u.off[0], oz = u.off[1], tx = S.x + ox*ch + oz*sh, tz = S.z - ox*sh + oz*ch, dx = tx - u.mesh.position.x, dz = tz - u.mesh.position.z, d = Math.hypot(dx, dz);
    if (d > .1){ const sp = Math.min(d, 4.4*dt); u.mesh.position.x += dx/d*sp; u.mesh.position.z += dz/d*sp; }
    if (!u.target){ const want = d > .8 ? Math.atan2(-dx, -dz) : hd; let df = want - u.mesh.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); u.mesh.rotation.y += df*Math.min(1, dt*8); }
  }
}
function sortieFire(dt){
  const S = G.sortie;
  if (!S.auto){
    const o = V(S.x, .9, S.z);
    let nb = null;
    if (G.aimHeld && G.aim){
      let bd = 2.5, t = null; for (const e of G.enemies){ const q = Math.hypot(e.mesh.position.x - G.aim.x, e.mesh.position.z - G.aim.z); if (q < bd){ bd = q; t = e; } }
      if (t) nb = {e:t, dist:Math.hypot(t.mesh.position.x - S.x, t.mesh.position.z - S.z)/M2W};
      else { setBeam(sortieBeam, o, V(G.aim.x, .2, G.aim.z), .05, .3); hero.rotation.y = Math.atan2(-(G.aim.x - S.x), -(G.aim.z - S.z)); }
    } else nb = pickNearest(S.x, S.z, G.enemies, 0, 40, G.weapon);
    if (nb){
      const best = nb.e, r = hitD(G.weapon, foeOf(best), nb.dist, best.armor, null);
      if (r.v){ best.hp -= r.v*1.4*dt; best.hitT = .1; bumpBest(r.v*1.4); }
      splash(G.weapon, best, nb.dist, dt*1.4, r, 1, undefined, o);
      S.zero.t -= dt; if (!r.v && S.zero.t <= 0){ S.zero.t = 1.2; floatText(r.why, V(best.mesh.position.x, 2.4, best.mesh.position.z), true); }
      setBeam(sortieBeam, o, V(best.mesh.position.x, best.mesh.position.y + .6, best.mesh.position.z), beamW(r.w), r.v ? .8 : .25, beamProf(G.weapon, nb.dist));
    } else if (!(G.aimHeld && G.aim)) sortieBeam.visible = false;
  }
  // 쫄병: 조준이 서툴러서 빗나가요 · 각자 들고 있는 무기로 쏴요
  const acc = soldierAcc(), sc = soldierScale();
  for (const u of S.squad){
    if (u.down){ u.beam.visible = false; continue; }
    u.retarget -= dt;
    if (u.retarget <= 0 || !u.target || !G.enemies.includes(u.target)){ u.retarget = .8; const p = pickNearest(u.mesh.position.x, u.mesh.position.z, G.enemies, 0, 30, u.gun); u.target = p ? p.e : null; }
    if (!u.target){ u.beam.visible = false; continue; }
    const e = u.target, dist = Math.hypot(e.mesh.position.x - u.mesh.position.x, e.mesh.position.z - u.mesh.position.z)/M2W;
    const jit = (1 - acc)*1.8, jx = (Math.random() - .5)*jit, jz = (Math.random() - .5)*jit;
    const r = hitD(u.gun, foeOf(e), dist, e.armor, null, sc);
    if (r.v){ e.hp -= r.v*(.5 + .5*acc)*dt; e.hitT = .1; }
    setBeam(u.beam, V(u.mesh.position.x, .8, u.mesh.position.z), V(e.mesh.position.x + jx, .7, e.mesh.position.z + jz), .04, .55);
    u.mesh.rotation.y = Math.atan2(-(e.mesh.position.x - u.mesh.position.x), -(e.mesh.position.z - u.mesh.position.z));
  }
}
function sortieCollect(dt){
  const S = G.sortie, pts = S.auto ? S.squad.filter(u => !u.down).map(u => u.mesh.position) : [V(S.x, 0, S.z)];
  for (const dr of S.drops.slice()){
    dr.m.rotation.y += dt*3;
    let best = null, bd = 1e9; for (const p of pts){ const d = Math.hypot(p.x - dr.m.position.x, p.z - dr.m.position.z); if (d < bd){ bd = d; best = p; } }
    if (!best) continue;
    const dx = best.x - dr.m.position.x, dz = best.z - dr.m.position.z, d = bd;
    if (d < 3.5 && d > .01){ dr.m.position.x += dx/d*8*dt; dr.m.position.z += dz/d*8*dt; }
    if (d < .9){ S.gold += dr.v; wScene.remove(dr.m); dispose(dr.m); S.drops.splice(S.drops.indexOf(dr), 1); }
  }
}
function endSortie(how){
  const S = G.sortie; if (!S) return;
  const floor = S.drops.reduce((s, d) => s + d.v, 0);
  const got = how === 'fall' ? Math.floor(S.gold/2) : how === 'lost' ? 0 : how === 'clear' ? S.gold + floor : S.gold;
  G.gold += got; G.waveGold += got; G.sortieResult = {how, got, down:S.squad.filter(u => u.down).length, auto:S.auto};
  if (got > G.best.sortie){ G.best.sortie = got; bestDirty = true; }
  for (const d of S.drops){ wScene.remove(d.m); dispose(d.m); }
  for (const u of S.squad){ wScene.remove(u.mesh); dispose(u.mesh); wScene.remove(u.beam); dispose(u.beam); }
  sortieBeam.visible = false; gate.visible = true;
  G.sortie = null; if (G.mode === 'sortie') G.mode = 'wave';
  if (how === 'retreat') hint(S.auto ? `토벌대 퇴각 · 결정 ${got}G · 탑 다시 가동` : `퇴각! 결정 ${got}G 그대로 챙겼어요 · 탑 다시 가동`);
  else if (how === 'fall') hint(`쓰러져서 성으로 실려 왔어요 · 결정 절반 ${got}G`);
  else if (how === 'clear') hint(`밤이 끝났어요 · 바닥 결정까지 ${got}G`);
  renderAll();
}

/* ═════════ 증축 연출 ═════════ */
const BUILD_LINES = ['4층으론 부족한데, 3층 없어?', '— 제작자가 떠올렸을 땐 이미 완공됐답니다'];
function buildFloor(f){
  const c = FLOOR_COST[f]; if (G.gold < c || built(f)) return;
  G.gold -= c; G.floors[f] = true;
  const g = floorGroups[f]; g.visible = true; g.scale.y = .01;
  const dust = [];
  for (let i = 0; i < 40; i++){ const m = new THREE.Mesh(new THREE.SphereGeometry(.25 + Math.random()*.35, 8, 6), new THREE.MeshBasicMaterial({color:0xc9b89a, transparent:true, opacity:.6})); m.position.set(-18 + Math.random()*36, FLOORS[f].y*Math.random(), 1 + Math.random()*1.5); m.userData.v = .5 + Math.random(); fxGroup.add(m); dust.push(m); }
  G.anim = {type:'build', f, t:0, dust, prevMode:G.mode};
  G.mode = 'build'; G.winOpen = false; renderAll();
}
function updateBuild(dt){
  const A = G.anim; A.t += dt;
  const g = floorGroups[A.f], k = clamp(A.t/1.6, 0, 1), e = 1 - Math.pow(1 - k, 3);
  g.scale.y = Math.max(.01, e);
  for (const m of A.dust){ m.position.y += m.userData.v*dt; m.material.opacity = Math.max(0, .6 - A.t*.25); }
  if (A.t > 1.7 && !A.banner){ A.banner = true; const b = $('banner'); b.innerHTML = `<b>${FLOORS[A.f].name} 증축 완료!</b><span>${A.f === 3 ? BUILD_LINES.join('<br>') : `${FLOORS[A.f].name}에 탑 자리 4개가 생겼어요`}</span>`; b.hidden = false; }
  if (A.t > 4.2){
    for (const m of A.dust){ fxGroup.remove(m); dispose(m); }
    $('banner').hidden = true; G.anim = null; G.mode = 'place'; G.winOpen = true;
    hint(`${FLOORS[A.f].name}는 성벽 양 끝 계단으로 올라가요`); renderAll();
  }
}
