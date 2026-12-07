// DNA 복제 3D 애니메이션(7.14.0~): public/dna-replication/의 따로 된 페이지가 제대로 연결되는지 확인한다.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
let failed = 0;
const check = (ok, msg) => { if (!ok) { failed++; console.error('✗ ' + msg); } };

const html = read('public/dna-replication/index.html');
check(/^<!doctype html>/i.test(html), 'index.html은 <!doctype html>로 시작해야 해요');
check(html.includes('<meta charset="utf-8">') && html.includes('name="viewport"'), 'charset · viewport가 있어야 해요');
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
check(scripts.length === 1 && scripts[0] === '../physics-castle/three.min.js', 'Three.js는 피직스 캐슬의 파일을 같이 써요(CDN 금지)');
check(fs.existsSync(path.join(root, 'public/physics-castle/three.min.js')), '피직스 캐슬의 three.min.js가 있어야 해요');
check(html.includes('href="../"'), '조하민으로 돌아가는 버튼이 있어야 해요');
check((html.match(/new THREE\.WebGLRenderer\(/g) || []).length === 1, '그리기 판(WebGL)은 하나만 만들어요: 넷을 만들면 패드 Safari 메모리가 모자라 화면이 비어요');
for (const m of html.matchAll(/localStorage\.(?:getItem|setItem|removeItem)\(\s*'([^']+)'/g)) check(m[1].startsWith('johamin-'), `저장 키 '${m[1]}'는 johamin- 접두사여야 해요`);
check(!/fetch\(|XMLHttpRequest/.test(html), '다른 곳에서 데이터를 받지 않아요');
for (let k = 1; k <= 4; k++) check(html.includes(`id="labels${k}"`), `${k}부 이름표 칸이 있어야 해요`);
// 4부가 다 들어 있다
for (const t of ['풀림', '회전이성질화효소', '텔로머레이스', '뉴클레오타이드 절제 수선', '짝틀림 수선', '가을이']) check(html.includes(t), `'${t}' 장면이 있어야 해요`);
// 학습지대로: 헬리케이스가 자르거나 떼어 내는 장면은 없다(NER · MMR은 핵산분해효소 · 엑소뉴클레아제)
check(!/헬리케이스가[^'"]*(떼어|뜯어|자른)/.test(html), '헬리케이스는 자르거나 떼어 내지 않아요');
check(html.includes('핵산분해효소') && html.includes('엑소뉴클레아제'), 'NER은 핵산분해효소, MMR은 엑소뉴클레아제로 그려요');
// 인라인 스크립트 문법
const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
const tmp = path.join(os.tmpdir(), 'dna-replication-check.js'); fs.writeFileSync(tmp, inline);
try { execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' }); } catch (e) { check(false, '스크립트 문법 오류: ' + e.stderr); }

// 연결: 박상영T 두 덱 → 학습 메뉴 카드 → 페이지, 미리 받기 제외, 워커는 인터넷 먼저
check(read('components/swipe/SubjectStudy.tsx').includes("window.location.href = 'dna-replication/'"), '학습 메뉴 카드가 dna-replication/로 보내야 해요');
const subjects = read('data/final-subjects.ts');
check(/id: 'biology-park-final',[^\n]*lab: \['dnafilm', 'dna'\]/.test(subjects), '박상영T 실전 덱에 dnafilm이 있어야 해요');
check(/id: 'biology-park-basic-final',[^\n]*lab: 'dnafilm'/.test(subjects), '박상영T 기본 개념 덱에 dnafilm이 있어야 해요');
check(read('lib/labs.ts').includes("'dnafilm'"), 'LabKind에 dnafilm이 있어야 해요');
check(read('vite.config.ts').includes('physics-castle|stellar-life|dna-replication'), '미리 받기 목록에서 빼야 해요');
check(read('public/sw.js').includes('physics-castle|stellar-life|dna-replication'), '워커가 이 페이지를 앱 첫 화면으로 저장하면 안 돼요');

if (failed) { console.error(`DNA 복제 애니메이션: ${failed}개 실패`); process.exit(1); }
console.log('DNA 복제 애니메이션: 페이지 · 연결 확인 OK');
