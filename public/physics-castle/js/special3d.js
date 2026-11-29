'use strict';
/* ═════════ 7.0 특수 무기 모형 · 전투 효과 (special3d.js, siege3d.js 다음에 불러옴) ═════════
   모형은 실제 크기(1 = 1 m)로 만들고 앞쪽 = −z, 위 = +y.
   · 대형 무기 공방(gSpecial): 실제 크기 그대로
   · 성벽(towerMesh): SP_WALL 배로 줄여서 옥상 자리에 올린다
   · 전투(specialTick):
       형광등 통나무 = 관 40개가 켜지고, 바닥에 역제곱 원(5 m · 10 m · 20 m 세기 비), 맞는 적마다 빛줄기
       회전 등대     = 램프 하나 + 프레넬 렌즈 4면이 돌고, 빔 4개(실제 빔 반지름)가 들판을 쓴다
       빛의 레일건   = 콘덴서가 차오르고 → 레일 사이 방전 → 탄이 실제 속도로 날아가며 지나는 적을 꿰뚫는다 */
const SP_WALL = {log:1.25, house:.45, rail:.75}, SP_ROLL = 2.4;
const spGlow = (c, op = .5) => new THREE.MeshBasicMaterial({color:c, transparent:true, opacity:op, blending:THREE.AdditiveBlending, depthWrite:false, fog:false});
const spM = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };

/* ── 형광등 통나무: 관 40개(지름 2.6 cm · 길이 1.2 m)를 동심원 4겹으로 묶음. 축은 x ── */
function spLog(){
  const X = SPECIALS.log, g = new THREE.Group(), L = 1.2, tr = .013, pitch = .029, ay = .62;
  const tubeMat = std(0xf4fbff, {emissive:0xd6efff, emissiveIntensity:.35, roughness:.3});
  const capMat = std(0xc9d1db, {metalness:.8, roughness:.3}), band = std(0x39404c, {metalness:.7, roughness:.35}), plate = std(0x23272f, {roughness:.5});
  const tg = new THREE.CylinderGeometry(tr, tr, L, 10), cg = new THREE.CylinderGeometry(tr*1.08, tr*1.08, .03, 10);
  const log = new THREE.Group(); log.position.y = ay; g.add(log);
  X.rings.forEach((n, k) => { for (let i = 0; i < n; i++){ const a = i/n*Math.PI*2 + k*.37, r = k*pitch, y = Math.sin(a)*r, z = Math.cos(a)*r;
    const t = spM(tg, tubeMat, 0, y, z); t.rotation.z = Math.PI/2; log.add(t);
    for (const s of [-1, 1]){ const c = spM(cg, capMat, s*(L/2 + .012), y, z); c.rotation.z = Math.PI/2; log.add(c); } } });
  const R = (X.rings.length - 1)*pitch + tr + .006;
  for (const s of [-1, 1]){ const p = spM(new THREE.CylinderGeometry(R + .01, R + .01, .014, 32), plate, s*(L/2 + .034), 0, 0); p.rotation.z = Math.PI/2; log.add(p); }
  for (const x of [-.42, 0, .42]){ const b = spM(new THREE.TorusGeometry(R + .004, .009, 8, 40), band, x, 0, 0); b.rotation.y = Math.PI/2; log.add(b); }
  const sleeve = spM(new THREE.CylinderGeometry(R + .07, R + .07, L + .1, 28, 1, true), spGlow(0xcfe9ff, .1)); sleeve.rotation.z = Math.PI/2; log.add(sleeve);
  // 받침: 나무 A자 다리 둘 · 바닥판 · 안정기 상자 · 전선
  const wood = std(0x6b4a2c, {roughness:.85, flatShading:true});
  for (const x of [-.42, .42]) for (const s of [-1, 1]){ const leg = spM(new THREE.BoxGeometry(.05, ay + .05, .05), wood, x, (ay - .05)/2, s*.12); leg.rotation.x = -s*.32; g.add(leg); }
  for (const x of [-.42, .42]){ const cr = spM(new THREE.BoxGeometry(.06, .05, R*2 + .06), wood, x, ay - R - .02, 0); g.add(cr); }
  g.add(spM(new THREE.BoxGeometry(1.35, .05, .5), std(0x3a2f26, {roughness:.9}), 0, .025, 0));
  const ballast = spM(new THREE.BoxGeometry(.32, .16, .2), std(0x2f3644, {metalness:.5}), .2, .13, .14); g.add(ballast);
  g.add(spM(new THREE.BoxGeometry(.05, .03, .02), spGlow(0x7dffb0, .9), .2, .22, .245));
  const cable = spM(new THREE.CylinderGeometry(.012, .012, .5, 6), std(0x15181e), -L/2 - .03, ay*.55, .05); cable.rotation.z = .5; g.add(cable);
  const center = new THREE.Object3D(); center.position.y = ay; g.add(center);
  g.userData = {head:new THREE.Group(), tubeMat, sleeve, center, log, R};
  g.add(g.userData.head);
  return g;
}

