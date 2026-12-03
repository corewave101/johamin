// 개발용 미리보기(dev/game.html, scripts/shots.py)는 개발 서버에서만 열리고 사이트에는 안 나가야 한다.
// 빌드는 index.html만 묶으므로 vite.config.ts가 dev/를 빌드에 넣지 않는지, public/에 사본이 없는지 본다.
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('dev/game.html', 'utf8');
assert.ok(html.includes('src="/dev/game.tsx"'), 'dev/game.html → dev/game.tsx');
const page = fs.readFileSync('dev/game.tsx', 'utf8');
assert.ok(page.includes('__johaminDev') && page.includes("params.get('deck')"), '덱 고르기 · 스크립트용 카드');
const vite = fs.readFileSync('vite.config.ts', 'utf8');
assert.ok(!/dev\/game|['"]dev\//.test(vite), '빌드에 dev/를 넣지 않는다');
assert.ok(!fs.existsSync('public/dev'), 'public/에 개발용 페이지를 두지 않는다(그러면 사이트에 나간다)');
assert.ok(fs.readFileSync('tsconfig.json', 'utf8').includes('"dev"'), 'dev/도 타입 검사');
assert.ok(fs.readFileSync('scripts/shots.py', 'utf8').includes('/dev/game.html'), '스크린샷 스크립트');
console.log('PASS: 개발용 미리보기는 사이트에 안 나가고, 타입 검사는 받는다.');
