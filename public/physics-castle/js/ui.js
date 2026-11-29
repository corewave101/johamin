'use strict';
/* ═════════ 패널 ═════════ */
function vsHtml(d, dist){
  return `<div class="vs">${foeEntries().map(([id, f]) => { const r = hitD(d, f, dist, id === 'kn' ? 90 : null); return `<div><small>${f.short}</small><b class="${r.v ? '' : 'zero'}">${r.v ? Math.round(r.v) : r.why === 'E < W' ? 'E&lt;W' : r.why === '흡수선 밖' ? '통과' : r.why === '편광 차단' ? '차단' : '0'}</b></div>`; }).join('')}</div>`;
}
const bandHtml = d => { const b = band(d); return b ? `가장 센 구간 <b>${b[0]}–${b[1]} m</b>` : '빛이 모이지 않음 · 가까울수록 셈'; };
function drawDial(){
  const c = $('dial'); if (!c || !G.ride) return;
  const g = c.getContext('2d'), s = 144, r = 58; g.clearRect(0, 0, s, s);
  g.strokeStyle = '#26324d'; g.lineWidth = 6; g.beginPath(); g.arc(s/2, s/2, r, 0, Math.PI*2); g.stroke();
  const ang = rad(G.ride.theta), dx = Math.sin(ang)*r, dy = -Math.cos(ang)*r;
  g.strokeStyle = '#ffd166'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(s/2 - dx, s/2 - dy); g.lineTo(s/2 + dx, s/2 + dy); g.stroke();
  const e = G.ride.target;
  if (e && e.armor != null){ const a = rad(e.armor), ax = Math.sin(a)*r*.75, ay = -Math.cos(a)*r*.75; g.strokeStyle = 'rgba(157,180,255,.8)'; g.lineWidth = 3; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(s/2 - ax, s/2 - ay); g.lineTo(s/2 + ax, s/2 + ay); g.stroke(); g.setLineDash([]); }
}
function renderDialbox(){
  const box = $('dialbox');
  if (!(G.mode === 'wave' && G.ride)){ box.hidden = true; box.innerHTML = ''; return; }
  const so = SOCKETS[G.ride.sock], d = so.tower.design, pol = hasPol(d);
  box.hidden = false;
  box.innerHTML = `<h3>${sockName(so)} 탑승 · ${d.name}<button class="rm" type="button" data-act="unride">내리기</button></h3>
    ${pol ? `<div class="dial"><canvas id="dial" width="144" height="144"></canvas><div class="range"><label for="sPol">편광판 투과축 <b id="vPol">${G.ride.theta}°</b></label><input id="sPol" type="range" min="0" max="180" step="5" value="${G.ride.theta}"></div></div>` : `<p class="muted">이 탑에는 편광판이 없어서 돌릴 게 없어요.</p>`}
    <div class="eq" id="rideLive">왼쪽 조이스틱으로 겨누고 발사 버튼을 눌러요</div>`;
  drawDial(); renderLive();
}
const STICK_PX = {s:108, m:132, l:164};
function applySettings(){
  const st = $('stick'), px = STICK_PX[G.settings.size] || 132;
  st.style.width = st.style.height = `${px}px`;
  st.classList.toggle('right', G.settings.side === 'right');
  st.classList.toggle('float', G.settings.stick === 'float');
  $('fireBtn').classList.toggle('left', G.settings.side === 'right');
  st.querySelector('small').textContent = G.ride ? '조준' : (G.mode === 'wave' ? '이동 · 시선' : '이동');
  if (G.settings.stick === 'fixed'){ st.style.left = st.style.top = st.style.right = st.style.bottom = ''; }
}
let floatPid = null, floatC = null;