/* ── 회전 등대: 램프 하나 + 1등급 프레넬 렌즈 4면(한 면 1.84 m · 초점 92 cm). full이면 짧은 탑 몸통까지 ── */
function spHouse(full = true){
  const X = SPECIALS.house, g = new THREE.Group(), white = smooth(0xf3efe6), red = smooth(0xb8322a), dark = smooth(0x262b35, {metalness:.55, roughness:.4}), brass = smooth(0xb08a3c, {metalness:.8, roughness:.3});
  const half = X.f/100, RL = half*Math.SQRT2 + .14;   // 렌즈 상자 반쪽 0.92 m → 등롱(유리방) 반지름
  let y = 0;
  if (full){
    g.add(spM(new THREE.CylinderGeometry(RL + .05, RL + .3, 1.6, 12), white, 0, .8, 0));
    g.add(spM(new THREE.CylinderGeometry(RL + .12, RL + .2, .36, 12), red, 0, 1.0, 0));
    g.add(spM(new THREE.BoxGeometry(.4, .7, .06), dark, 0, .35, RL + .27));
    y = 1.6;
    g.add(spM(new THREE.CylinderGeometry(RL + .4, RL + .4, .1, 24), dark, 0, y + .05, 0));
    const rail = spM(new THREE.TorusGeometry(RL + .34, .022, 6, 48), dark, 0, y + .62, 0); rail.rotation.x = Math.PI/2; g.add(rail);
    for (let i = 0; i < 20; i++){ const a = i/20*Math.PI*2; g.add(spM(new THREE.BoxGeometry(.03, .52, .03), dark, Math.cos(a)*(RL + .34), y + .36, Math.sin(a)*(RL + .34))); }
    y += .1;
  }
  g.add(spM(new THREE.CylinderGeometry(RL, RL, .45, 16), red, 0, y + .225, 0)); y += .45;
  const H = 2.3, glass = new THREE.MeshStandardMaterial({color:0xd8ecff, transparent:true, opacity:.16, roughness:.05, metalness:.1, side:THREE.DoubleSide, depthWrite:false});
  g.add(spM(new THREE.CylinderGeometry(RL, RL, H, 16, 1, true), glass, 0, y + H/2, 0));
  for (let i = 0; i < 8; i++){ const a = i/8*Math.PI*2 + Math.PI/8; g.add(spM(new THREE.BoxGeometry(.045, H, .045), dark, Math.cos(a)*RL, y + H/2, Math.sin(a)*RL)); }
  for (const hy of [0, H*.5, H]){ const r = spM(new THREE.TorusGeometry(RL, .03, 6, 32), dark, 0, y + hy, 0); r.rotation.x = Math.PI/2; g.add(r); }
  g.add(spM(new THREE.ConeGeometry(RL + .15, .95, 16), red, 0, y + H + .47, 0));
  g.add(spM(new THREE.SphereGeometry(.17, 14, 10), dark, 0, y + H + 1.0, 0));
  g.add(spM(new THREE.CylinderGeometry(.015, .015, .5, 6), dark, 0, y + H + 1.3, 0));
  // 도는 부분: 받침대 + 렌즈 4면 + 램프
  const head = new THREE.Group(); head.position.y = y + H/2; g.add(head);
  g.add(spM(new THREE.CylinderGeometry(.12, .2, H/2 - .2, 10), brass, 0, y + (H/2 - .2)/2, 0));
  const lampMat = std(0xfff2cc, {emissive:0xffd58a, emissiveIntensity:.5});
  head.add(spM(new THREE.SphereGeometry(X.ls/100, 16, 12), lampMat));
  const halo = spM(new THREE.SphereGeometry(.32, 16, 12), spGlow(0xffd58a, .12)); head.add(halo);
  const lensMat = std(0xbfe6ff, {transparent:true, opacity:.5, roughness:.05, metalness:.1, emissive:0x2a6f96, emissiveIntensity:.25, depthWrite:false});
  const faces = [];
  for (let k = 0; k < X.panels; k++){
    const p = new THREE.Group(); p.rotation.y = k*Math.PI/2; head.add(p);
    const z = -half;
    for (const [w, h, x, yy] of [[half*2, .05, 0, half], [half*2, .05, 0, -half], [.05, half*2, half, 0], [.05, half*2, -half, 0]]) p.add(spM(new THREE.BoxGeometry(w, h, .05), brass, x, yy, z));
    const eye = spM(new THREE.SphereGeometry(.3, 20, 14), lensMat, 0, 0, z); eye.scale.z = .28; p.add(eye);
    for (let i = 1; i <= 5; i++){ const rr = .3 + i*.115; p.add(spM(new THREE.TorusGeometry(rr, .03 + .004*i, 6, 40), lensMat, 0, 0, z)); }
    const a = new THREE.Object3D(); a.position.z = z; p.add(a); faces.push(a);
  }
  g.userData = {head, lampMat, halo, faces, top:y + H + 1.55};
  return g;
}

