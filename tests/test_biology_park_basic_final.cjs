// 기말고사 · 생물(박상영T) 기본 개념: 개념 하나만 짧게 묻는 카드. 메뉴 자리 · 규격 · 짧은 길이 · 근거 · 계산 답을 확인한다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, f);
const { biologyParkBasicFinalCards: cards } = require('../data/biology-park-basic-final-cards.ts');
const { biologyParkFinalCards, BIOLOGY_PARK_FINAL_TOPICS: topics } = require('../data/biology-park-final-cards.ts');
const { finalMenu } = require('../data/final-subjects.ts');

// 과학(→) → 생물(↑) → 박상영T(←) → 기본 개념(←).
const bio = finalMenu.children.find(n => n.id === 'science').children.find(n => n.id === 'biology-final-group');
const park = bio.children.find(n => n.id === 'biology-park-final-group');
const deck = park.children.find(n => n.id === 'biology-park-basic-final');
assert.equal(deck.direction, 'left');
assert.equal(deck.cards, cards);
assert.equal(new Set(park.children.map(n => n.direction)).size, park.children.length, 'directions differ');

assert.ok(cards.length >= 100, `${cards.length} cards`);
assert.equal(new Set(cards.map(c => c.id)).size, cards.length);
assert.equal(new Set(cards.map(c => c.question)).size, cards.length);
assert.ok(cards.every(c => /^biology-park-basic-final-\d{3}$/.test(c.id)), 'card ids');
// 실전 덱과 같은 문제를 그대로 다시 쓰지 않는다.
const hard = new Set(biologyParkFinalCards.map(c => c.question));
assert.ok(cards.every(c => !hard.has(c.question)), 'not a copy of 실전');
const dirs = { up: 0, left: 0, right: 0, down: 0 };
for (const c of cards) {
  assert.ok(topics.includes(c.topic), c.id);
  assert.equal(new Set(Object.values(c.answers)).size, 4, c.id);
  assert.ok(c.answers[c.correct], c.id);
  dirs[c.correct]++;
  // 개념 하나만 짧게: 질문 60자 · 보기 30자 이하.
  assert.ok([...c.question].length <= 60, `${c.id} question`);
  assert.ok(Object.values(c.answers).every(a => [...a].length <= 30), `${c.id} answers`);
  assert.ok(c.explanation.length > 16 && c.explanation.endsWith('.'), c.id);
  assert.ok(!/[①②③④]/.test(c.explanation), `${c.id} explanation numbers`);
  assert.match(c.sourceNote, /^박상영T (교과서 필기|판서|수업 필기 정리) · \d+쪽$/, c.id);
  assert.ok(!/위 자료|학습지에서|앞 문제|위 그림/.test(c.question), c.id);
}
assert.ok(Math.max(...Object.values(dirs)) - Math.min(...Object.values(dirs)) <= 1, 'correct directions spread');
for (const t of topics) assert.ok(cards.some(c => c.topic === t), `topic ${t}`);

// 계산 카드의 정답을 다시 계산한다.
const answerOf = part => { const c = cards.find(x => x.question.includes(part)); assert.ok(c, part); return c.answers[c.correct]; };
assert.equal(answerOf('3회 복제하면 분자 수'), `${2 ** 3}개`);
assert.equal(answerOf('3회 복제한 뒤 혼성 DNA의 비율'), `1/${2 ** 3 / 2}`);
assert.equal(answerOf('4회 복제한 뒤 가벼운'), `${2 ** 4 - 2}개`);
assert.equal(answerOf('평균 5마리'), `${5 * 100}마리`);
assert.equal(answerOf('1.5×10⁸ bp'), `${1.5e8 / (2 * 50) / 1e6}×10⁶초`);
assert.equal(answerOf('분기점 하나가 복제하는 길이'), `${4.6 / 2}×10⁶ bp`);
assert.equal(answerOf('1000 bp씩'), `${2.3e6 / 1000}개`);
assert.equal(Math.round(Math.log10(6e9 / 4.6e6)), 3); // 약 1000배
assert.equal(answerOf('약 몇 배'), '약 1000배');

const { cards: exported } = require('../scripts/export-cards.cjs');
assert.equal(exported.filter(r => r.deck_id === 'biology-park-basic-final').length, cards.length);

console.log(`PASS: 생물 박상영T 기본 개념 ${cards.length}장 · 계산 답 다시 확인`);