/* ═════════ 입력 ═════════ */
const groundPlane = new THREE.Plane(V(0, 1, 0), 0);
let wPtr = null;
function moveInput(){
  let mx = G.stick.x, mz = G.stick.y; const k = G.keys;
  if (k.a || k.arrowleft) mx -= 1; if (k.d || k.arrowright) mx += 1;
  if (k.w || k.arrowup) mz -= 1; if (k.s || k.arrowdown) mz += 1;
  return [mx, mz];
}
function inStickZone(ev){ const r = stage.getBoundingClientRect(), fx = (ev.clientX - r.left)/r.width, fy = (ev.clientY - r.top)/r.height; return fy > .35 && (G.settings.side === 'left' ? fx < .42 : fx > .58); }
function stickVec(cx, cy, R, ev){
  let dx = ev.clientX - cx, dy = ev.clientY - cy; const l = Math.hypot(dx, dy); if (l > R){ dx *= R/l; dy *= R/l; }
  $('stickKnob').style.transform = `translate(${dx}px, ${dy}px)`; G.stick.x = dx/R; G.stick.y = dy/R;
  if (Math.hypot(G.stick.x, G.stick.y) < .12){ G.stick.x = 0; G.stick.y = 0; }
}
function floatEnd(){ floatPid = null; floatC = null; G.stick.x = 0; G.stick.y = 0; $('stickKnob').style.transform = ''; if (G.settings.stick === 'float') $('stick').hidden = true; }
function startAim(){ const p = new THREE.Vector3(); if (ray.ray.intersectPlane(groundPlane, p) && p.z < -1.4){ G.aim = p; G.aimHeld = true; wPtr.aiming = true; } }
function wDown(ev){
  const moving = G.mode === 'wave' || G.mode === 'sortie';
  if (moving && G.settings.stick === 'float' && floatPid == null && inStickZone(ev)){
    floatPid = ev.pointerId; const r = stage.getBoundingClientRect(), px = STICK_PX[G.settings.size] || 132, st = $('stick');
    floatC = {x:ev.clientX, y:ev.clientY, R:px/2 - 14};
    st.style.left = `${ev.clientX - r.left - px/2}px`; st.style.top = `${ev.clientY - r.top - px/2}px`; st.style.right = 'auto'; st.style.bottom = 'auto';
    st.hidden = false; $('stickKnob').style.transform = ''; return;
  }
  setRay(ev); wPtr = {x:ev.clientX, y:ev.clientY, aiming:false, id:ev.pointerId};
  if ((G.mode === 'wave' && !G.ride) || G.mode === 'sortie') startAim();
}
function wMove(ev){
  if (ev.pointerId === floatPid){ stickVec(floatC.x, floatC.y, floatC.R, ev); return; }
  if (!wPtr || ev.pointerId !== wPtr.id || !wPtr.aiming) return;
  setRay(ev); const p = new THREE.Vector3(); if (ray.ray.intersectPlane(groundPlane, p) && p.z < -1.4) G.aim = p;
}
function wUp(ev){
  if (ev.pointerId === floatPid){ floatEnd(); return; }
  if (!wPtr || ev.pointerId !== wPtr.id) return;
  const tap = Math.hypot(ev.clientX - wPtr.x, ev.clientY - wPtr.y) < 8, aiming = wPtr.aiming; wPtr = null;
  G.aimHeld = false; if (aiming && !G.ride) G.aim = null;
  if (aiming || !tap || (G.mode !== 'place' && G.mode !== 'cleared')) return;
  setRay(ev);
  const objs = sockPicks.filter(q => built(q.userData.sock.floor)).concat(SOCKETS.filter(s => s.tower).map(s => s.tower.mesh));
  const h = ray.intersectObjects(objs, true)[0];
  if (h){ let o = h.object; while (o && !o.userData.sock) o = o.parent; if (o){ selectSocket(o.userData.sock.i); return; } }
  const w = ray.intersectObjects(walkways.filter(m => built(m.userData.floor)))[0];
  if (w){ goTo(w.point.x, w.object.userData.floor); G.sel = null; buildPreview(); renderAll(); }
}
canvas.addEventListener('pointerdown', ev => { canvas.setPointerCapture(ev.pointerId); if (G.mode === 'forge') fDown(ev); else if (G.mode === 'train') tDown(ev); else if (G.mode === 'dress') dDown(ev); else if (G.mode === 'solar') sTap(ev); else if (G.mode === 'keep') kTap(ev); else if (G.mode !== 'map' && G.mode !== 'build') wDown(ev); });
canvas.addEventListener('pointermove', ev => { if (G.mode === 'forge'){ if (!(fDrag && fDrag.card)) fMove(ev); } else if (G.mode === 'train') tMove(ev); else if (G.mode === 'dress') dMove(ev); else if (G.mode !== 'keep') wMove(ev); });
canvas.addEventListener('pointerup', ev => { if (G.mode === 'forge'){ if (!(fDrag && fDrag.card)) fUp(ev); } else if (G.mode === 'train') tUp(ev); else if (G.mode === 'dress') dUp(ev); else if (G.mode !== 'keep') wUp(ev); });
canvas.addEventListener('pointercancel', ev => { if (ev.pointerId === floatPid){ floatEnd(); return; } if (!(fDrag && fDrag.card)) fCancel(); wPtr = null; G.aimHeld = false; if (!G.ride) G.aim = null; });
// 사이드바 카드 끌기
$('parts').addEventListener('pointerdown', ev => { const c = ev.target.closest('.pcard'); if (!c || G.mode !== 'forge') return; ev.preventDefault(); startCardDrag(c, ev); });
window.addEventListener('pointermove', ev => { if (fDrag && fDrag.card && ev.pointerId === fDrag.pid) fMove(ev); });
window.addEventListener('pointerup', ev => { if (fDrag && fDrag.card && ev.pointerId === fDrag.pid) fUp(ev); });
window.addEventListener('pointercancel', ev => { if (fDrag && fDrag.card && ev.pointerId === fDrag.pid) fCancel(); });
window.addEventListener('keydown', ev => { if (ev.target.tagName !== 'INPUT' && ev.target.tagName !== 'SELECT') G.keys[ev.key.toLowerCase()] = true; });
window.addEventListener('keyup', ev => { G.keys[ev.key.toLowerCase()] = false; });
window.addEventListener('blur', () => { G.keys = {}; if (G.ride) G.ride.firing = false; });
window.addEventListener('keydown', ev => { if (ev.key === ' ' && G.mode === 'wave' && G.ride && ev.target.tagName !== 'INPUT') ev.preventDefault(); });
{
  const fb = $('fireBtn'); let fid = null;
  const off = () => { fid = null; fb.classList.remove('on'); if (G.ride) G.ride.firing = false; };
  fb.addEventListener('pointerdown', ev => { if (!G.ride) return; fid = ev.pointerId; fb.setPointerCapture(fid); G.ride.firing = true; fb.classList.add('on'); ev.preventDefault(); });
  fb.addEventListener('pointerup', off); fb.addEventListener('pointercancel', off); fb.addEventListener('lostpointercapture', off);
  fb.addEventListener('contextmenu', ev => ev.preventDefault());
}
{
  const st = $('stick'), knob = $('stickKnob'); let sid = null;
  const upd = ev => { const r = st.getBoundingClientRect(); stickVec(r.left + r.width/2, r.top + r.height/2, r.width/2 - 14, ev); };
  const end = () => { sid = null; knob.style.transform = ''; G.stick.x = 0; G.stick.y = 0; };
  st.addEventListener('pointerdown', ev => { if (G.settings.stick !== 'fixed') return; sid = ev.pointerId; st.setPointerCapture(sid); upd(ev); ev.preventDefault(); });
  st.addEventListener('pointermove', ev => { if (ev.pointerId === sid) upd(ev); });
  st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
}
$('map').addEventListener('click', ev => {
  const g = ev.target.closest('.mp'); if (!g) return;
  const go = g.dataset.go;
  if (go === 'forge'){ enterForge(G.dept); }
  else if (go === 'wall'){ G.mode = 'place'; G.sel = null; G.winOpen = true; G.showSettings = false; renderAll(); hint('성벽이에요 · 주황 고리를 눌러 탑을 올려요'); }
  else if (go === 'train'){ G.mode = 'train'; G.winOpen = true; G.showSettings = false; tSync(); renderAll(); hint('연병장이에요 · 쫄병을 끌어서 깃발 뒤에 세우면 토벌 대형이 돼요'); }
  else if (go === 'solar'){ G.mode = 'solar'; G.winOpen = true; G.showSettings = false; sSync(); renderAll(); hint('광전 연구소예요 · 실험대에서 광전 효과를 재고, 연구 탭에서 해금해요'); }
});
$('map').addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.closest('.mp')){ ev.preventDefault(); ev.target.closest('.mp').dispatchEvent(new MouseEvent('click', {bubbles:true})); } });
function enterForge(dept){
  G.mode = 'forge'; G.dept = DEPTS.some(q => q[0] === dept) ? dept : 'design'; G.winOpen = true; G.showSettings = false; G.building = null;
  if (G.learn && !F.learn) loadProblem(); fSync(); renderAll();
  hint(G.dept === 'research' ? '연구로 성능 한계를 올려요' : G.dept === 'craft' ? '설계도를 골라 제작을 시작해요 · 밤이 지나면 완성' : G.dept === 'test' ? '실험부: m 단위 사격장에서 표적에 쏴 봐요' : G.learn ? '문제를 읽고 계산해서 값을 넣어요' : '설계부: 아래 부품함 선반에서 끌어다 경통(cm) 안에 놓아요');
}