/* ── 빛의 레일건: 구리 레일 두 줄(간격 0.2 m · 길이 4 m) · 절연판 · 자기장 코일 · 콘덴서 6개 ── */
function spRail(full = true){
  const X = SPECIALS.rail, g = new THREE.Group(), L = X.len, gap = X.gap, z0 = .6 - L, zc = .6 - L/2;
  const copper = std(0xc87533, {metalness:.85, roughness:.3}), g10 = std(0x33503c, {roughness:.6}), steel = std(0x5a626f, {metalness:.7, roughness:.35}), dark = std(0x222831, {metalness:.5, roughness:.45});
  if (full){
    g.add(spM(new THREE.CylinderGeometry(.75, .9, .5, 18), dark, 0, .25, 0));
    const ring = spM(new THREE.TorusGeometry(.72, .05, 8, 32), smooth(0xb08a3c, {metalness:.7, roughness:.3}), 0, .52, 0); ring.rotation.x = Math.PI/2; g.add(ring);
    for (const s of [-1, 1]) g.add(spM(new THREE.BoxGeometry(.1, .7, .7), steel, s*.5, .85, .4));
  }
  const head = new THREE.Group(); head.position.y = full ? 1.05 : 0; g.add(head);
  const body = new THREE.Group(); head.add(body);   // 쏠 때 뒤로 밀리는 부분
  for (const s of [-1, 1]){
    body.add(spM(new THREE.BoxGeometry(.05, .12, L), copper, s*(gap/2 + .025), 0, zc));
    body.add(spM(new THREE.BoxGeometry(gap + .26, .07, L), g10, 0, s*.095, zc));
  }
  for (let i = 0; i < 8; i++){ const z = .45 - i*(L - .2)/7;
    for (const s of [-1, 1]) body.add(spM(new THREE.BoxGeometry(gap + .34, .03, .07), steel, 0, s*.145, z));
    for (const s of [-1, 1]) body.add(spM(new THREE.CylinderGeometry(.018, .018, .05, 8), steel, s*(gap/2 + .14), .17, z)); }
  const coilMat = std(0xa8642b, {metalness:.6, roughness:.4, emissive:0x3a8cff, emissiveIntensity:0}), coils = [];
  for (let i = 0; i < 4; i++){ const c = spM(new THREE.TorusGeometry(.3, .05, 6, 4), coilMat, 0, 0, .1 - (i + .5)*(L - .4)/4); c.rotation.z = Math.PI/4; body.add(c); coils.push(c); }
  body.add(spM(new THREE.BoxGeometry(.62, .5, .55), steel, 0, 0, .88));
  for (const [w, h, x, y] of [[gap + .4, .08, 0, .17], [gap + .4, .08, 0, -.17], [.1, .42, gap/2 + .16, 0], [.1, .42, -gap/2 - .16, 0]]) body.add(spM(new THREE.BoxGeometry(w, h, .12), dark, x, y, z0 - .02));
  // 콘덴서 6개 (충전되면 고리가 빛난다)
  const caps = [], capRing = std(0x9fe8ff, {emissive:0x38c8ff, emissiveIntensity:0});
  for (let i = 0; i < 6; i++){ const x = (i%3 - 1)*.22, z = 1.3 + Math.floor(i/3)*.22;
    body.add(spM(new THREE.CylinderGeometry(.09, .09, .46, 14), std(0x2c4a7a, {metalness:.45, roughness:.4}), x, .05, z));
    const r = spM(new THREE.TorusGeometry(.092, .016, 6, 20), capRing, x, .29, z); r.rotation.x = Math.PI/2; body.add(r); caps.push(r); }
  body.add(spM(new THREE.BoxGeometry(.72, .05, .52), dark, 0, -.2, 1.41));
  for (const s of [-1, 1]) body.add(spM(new THREE.BoxGeometry(.04, .04, .45), copper, s*(gap/2 + .025), .2, 1.13));
  const bar = spM(new THREE.BoxGeometry(.03, .36, .02), spGlow(0x38c8ff, .95), .315, 0, .88); bar.geometry.translate(0, .18, 0); bar.position.y = -.18; body.add(bar);
  // 레일 끝 방전 (충전이 거의 차면 번쩍)
  const arcG = new THREE.BufferGeometry(); arcG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(16*3), 3));
  const arcs = new THREE.LineSegments(arcG, new THREE.LineBasicMaterial({color:0x9fd8ff, transparent:true, opacity:.9, blending:THREE.AdditiveBlending, depthWrite:false})); arcs.visible = false; body.add(arcs);
  const muzzle = new THREE.Object3D(); muzzle.position.z = z0; body.add(muzzle);
  g.userData = {head, body, caps, capRing, coils, coilMat, bar, arcs, muzzle, z0, gap};
  return g;
}
const SP_BUILD = {log:() => spLog(), house:full => spHouse(full), rail:full => spRail(full)};

