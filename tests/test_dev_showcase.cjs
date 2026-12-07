// 개발자 모드 · 카드 진열장(7.12.0~): 비밀번호 · 진열 · 거르기 · 정렬과, 처음 화면에 안 섞이게 import()로 불러오는지 확인한다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, f);
const store = {};
global.sessionStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } };
const dev = require('../lib/dev-mode.ts');
const { finalMenu } = require('../data/final-subjects.ts');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

// 비밀번호: 0000만 열린다. 한 번 열면 이 탭에서는 다시 안 묻는다.
assert.equal(dev.DEV_PIN, '0000');
assert.equal(dev.isUnlocked(), false);
assert.equal(dev.unlock('1234'), false);
assert.equal(dev.isUnlocked(), false);
assert.equal(dev.unlock('0000'), true);
assert.equal(dev.isUnlocked(), true);

// 번호: id 끝 숫자.
assert.equal(dev.numberOf('biology-park-basic-final-027'), '027');
assert.equal(dev.numberOf('park-written-001'), '001');

// 덱 목록: 카드가 있는 덱만, '과학 › 생물 › 박상영T › 기본 개념'처럼.
const decks = dev.shelfDecks(finalMenu);
const basic = decks.find(d => d.id === 'biology-park-basic-final');
assert.equal(basic.label, '과학 › 생물 › 박상영T › 기본 개념');
assert.ok(decks.every(d => d.cards.length + d.written.length > 0));

// 진열: 객관식은 보기 네 개 중 정답 하나, 서술형은 보기 없이 뒤에.
const items = dev.shelfItems(basic);
assert.equal(items.length, basic.cards.length);
assert.ok(items.every(item => item.answers.length === 4 && item.answers.filter(a => a.correct).length === 1));
const withWritten = decks.find(d => d.written.length && d.cards.length);
const mixed = dev.shelfItems(withWritten);
assert.equal(mixed.at(-1).kind, 'written');
assert.equal(mixed.at(-1).answers.length, 0);

// 거르기 · 정렬.
const topic = items[0].topic;
assert.ok(dev.arrangeShelf(items, { sort: 'order', topic }).every(item => item.topic === topic));
assert.deepEqual(dev.arrangeShelf(items, { sort: 'order', query: '027' }).map(i => i.no), ['027']);
assert.ok(dev.arrangeShelf(items, { sort: 'order', query: '텔로머레이스' }).length > 3);
const byQ = dev.arrangeShelf(items, { sort: 'question' });
for (let i = 1; i < byQ.length; i++) assert.ok([...byQ[i - 1].question].length >= [...byQ[i].question].length);
const shuffled = [...items].reverse();
assert.deepEqual(dev.arrangeShelf(shuffled, { sort: 'number' }).map(i => i.id), items.map(i => i.id).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })));
const missedId = items[5].id;
assert.equal(dev.arrangeShelf(items, { sort: 'missed', missed: id => id === missedId ? 3 : 0 })[0].id, missedId);
assert.equal(dev.arrangeShelf(mixed, { sort: 'order', kind: 'written' }).every(i => i.kind === 'written'), true);

// 처음 화면에 카드 묶음이 섞이지 않게: 진열장은 설정 버튼에서 import()로만 불러온다.
const dock = read('components/swipe/SettingsDock.tsx');
assert.match(dock, /lazy\(\(\) => import\('\.\/DevShowcase'\)\)/);
assert.doesNotMatch(dock, /^import .*DevShowcase/m);
assert.doesNotMatch(read('lib/dev-mode.ts'), /^import (?!type ).*data\//m, 'dev-mode imports only types from data/');
for (const f of ['app/main.tsx', 'components/swipe/AuthGate.tsx']) assert.doesNotMatch(read(f), /DevShowcase/, f);
// 진열장 칸은 minmax(0, 1fr)로 못 박는다(Safari).
assert.match(read('components/swipe/dev-showcase.css'), /grid-template-columns: repeat\(4, minmax\(0, 1fr\)\)/);

console.log(`PASS: 개발자 모드 · 카드 진열장 (덱 ${decks.length}개)`);