/* ═════════ 버튼 ═════════ */
document.addEventListener('click', ev => {
  const b = ev.target.closest('button, .bp'); if (!b) return;
  const a = b.dataset.act, ds = b.dataset;
  if (ds.dept){ G.dept = ds.dept; if ((G.dept === 'design' || G.dept === 'test') && G.learn && !F.learn) loadProblem(); fSync(); renderAll(); return; }
  if (ds.fbar){ setBarrel(+ds.fbar); F.sel = {kind:'barrel'}; fSync(); renderAll(); return; }
  if (ds.finch){ setInch(+ds.finch); F.sel = {kind:'barrel'}; fSync(); renderAll(); return; }
  if (ds.fwall){ setWall(ds.fwall); F.sel = {kind:'barrel'}; fSync(); renderAll(); return; }
  if (ds.fcond !== undefined && G.mode === 'forge'){ F.cond = ds.fcond || null; fPushOut(); F.sel = {kind:'source'}; fSync(); renderAll(); return; }   // 7.0 집광 부품
  if (ds.fpix){ F.pix = ds.fpix; fChanged(true); return; }
  if (ds.fstep){ const e = fSelFree(); if (!e) return; e.f = clamp(r1(e.f + +ds.fstep), 1, 9999); fChanged(false); return; }
  if (ds.form){ applyForm(ds.form); renderAll(); return; }
  if (ds.auto && !ds.place){ G.autoSortie = ds.auto; renderAll(); return; }   // 7.0: 설치 「+자동」 버튼(data-place + data-auto)이 여기 걸려서 설치가 안 되던 것
  if (ds.sweap){ giveWeapon(G.soldiers.find(q => q.id === G.tSel), ds.sweap); renderAll(); return; }
  if (ds.pcat){ partsCat = ds.pcat; renderParts(); return; }
  if (ds.fkind){ F = newDraft(ds.fkind, ds.fkind === 'weapon' ? G.weapon : G.designs.find(d => d.id === 'bulbT')); if (ds.fkind === 'weapon') F.sourceId = null; fSync(); renderAll(); return; }
  if (ds.fload){ F = newDraft(F.kind, G.designs.find(d => d.id === ds.fload)); fSync(); renderAll(); hint('설계도를 작업대에 올렸어요'); return; }
  if (ds.fnew){ F = newDraft(F.kind, null); F.free = []; F.source = 'led'; fSync(); renderAll(); return; }
  if (ds.fsel){ const v = ds.fsel; F.sel = v.startsWith('free:') ? {kind:'free', id:+v.slice(5)} : {kind:v}; fChanged(true); return; }
  if (ds.fsrc){ F.source = ds.fsrc; fChanged(true); return; }
  if (ds.fmed){ F.medium = ds.fmed; fChanged(true); return; }
  if (ds.fpump){ F.pump = +ds.fpump; fChanged(true); return; }
  if (ds.ffoe){ F.dummy.foe = ds.ffoe; F.dummy.armor = ds.ffoe === 'kn' ? (F.dummy.armor ?? 90) : null; fChanged(true); return; }
  if (ds.frm){ const e = fSelFree(); F.free = F.free.filter(q => q !== e); F.sel = null; fChanged(true); return; }
  if (ds.fsave){ fSave(ds.fsave); renderAll(); return; }
  if (ds.ptype != null && b.classList.contains('chip')){ loadProblem(+ds.ptype); fSync(); renderAll(); return; }
  if (ds.lstep){ const v = ds.lstep, k = +v.slice(1), inp = F.prob.inputs[k]; setInput(inp, (+inputVal(inp) || 0) + (v[0] === '+' ? 1 : -1)*inp.step); fSync(); const el = $(`li${k}`); if (el) el.value = inputVal(inp); if (document.querySelector('.res')) learnPanel(); return; }
  if (ds.exq){ const [i, j] = ds.exq.split(':').map(Number); exam[i].pick = j; researchPanel(); return; }
  if (ds.research){ const r = RESEARCH.find(q => q.id === ds.research); if (!r || G.research[r.id] || G.gold < r.cost || (r.req && !G.research[r.req]) || (r.exam && !examPassed(examKind(r)))) return; G.gold -= r.cost; G.research[r.id] = true; hint(`${r.name} 연구 완료`); fSync(); renderAll(); return; }
  if (ds.up){ const u = UPG[ds.up], lv = up(ds.up); if (!u || lv >= u.max || G.gold < u.cost(lv)) return; G.gold -= u.cost(lv); G.up[ds.up] = lv + 1; if (ds.up === 'wallHp') G.wallHp += 10; if (ds.up === 'battery') G.energy = Math.min(batteryCap(), G.energy); hint(`${u.name} Lv.${lv + 1}`); renderAll(); return; }
  if (ds.craft){ startCraft(ds.craft); renderAll(); return; }
  if (ds.equip){ const it = G.inventory.find(q => q.uid === +ds.equip); if (!it) return; G.inventory = G.inventory.filter(q => q !== it); G.inventory.push({uid:nextUid++, design:copy(G.weapon)}); G.weapon = copy(it.design); hint(`${G.weapon.name} 장착`); renderAll(); return; }
  if (ds.prev){ G.previewUid = +ds.prev; buildPreview(); renderAll(); return; }
  if (ds.place){ const so = SOCKETS[G.sel], it = G.inventory.find(q => q.uid === +ds.place), auto = !!ds.auto; if (!so || !it || so.tower || !atSocket(G.sel) || (auto && G.gold < AUTO_PRICE)) return;
    if (it.design.kind === 'siege' && siegeBlock(so)){ hint(siegeBlock(so)); return; } if (auto) G.gold -= AUTO_PRICE; G.inventory = G.inventory.filter(q => q !== it); placeTower(so, it, auto); hint(`${sockName(so)}에 ${it.design.name} 설치`); buildPreview(); renderAll(); return; }
  if (ds.assign != null){ const so = SOCKETS[+ds.assign], s = G.soldiers.find(q => q.role === 'idle' && !q.down); if (!so.tower || !s) return; s.role = 'tower'; s.sock = so.i; setOperator(so.tower, s); hint(`${s.name}이 ${sockName(so)}를 맡았어요`); renderAll(); return; }
  if (ds.unassign != null){ const so = SOCKETS[+ds.unassign], s = G.soldiers.find(q => q.id === so.tower.soldier); if (s){ s.role = 'idle'; s.sock = null; } setOperator(so.tower, null); renderAll(); return; }
  if (ds.srole){ const s = G.soldiers.find(q => q.id === +ds.srole); if (!s || s.role === 'tower') return; s.role = s.role === 'sortie' ? 'idle' : 'sortie'; if (s.role === 'sortie' && (!s.slot || slotTaken(s.slot[0], s.slot[1], s))) s.slot = freeSlot(); if (G.mode === 'train') tSync(); renderAll(); return; }
  if (ds.build){ buildFloor(+ds.build); return; }
  if (ds.set){ G.confirmReset = false; const [k, v] = ds.set.split(':'); G.settings[k] = v === 'true' ? true : v === 'false' ? false : v; saveSettings(); if (k === 'stick' && floatPid != null) floatEnd(); if (k === 'hard' && G.mode === 'forge' && F.learn){ loadProblem(); fSync(); } renderAll(); return; }
  switch (a){
    case 'toMap': if (G.mode === 'place' || G.mode === 'cleared') H().route = []; G.mode = 'map'; G.sel = null; G.building = null; G.winOpen = true; G.showSettings = false; buildPreview(); hideBeams(); renderAll(); break;
    case 'mapBack': G.building = null; renderAll(); break;
    case 'night': if (G.mode !== 'place'){ G.mode = 'place'; } startWave(); break;
    case 'placeView': G.placeView = G.placeView === 'follow' ? 'top' : 'follow'; renderAll(); break;
    case 'learnOn': G.learn = true; loadProblem(); fSync(); renderAll(); break;
    case 'learnOff': G.learn = false; F = newDraft('tower', G.designs.find(d => d.id === 'ledT')); fSync(); renderAll(); break;
    case 'newProb': loadProblem(); fSync(); renderAll(); break;
    case 'fire': fireOrder(); renderParts(); break;
    case 'borrow': borrowDesign(); break;
    case 'diffNormal': case 'diffHard': G.settings.hard = a === 'diffHard'; saveSettings(); loadProblem(); fSync(); renderAll(); break;
    case 'exam': startExam(); break;
    case 'examSubmit': { const ok = exam.every(q => q.opts[q.pick] === q.a); if (ok){ G.laserExam = true; hint('자격 시험 통과! 이제 레이저를 연구할 수 있어요'); } else hint(`${exam.filter(q => q.opts[q.pick] !== q.a).length}문제 틀렸어요 · 다시 도전해요`); exam = null; researchPanel(); break; }
    case 'win': G.winOpen = !G.winOpen; renderAll(); break;
    case 'settings': G.showSettings = !G.showSettings; G.confirmReset = false; renderAll(); break;
    case 'dress': G.mode = 'dress'; G.winOpen = true; G.showSettings = false; dressSync(); renderAll(); hint('캐릭터 꾸미기 · 화면을 끌면 돌아가요'); break;
    case 'goHome': saveGame(); saveBest(); location.href = '../'; break;
    case 'resetAsk': G.confirmReset = true; renderAll(); break;
    case 'resetYes': G.confirmReset = false; G.showSettings = false; clearSave(); restart(true); break;
    case 'closeSettings': G.showSettings = false; renderAll(); break;
    case 'recruit': { if (G.soldiers.length >= soldierMax() || G.gold < recruitCost()) return; G.gold -= recruitCost(); const id = G.nextSoldier++; G.soldiers.push({id, name:`쫄병 ${id}`, role:'idle', sock:null, down:false, slot:null, weapon:null}); G.tSel = id; hint(`쫄병 ${id} 입대! 끌어서 대형에 세워요`); if (G.mode === 'train') tSync(); renderAll(); break; }
    case 'buyAuto': { const so = SOCKETS[G.sel]; if (!so || !so.tower || so.tower.auto || G.gold < AUTO_PRICE) return; G.gold -= AUTO_PRICE; so.tower.auto = true; addAutoMesh(so.tower); renderAll(); break; }
    case 'autoOn': case 'autoOff': { const so = SOCKETS[G.sel]; if (so && so.tower) so.tower.autoOn = a === 'autoOn'; renderAll(); break; }
    case 'unplace': { const so = SOCKETS[G.sel]; if (!so || !so.tower || !atSocket(G.sel)) return; removeTower(so); hint('탑을 창고로 내렸어요'); buildPreview(); renderAll(); break; }
    case 'third': G.view = 'third'; renderAll(); break;
    case 'first': G.view = 'first'; renderAll(); break;
    case 'floorUp': case 'floorDown': { const nf = nextFloor(H().floor, a === 'floorUp' ? 1 : -1); if (nf) H().route = [{floor:nf}]; break; }
    case 'ride': { const so = SOCKETS[+ds.ride]; if (!so || !so.tower) return; G.stick.x = 0; G.stick.y = 0; G.ride = {sock:so.i, yaw:clamp(so.tower.mesh.userData.head.rotation.y, -1, 1), aimD:30, firing:false, theta:hasPol(so.tower.design) ? firstPol(so.tower.design) : 0, target:null}; G.aim = null; G.aimHeld = false; if (G.settings.stick === 'float' && floatPid != null) floatEnd(); hint('탑승 · 왼쪽 조이스틱으로 겨누고 오른쪽 발사 버튼을 누르고 있어요'); renderAll(); break; }
    case 'unride': G.ride = null; G.aim = null; G.stick.x = 0; G.stick.y = 0; renderAll(); break;
    case 'sortie': startSortie(); break;
    case 'retreat': endSortie('retreat'); break;
    case 'restart': clearSave(); restart(); break;
  }
});
document.addEventListener('change', ev => { if (ev.target.id === 'pSort'){ partsSort = ev.target.value; renderParts(); } });
document.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList && ev.target.classList.contains('bp')){ ev.preventDefault(); ev.target.click(); } });
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id && t.id.startsWith('li') && F.learn){ const inp = F.prob.inputs[+t.id.slice(2)]; if (t.value === '' || isNaN(+t.value)) return; setInput(inp, +t.value); fSync(); const rs = document.querySelector('.res'); if (rs) rs.remove(); return; }
  if (t.id === 'sPol' && G.ride){ G.ride.theta = +t.value; $('vPol').textContent = `${G.ride.theta}°`; drawDial(); renderLive(); return; }
  if (G.mode !== 'forge') return;
  const e = fSelFree();
  if (t.id === 'sR') F.R = +t.value/100;
  else if (t.id === 'sX' && e) e.x = clamp(+t.value, fMinX(), F.barrel - 1);
  else if (t.id === 'sCr'){ F.cr = clamp(+t.value, .1, apR(fDesign())); fPushOut(); }   // 7.0 집광 부품 입구 반지름
  else if (t.id === 'sLs'){ const was = condFits(fDesign()); F.ls = clamp(+t.value, LS_MIN, apR(fDesign())); fPushOut(); if (F.cond && was !== condFits(fDesign())){ fChangedSoon(); renderAll(); return; } }   // 7.0 램프 반지름 (부품이 들어가고 말고가 바뀌면 카드 다시)
  else if (t.id === 'nF' && e){ if (t.value === '' || isNaN(+t.value) || +t.value <= 0) return; e.f = clamp(r1(+t.value), 1, 9999); }
  else if (t.id === 'sFl' && e) e.f = clamp(r1(Math.pow(10, +t.value/1000)), 1, 9999);
  else if (t.id === 'sT' && e) e.theta = +t.value;
  else if (t.id === 'sD') F.dummy.x = +t.value;
  else if (t.id === 'sA') F.dummy.armor = +t.value;
  else return;
  fChangedSoon();
});
function restart(fresh){
  for (const so of SOCKETS){ if (so.tower){ wScene.remove(so.tower.mesh); dispose(so.tower.mesh); wScene.remove(so.tower.beam); dispose(so.tower.beam); } so.tower = null; }
  for (const f of G.floats){ fxGroup.remove(f.s); dispose(f.s); }
  if (G.sortie) endSortie('lost');
  for (const e of G.enemies.slice()) killFoe(e, G.enemies);
  const best = G.best, sv = G.solved, ln = G.learn; newGame(); G.best = best; G.solved = sv; G.learn = ln;
  updateFloors(); for (const f of [3, 2, 1]) floorGroups[f].scale.y = 1; gate.visible = true; hideBeams(); setWallXray(false); if (floatPid != null) floatEnd();
  loadProblem(0); fSync(); buildPreview(); renderAll(); hint(fresh ? '저장을 지웠어요 · 처음부터 시작해요' : '처음부터 다시! 지도에서 대장간부터 가 보세요');
}