/* ── 대형 무기 공방: 실제 크기로 작업대에 (등대는 바닥에 세움) ── */
window.gSpecial = function(k){
  const m = SP_BUILD[k](false), g = new THREE.Group();
  if (k === 'house'){ g.add(m); m.userData.lampMat.emissiveIntensity = 1.6; m.userData.halo.material.opacity = .3; m.userData.head.rotation.y = .5;
    const top = m.userData.top; return {g, L:5, r:top/2, stand:true, top}; }
  if (k === 'rail') m.rotation.y = -Math.PI/2;   // 앞(−z) → +x
  if (k === 'log'){ m.userData.tubeMat.emissiveIntensity = 1.3; m.userData.sleeve.material.opacity = .2; const pl = new THREE.PointLight(0xdff1ff, 1.4, 7); pl.position.y = .62; m.add(pl); }
  if (k === 'rail') m.userData.capRing.emissiveIntensity = 1.2;
  g.add(m); m.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(m), sz = bb.getSize(new THREE.Vector3());
  m.position.set(-bb.min.x, -(bb.min.y + bb.max.y)/2, -(bb.min.z + bb.max.z)/2);
  return {g, L:sz.x, r:Math.max(sz.y, sz.z)/2};
};

/* ── 성벽 위 모형 ── */
const _towerMesh7 = window.towerMesh;
window.towerMesh = function(d){
  if (!d.special || !SP_BUILD[d.special]) return _towerMesh7(d);
  const k = d.special, m = SP_BUILD[k](true), g = new THREE.Group();
  m.scale.setScalar(SP_WALL[k]); g.add(m); shade(g);
  g.userData = {head:m.userData.head, sp:m.userData, k};
  return g;
};
const _removeTower7 = window.removeTower;
window.removeTower = function(so){
  const T = so && so.tower; if (T && T.glow && T.glow.parent === wScene){ wScene.remove(T.glow); dispose(T.glow); T.glow = null; }
  return _removeTower7(so);
};

/* ── 전투 효과 ── */
const spWorld = (o3, v = new THREE.Vector3()) => o3.getWorldPosition(v);
function spLogDisc(){
  const X = SPECIALS.log;
  return canvasTex(512, 512, (x, w, h) => {
    const c = w/2, R = w/2, r5 = R*5/X.range;
    for (let i = 0; i < 64; i++){ const r = R*(i + .5)/64, a = Math.min(1, (r5/Math.max(r, r5*.5))**2);
      x.beginPath(); x.arc(c, c, r, 0, Math.PI*2); x.lineWidth = R/64 + 1; x.strokeStyle = `rgba(200,235,255,${(.62*a).toFixed(3)})`; x.stroke(); }
    x.font = 'bold 22px system-ui, sans-serif'; x.textAlign = 'center';
    for (const [m, t] of [[5, '5 m · 1'], [10, '10 m · ¼'], [20, '20 m · 1/16']]){ const r = R*m/X.range;
      x.beginPath(); x.arc(c, c, r, 0, Math.PI*2); x.lineWidth = 2.5; x.strokeStyle = 'rgba(255,255,255,.75)'; x.stroke();
      x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(c - 62, c - r - 30, 124, 26); x.fillStyle = '#eaf6ff'; x.fillText(t, c, c - r - 10); }
    x.beginPath(); x.arc(c, c, R - 3, 0, Math.PI*2); x.lineWidth = 3; x.setLineDash([10, 8]); x.strokeStyle = 'rgba(255,255,255,.6)'; x.stroke();
  });
}
function spFx(T, so){
  if (T.glow) return T.glow;
  const k = T.design.special, X = SPECIALS[k], fx = new THREE.Group(), U = T.mesh.userData.sp; fx.userData = {};
  if (k === 'log'){
    const disc = spM(new THREE.CircleGeometry(X.range*M2W, 72), new THREE.MeshBasicMaterial({map:spLogDisc(), transparent:true, depthWrite:false, opacity:.9}));
    disc.rotation.x = -Math.PI/2; disc.position.set(so.x, .08, so.z - .2); disc.renderOrder = 2; disc.visible = false; fx.add(disc);
    // 굴러가는 통나무: 바깥(위치 · 방향) → 안(굴림 회전, 축 x) → 관 묶음. 들판에서 보이게 실제보다 SP_ROLL배
    const pg = spLog(), tubes = pg.userData.log; pg.remove(tubes); tubes.position.set(0, 0, 0);
    const roller = new THREE.Group(), spin = new THREE.Group(); spin.add(tubes); roller.add(spin); roller.scale.setScalar(SP_ROLL); roller.visible = false; fx.add(roller);
    pg.userData.tubeMat.emissiveIntensity = 1.6; dispose(pg);
    Object.assign(fx.userData, {roller, spin, rollMat:pg.userData.tubeMat, rollSleeve:pg.userData.sleeve, rollR:pg.userData.R});
    const N = 48, pos = new Float32Array(N*6), col = new Float32Array(N*6), lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); lg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({vertexColors:true, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, fog:false})); lines.frustumCulled = false; fx.add(lines);
    const pl = new THREE.PointLight(0xdff1ff, 1.3, 9); spWorld(U.center, pl.position); fx.add(pl);
    Object.assign(fx.userData, {disc, lines, pl, N});
  } else if (k === 'house'){
    const beams = [], segs = 8, d = T.design, Lb = X.range*M2W, sc = SP_WALL.house;
    for (let i = 0; i < X.panels; i++){
      const geo = new THREE.CylinderGeometry(1, 1, 1, 20, segs, true); geo.translate(0, .5, 0); geo.rotateX(-Math.PI/2);   // 축 −z, 길이 1
      const P = geo.attributes.position, cols = new Float32Array(P.count*3);
      for (let j = 0; j < P.count; j++){ const t = -P.getZ(j), dist = Math.max(.5, t*X.range), w = Math.max(X.f/100*sc*.9, traceD(d, dist).w/100*M2W);
        P.setX(j, P.getX(j)*w); P.setY(j, P.getY(j)*w); P.setZ(j, P.getZ(j)*Lb); const a = (1 - t)**1.6; cols[j*3] = a; cols[j*3 + 1] = a*.93; cols[j*3 + 2] = a*.75; }
      geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({color:0xfff0c8, vertexColors:true, transparent:true, opacity:.5, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide, fog:false}));
      fx.add(m); beams.push(m);
    }
    const pl = new THREE.PointLight(0xffe2a8, 1.2, 8); fx.add(pl);
    Object.assign(fx.userData, {beams, pl});
  } else {
    const slug = spM(new THREE.SphereGeometry(.28, 12, 10), spGlow(0xfff2d0, 1)); slug.visible = false;
    const trail = spM(new THREE.CylinderGeometry(.2, .06, 1, 10, 1, true), spGlow(0xffb060, .8)); trail.visible = false;
    const flash = spM(new THREE.SphereGeometry(1, 16, 12), spGlow(0x9fd0ff, .7)); flash.visible = false;
    const pl = new THREE.PointLight(0x9fd8ff, 0, 12);
    fx.add(slug, trail, flash, pl);
    Object.assign(fx.userData, {slug, trail, flash, pl, sparks:[]});
  }
  wScene.add(fx); T.glow = fx; return fx;
}
function spSpark(fx, p, col = 0xffd27a){
  const s = spM(new THREE.SphereGeometry(.22, 10, 8), spGlow(col, .9), p.x, p.y, p.z), r = spM(new THREE.RingGeometry(.3, .42, 24), spGlow(0xffffff, .8), p.x, p.y, p.z);
  r.lookAt(camera.position); fx.add(s, r); fx.userData.sparks.push({s, r, t:0});
}
window.specialTick = function(T, so, o, op, dt, noPower){
  const d = T.design, k = d.special, X = SPECIALS[k], U = T.mesh.userData.sp, head = T.mesh.userData.head, acc = op === 'soldier' ? .5 + .5*soldierAcc() : 1, time = performance.now()/1000;
  if (!U) return;   // (옛 모형: 다시 놓으면 새 모형)
  const fx = spFx(T, so), F = fx.userData; fx.visible = true; T.beam.visible = false;
  const hitRaw = (e, v) => { if (FOES[e.type].quantum && !(e.qShow > 0)) return false; e.hp -= v; e.hitT = .1; return true; };
  if (k === 'log'){   // 형광등 통나무: 켜서 굴려 보낸다 → 굴러가는 자리에서 사방으로(역제곱)
    const Rl = T.roll, pulse = .5 + .5*Math.sin(time*7);
    if (!Rl){
      F.disc.visible = F.lines.visible = F.roller.visible = false; F.pl.intensity = 0;
      T.reload = Math.max(0, (T.reload || 0) - dt); const back = 1 - Math.min(1, T.reload);   // 마지막 1초에 새 통나무가 자라 나옴
      U.log.visible = back > .02; U.log.scale.setScalar(Math.max(.02, back)); U.tubeMat.emissiveIntensity = .35 + .25*pulse; U.sleeve.material.opacity = .05;
      if (T.reload > 0) return;
      const nb = pickTower(T, o, op); if (!nb) return;
      const need = drawOf(d)*X.roll/X.speed; if (G.energy < need) return noPower();
      G.energy -= need;
      const c = spWorld(U.center), hx = nb.e.mesh.position.x - c.x, hz = nb.e.mesh.position.z - c.z, hl = Math.hypot(hx, hz) || 1;
      T.roll = {t:0, a:c, land:V(c.x + hx/hl*.8, F.rollR*SP_ROLL, Math.min(c.z - 1.2, dToZ(.5))), dir:V(hx/hl, 0, hz/hl), run:0};
      U.log.visible = false; F.roller.visible = true; F.roller.rotation.y = Math.atan2(-hx, -hz);
      floatText('통나무 굴러가요!', V(c.x, c.y + 1.2, c.z - 1));
      return;
    }
    // 1) 성벽에서 떨어짐(0.55초, 포물선) → 2) 들판을 v로 구름: 돈 각 = 간 거리 ÷ 반지름 (v = ωr)
    Rl.t += dt; const DROP = .55, p = new THREE.Vector3();
    if (Rl.t < DROP){ const f = Rl.t/DROP; p.copy(Rl.a).lerp(Rl.land, f); p.y = Rl.a.y + (Rl.land.y - Rl.a.y)*f*f + 1.2*Math.sin(Math.PI*f)*(1 - f); }
    else { Rl.run = (Rl.t - DROP)*X.speed; p.copy(Rl.land).addScaledVector(Rl.dir, Rl.run*M2W); }
    F.roller.position.copy(p); F.spin.rotation.x = -Rl.t*X.speed/(F.rollR*SP_ROLL/M2W);
    const lit = 1.5 + .3*pulse; F.rollMat.emissiveIntensity = lit; F.rollSleeve.material.opacity = .2 + .06*pulse;
    F.pl.position.set(p.x, p.y + .6, p.z); F.pl.intensity = 1.6 + .4*pulse;
    F.disc.visible = true; F.disc.position.set(p.x, .08, p.z); F.disc.material.opacity = .85 + .1*pulse;
    const P = F.lines.geometry.attributes.position, C = F.lines.geometry.attributes.color; let n = 0, vmax = 1e-6; const hits = [];
    for (const e of G.enemies){ const dist = Math.hypot(e.mesh.position.x - p.x, e.mesh.position.z - p.z)/M2W; if (dist > X.range) continue;
      const r = hitIso(d, foeOf(e), dist); if (r.v && hitRaw(e, r.v*dt*acc)){ bumpBest(r.v); hits.push([e, r.v]); vmax = Math.max(vmax, r.v); } }
    for (const [e, v] of hits){ if (n >= F.N) break; const b = .25 + .75*v/vmax, fl = .75 + .25*Math.sin(time*23 + e.x*3);
      P.setXYZ(2*n, p.x, p.y, p.z); P.setXYZ(2*n + 1, e.mesh.position.x, e.mesh.position.y + .8, e.mesh.position.z);
      C.setXYZ(2*n, b*fl, b*fl, b*fl); C.setXYZ(2*n + 1, .55*b*fl, .8*b*fl, b*fl); n++; }
    P.needsUpdate = C.needsUpdate = true; F.lines.geometry.setDrawRange(0, 2*n); F.lines.visible = n > 0;
    if (Rl.run >= X.roll){ T.roll = null; T.reload = X.reload; F.roller.visible = F.disc.visible = F.lines.visible = false; F.pl.intensity = 0; }
    return;
  }
  if (k === 'house'){
    const draw = drawOf(d);
    if (G.energy < draw*dt){ U.lampMat.emissiveIntensity = .3; U.halo.material.opacity = .04; for (const b of F.beams) b.visible = false; F.pl.intensity = 0; return noPower(); }
    G.energy -= draw*dt; T.ph = ((T.ph || 0) + dt*2*Math.PI/X.period) % (Math.PI*2); head.rotation.y = T.ph;
    U.lampMat.emissiveIntensity = 2.2; U.halo.material.opacity = .32; spWorld(head, F.pl.position); F.pl.intensity = 1.3;
    const lc = spWorld(head), pitch = Math.atan2(lc.y - .3, 30*M2W);   // 빔 축이 30 m쯤에서 땅에 닿게 살짝 숙임
    U.faces.forEach((a, i) => { const yaw = T.ph + i*Math.PI/2, dx = -Math.sin(yaw), dz = -Math.cos(yaw), b = F.beams[i], front = clamp(-dz*2.5, 0, 1);
      spWorld(a, b.position); b.rotation.set(-pitch, yaw, 0, 'YXZ'); b.visible = front > .02; b.material.opacity = .55*front;
      if (front <= 0) return;
      for (const e of G.enemies){ const px = e.mesh.position.x - lc.x, pz = e.mesh.position.z - lc.z, t = px*dx + pz*dz; if (t <= 0 || t > X.range*M2W) continue;
        const dist = t/M2W, lat = Math.abs(px*dz - pz*dx), w = traceD(d, dist).w;
        if (lat < (w + (foeOf(e).rb || BODY_REF))/100*M2W) applyHit(d, e, dist, dt, null, acc); } });
    return;
  }
  // 빛의 레일건
  const take = Math.max(0, Math.min(X.rate*dt, G.energy, X.shot - (T.charge || 0))); G.energy -= take; T.charge = (T.charge || 0) + take;
  const frac = T.charge/X.shot;
  U.capRing.emissiveIntensity = .15 + 1.6*frac; U.bar.scale.y = Math.max(.02, frac);
  U.coilMat.emissiveIntensity = Math.max(0, U.coilMat.emissiveIntensity - dt*5);
  U.body.position.z = Math.max(0, U.body.position.z - dt*1.4);   // 반동에서 돌아옴
  if (frac > .85){ const A = U.arcs.geometry.attributes.position, gp = U.gap/2;
    for (let i = 0; i < 8; i++){ const z = U.z0 + .02 + Math.random()*.25, y0 = (Math.random() - .5)*.08, y1 = (Math.random() - .5)*.08; A.setXYZ(2*i, -gp, y0, z); A.setXYZ(2*i + 1, gp, y1, z + (Math.random() - .5)*.1); }
    A.needsUpdate = true; U.arcs.visible = Math.random() < .7; } else U.arcs.visible = false;
  // 날아가는 탑: 실제 속도로, 지나는 적마다 맞음
  const S = T.shot;
  if (S){ S.t += dt; const run = S.v*S.t;
    while (S.pend.length && S.pend[0].t <= run){ const q = S.pend.shift(); if (G.enemies.includes(q.e) && hitRaw(q.e, q.dmg)){ spSpark(fx, q.e.mesh.position.clone().setY(q.e.mesh.position.y + .9)); } }
    const at = Math.min(run, S.len), p = S.a.clone().addScaledVector(S.dir, at);
    F.slug.visible = run < S.len; F.slug.position.copy(p);
    const from = S.a.clone().addScaledVector(S.dir, Math.max(0, at - Math.min(at, 9 + 6*S.t))), len = from.distanceTo(p);
    F.trail.visible = len > .05 && S.t < .7; if (F.trail.visible){ F.trail.position.copy(from).add(p).multiplyScalar(.5); F.trail.quaternion.setFromUnitVectors(UPV, S.dir); F.trail.scale.set(1, len, 1); F.trail.material.opacity = .85*Math.max(0, 1 - S.t/.7); }
    F.flash.scale.setScalar(.3 + .9*Math.min(1, S.t/.1)); F.flash.material.opacity = .9*Math.max(0, 1 - S.t/.35); F.flash.visible = S.t < .35;
    F.pl.intensity = 7*Math.max(0, 1 - S.t/.25);
    if (S.t > .8 && !S.pend.length) T.shot = null;
  }
  for (const sp of F.sparks){ sp.t += dt; sp.s.scale.setScalar(1 + sp.t*5); sp.r.scale.setScalar(1 + sp.t*9); sp.s.material.opacity = sp.r.material.opacity = Math.max(0, .9 - sp.t*3.6); }
  for (const sp of F.sparks.filter(q => q.t > .25)){ fx.remove(sp.s, sp.r); dispose(sp.s); dispose(sp.r); }
  F.sparks = F.sparks.filter(q => q.t <= .25);
  const nb = pickTower(T, o, op);
  if (nb){ const want = Math.atan2(-(nb.e.mesh.position.x - o.x), -(nb.e.mesh.position.z - o.z)); let df = want - head.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); head.rotation.y += df*Math.min(1, dt*6); }
  if (T.charge < X.shot){ if (G.energy <= 0 && take === 0) noPower(); return; }
  if (!nb || T.shot) return;
  head.rotation.y = Math.atan2(-(nb.e.mesh.position.x - o.x), -(nb.e.mesh.position.z - o.z)); T.mesh.updateMatrixWorld(true);   // 쏘는 순간엔 표적을 정확히
  const m = spWorld(U.muzzle), sh = railShot(), hx = nb.e.mesh.position.x - m.x, hz = nb.e.mesh.position.z - m.z, hl = Math.hypot(hx, hz) || 1, ux = hx/hl, uz = hz/hl;
  const dir = new THREE.Vector3(ux, -Math.min(.2, (m.y - .9)/Math.max(4, hl)), uz).normalize(), kh = Math.hypot(dir.x, dir.z);   // 화면용: 표적 몸높이로 살짝 내려감
  const pend = [];
  for (const e of G.enemies){ const px = e.mesh.position.x - m.x, pz = e.mesh.position.z - m.z, t = px*ux + pz*uz; if (t <= 0) continue;
    if (Math.abs(px*uz - pz*ux) < X.lane*M2W + (foeOf(e).rb || BODY_REF)/100*M2W) pend.push({e, t:t/kh, dmg:sh.dmg*acc*kindScale(d)}); }
  pend.sort((a, b) => a.t - b.t);
  T.shot = {t:0, a:m, dir, v:sh.v*M2W, len:100*M2W, pend}; T.charge = 0;
  U.coilMat.emissiveIntensity = 2.4; U.body.position.z = .28; F.flash.position.copy(m); F.pl.position.copy(m); spSpark(fx, m, 0xbfe6ff);
  floatText(`레일건 ${Math.round(sh.v)} m/s · ${pend.length}마리 꿰뚫어요`, V(m.x, m.y + 1.2, m.z - 1));
};