/* ═════════ 카메라 · 루프 ═════════ */
const camPos = V(0, 14, 16), camLook = V(0, 2, -14), goalPos = V(), goalLook = V();
function fit(){ const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w/h; viewShift = -999; camera.updateProjectionMatrix(); }
new ResizeObserver(fit).observe(stage);
let viewShift = 0;
const clock = new THREE.Clock(); let wasNear = '', lastMode = null, liveT = 0;
function frame(){
  const rawDt = clock.getDelta(), dt = Math.min(.05, rawDt), time = clock.elapsedTime;
  if (G.mode === 'forge'){
    if (fAnim.cav) fAnim.cav.material.opacity = .32 + .14*Math.sin(time*9);
    if (fAnim.rod) fAnim.rod.material.emissiveIntensity = (fPower() && !(F.learn && !F.fired)) ? .55 + .2*Math.sin(time*9) : .2;
    const span = X_OUT - X_REAR - .3;
    for (const ph of fAnim.photons || []){ const s = (time*.9 + ph.userData.phase) % 2, f = s < 1 ? s : 2 - s; ph.position.set(X_REAR + .15 + f*span, BEAM_Y + ph.userData.dy, ph.userData.dz); }
    if (fAnim.ring) fAnim.ring.scale.setScalar(1 + .04*Math.sin(time*4));
    fFlowArrows(time);
    if (fAnim.body) fAnim.body.material.emissiveIntensity = fAnim.hit ? .25 + .35*Math.abs(Math.sin(time*14)) : .1;
  } else if (MODE3D[G.mode]) MODE3D[G.mode].tick(dt, time);   // 7.2 등록된 3D 장면 (우주 발사장 …)
  else if (G.mode === 'town' || G.mode === 'keep') roamTick(dt, time);   // 6.5 마을 · 성주관 걷기 (town3d.js)
  else if (G.mode === 'train' || G.mode === 'solar' || G.mode === 'dress'){ if (G.mode === 'solar') updateLab(dt); if (G.mode === 'dress'){ if (!dDrag) dSpin += dt*.4; dHero.rotation.y = dSpin; } }
  else if (G.mode !== 'map'){
    const h = H();
    if (G.mode === 'wave' && !G.ride && !h.climb && !h.route.length){
      const [mx, mz] = moveInput();
      if (Math.abs(mx) > .05){ h.x = clamp(h.x + Math.sign(mx)*Math.min(1, Math.abs(mx))*7*heroSpeed()*dt, -STAIR_X, STAIR_X); h.walkDir = Math.sign(mx); h.walking = true; } else h.walking = false;
      if (inStairs() && Math.abs(mz) > .6){ const nf = nextFloor(h.floor, mz < 0 ? 1 : -1); if (nf) h.climb = {from:h.floor, to:nf, t:0}; }
      else if (Math.abs(mz) > .15) G.lookD = clamp((G.lookD || 24) - mz*40*dt, 4, 80);
    } else if (G.mode !== 'sortie') h.walking = stepHero(dt);
    if (G.mode !== 'sortie'){
      hero.position.set(h.x, heroY() + .1, heroZ());
      if (h.walking || h.climb) hero.rotation.y = h.climb ? Math.PI : (h.walkDir > 0 ? -Math.PI/2 : Math.PI/2); else if (G.mode === 'wave') hero.rotation.y = h.yaw; else hero.rotation.y *= .85;
      const [lL, lR] = hero.userData.legs, sw = (h.walking || h.climb) ? Math.sin(time*14)*.12 : 0; lL.position.z = sw; lR.position.z = -sw;
      hero.visible = !G.ride && !(G.mode === 'wave' && G.view === 'first');
      const near = nearSockets().map(q => q.i + (q.tower ? 't' : '')).join() + (inStairs() ? 's' + h.floor : '') + (h.climb ? 'c' : '');
      if (near !== wasNear && (G.mode === 'place' || G.mode === 'wave')){ wasNear = near; renderTabs(); if (G.mode === 'place' && G.sel != null) placePanel(); }
    } else { const [lL, lR] = hero.userData.legs, sw = Math.sin(time*14)*.12; lL.position.z = sw; lR.position.z = -sw; hero.visible = true; }
    for (const so of SOCKETS){ so.ring.visible = built(so.floor) && !so.tower && G.mode !== 'build'; so.ring.material.color.set(G.sel === so.i ? 0xffd166 : 0xff8a3d); so.ring.scale.setScalar(G.sel === so.i ? 1 + .06*Math.sin(time*5) : 1); }
    if (river) river.material.emissiveIntensity = .5 + .12*Math.sin(time*1.6);
    if (G.mode === 'wave' || G.mode === 'sortie'){ updateWave(dt); liveT -= dt; if (liveT <= 0){ liveT = .25; renderLive(); renderHud(); drawDial(); } }
    if (G.mode === 'build') updateBuild(dt);
    for (const f of G.floats){ f.life -= dt; f.s.position.y += dt*.8; f.s.material.opacity = Math.min(1, f.life*1.5); }
    for (const f of G.floats.filter(q => q.life <= 0)){ fxGroup.remove(f.s); dispose(f.s); }
    G.floats = G.floats.filter(q => q.life > 0);
  }
  if (G.mode !== 'map'){
    applyViewOffset();
    const k = camGoal(), key = G.mode + (G.ride ? 'r' : '');
    if (lastMode !== key){ const snap = G.mode === 'forge' || key.endsWith('r') || lastMode === 'map' || lastMode === null; lastMode = key; if (snap){ camPos.copy(goalPos); camLook.copy(goalLook); } }
    camPos.lerp(goalPos, k); camLook.lerp(goalLook, k);
    camera.position.copy(camPos); camera.lookAt(camLook);
    const X3 = MODE3D[G.mode];
    if (!X3 && (camera.far !== 400 || camera.near !== .1)){ camera.near = .1; camera.far = 400; camera.up.set(0, 1, 0); camera.updateProjectionMatrix(); }   // 우주 장면이 바꾼 시야를 되돌린다
    const sc = X3 ? X3.scene : G.mode === 'forge' ? fScene : G.mode === 'train' ? tScene : G.mode === 'solar' ? sScene : G.mode === 'dress' ? dScene : G.mode === 'keep' ? kScene : G.mode === 'town' ? nScene : G.mode === 'siege' ? gScene : wScene;
    if (sc === wScene){ applySky(['wave', 'sortie', 'over'].includes(G.mode)); wAnimate(time); gfxSample(rawDt); }
    renderer.setClearColor(X3 ? X3.clear() : G.mode === 'siege' ? 0x2b2118 : G.mode === 'forge' ? 0x0f355e : G.mode === 'train' ? 0x9fc7e8 : G.mode === 'solar' ? 0xa8d8f0 : 0x0b1220);
    renderer.render(sc, camera);
  } else lastMode = 'map';
  if (bestDirty && G.mode !== 'wave' && G.mode !== 'sortie'){ bestDirty = false; saveBest(); }
  if (G.mode === 'train' && tDrag == null){ for (const m of tPicks) m.rotation.y = Math.sin(time*.8 + m.userData.sid)*.15; }
  requestAnimationFrame(frame);
}
window.addEventListener('pagehide', () => { try { saveBest(); saveGame(); } catch(e){} });
document.addEventListener('visibilitychange', () => { if (document.hidden){ try { saveBest(); saveGame(); } catch(e){} } });
function applySave(o){
  for (const k of SAVE_FIELDS) if (o[k] !== undefined) G[k] = o[k];
  G.exams = G.exams || {};
  if (!['off', 'start', 'half'].includes(G.autoSortie)) G.autoSortie = 'off';   // (7.0 전 「+자동」 버그로 '1'이 들어간 저장)
  G.sites = Object.assign({siege:false, mount:false, lakeDay:0, mountDay:0, scoutDay:0}, G.sites || {});
  G.bosses = G.bosses || {}; G.bossDown = !!G.bossDown; G.which = !!G.which; G.dg = Object.assign({day:0, ch:{}, relics:[]}, G.dg || {});
  if (o.inchV !== INCH_V){   // 7.0: 구경을 두 배로 (2″ → 4″ …). 기준도 4″로 옮겨서 옛 설계는 두 배 구경으로 같은 세기
    const dbl = d => { if (d && !d.special) d.inch = 2*(d.inch || 2); };
    G.designs.forEach(dbl); dbl(G.weapon); for (const it of G.inventory || []) dbl(it.design); for (const j of G.craft || []) dbl(j.design);
    for (const t of o.towers || []) if (t) dbl(t.design);
    G.inchV = INCH_V; }
  nextUid = Math.max(nextUid, o.nextUid || 1);
  for (const s of G.soldiers){ s.down = false; if (s.role === 'tower') s.role = 'idle'; s.sock = null; }
  (o.towers || []).forEach((t, i) => { const so = SOCKETS[i]; if (!t || !so || !built(so.floor)) return; placeTower(so, {uid:t.uid, design:t.design}, t.auto); so.tower.autoOn = t.autoOn !== false; so.tower.rng = t.rng || null;
    const s = G.soldiers.find(q => q.id === t.soldier); if (s){ s.role = 'tower'; s.sock = i; setOperator(so.tower, s); } });
  updateFloors(); G.mode = 'map'; G.wallHp = Math.min(G.wallHp, wallMax());
}
function boot(){
  newGame(); loadProblem(0);
  fBuildStatic(); wBuild(); wDecorate(); tBuildStatic(); tDecorate(); sBuildStatic(); sDecorate(); dBuildStatic(); fit();
  const sv = readSave(); let resumed = false;
  if (sv){ try { applySave(sv); resumed = true; } catch(e){ console.warn('save load failed', e); clearSave(); } }
  loadProblem(G.ptype); if (!G.learn) F = newDraft('tower', G.designs.find(d => d.id === 'ledT'));
  buildHero(); loadFace(); fSync(); renderAll();
  hint(resumed ? `이어하기 · ${G.wave}일째 낮부터 다시 시작해요` : '지도에서 건물을 눌러 이동해요 · 대장간 제작부에서 탑부터 만들어 보세요');
  requestAnimationFrame(frame);
}
window.__pc = {get G(){ return G; }, get F(){ return F; }, PTYPES, genProblem, loadProblem, setInput, startWave, startSortie, endSortie, selectSocket, enterForge, buildFloor, goTo, hitD, FOES, PRESETS, saveGame, readSave, tSync, applyForm, proj(x, y, z){ const v = V(x, y, z).project(camera), r = canvas.getBoundingClientRect(); return {x:r.left + (v.x + 1)/2*r.width, y:r.top + (1 - v.y)/2*r.height}; }};
/* 7.0: 시작은 모든 스크립트(hud · sites · … · special3d)가 다 읽힌 뒤에. 전에는 글꼴 준비가 끝나 있으면 ui.js 바로 뒤에 시작해서
   저장 불러오기가 뒤 파일들이 덮어쓴 함수보다 먼저 돌았다(예: 특수 무기가 예전 모형으로 놓임) */
let booted = false; const go = () => { if (!booted){ booted = true; boot(); } };
const ready = () => { if (document.fonts && document.fonts.ready){ document.fonts.ready.then(go); setTimeout(go, 1500); } else go(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else setTimeout(ready, 0);