/* 밤이 끝나거나 새로 시작할 때 날아가던 탄 · 굴러가던 통나무 · 불꽃을 다 치운다 (사용자: "탄이 계속 남아있다가 다음날 밤 시작될 때 살아있어") */
function spReset(){
  for (const so of SOCKETS){ const T = so.tower; if (!T || !T.design.special) continue;
    T.shot = null; T.roll = null; T.reload = 0;
    const U = T.mesh.userData.sp; if (U && U.log){ U.log.visible = true; U.log.scale.setScalar(1); }
    if (U && U.body) U.body.position.z = 0;
    const F = T.glow && T.glow.userData; if (!F) continue;
    for (const sp of F.sparks || []){ T.glow.remove(sp.s, sp.r); dispose(sp.s); dispose(sp.r); } if (F.sparks) F.sparks = [];
    for (const m of [F.slug, F.trail, F.flash, F.roller, F.disc, F.lines]) if (m) m.visible = false;
    if (F.pl) F.pl.intensity = 0; T.glow.visible = false; }
}
for (const fn of ['startWave', 'waveCleared', 'gameOver', 'restart']){ const old = window[fn]; if (typeof old === 'function') window[fn] = function(...a){ spReset(); return old.apply(this, a); }; }
/* 저장을 불러올 때 특수 무기 설계를 지금 수치로 맞춘다 (예전 저장의 통나무 12관 · 등대 24″ 같은 옛 값) */
const _applySave7 = window.applySave;
window.applySave = function(o){
  _applySave7(o);
  const fresh = d => { if (d && d.special && SPECIALS[d.special]) Object.assign(d, specialDesign(d.special)); };
  for (const it of G.inventory || []) fresh(it.design);
  for (const j of G.craft || []) fresh(j.design);
  for (const so of SOCKETS) if (so.tower) fresh(so.tower.design);
};
