// 기말 영어 단어 문제(7.8.0~): 학습지 5 · 6 · 7번 검은 단어 필기 → 영단어를 보고 본문 속 뜻 + 품사를 고르는 4지선다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, f);
const { englishFinalWordCards: cards, englishFinalWordUnits: units } = require('../data/english-final-words.ts');
const { englishFinalCards } = require('../data/english-final-cards.ts');
const { isEnglishWordCard } = require('../data/english-words.ts');
const { finalMenu } = require('../data/final-subjects.ts');

assert.equal(units.length, 3);
assert.ok(cards.length >= 150, `${cards.length} word cards`);
cards.forEach((card, i) => assert.equal(card.id, `english-final-word-${String(i + 1).padStart(3, '0')}`));
for (const unit of units) assert.ok(cards.filter(c => c.topic === unit).length >= 25, unit);
const seen = new Set();
for (const card of cards) {
  assert.ok(isEnglishWordCard(card) && card.subject && card.correct === 'up', card.id);
  const key = `${card.topic}|${card.subject.toLowerCase()}`;
  assert.ok(!seen.has(key), `duplicate word ${key}`); seen.add(key);
  const options = Object.values(card.answers);
  assert.equal(new Set(options).size, 4, card.id);
  for (const option of options) assert.ok(/^\((명|동|형|부|전|접|숙어)\) \S/.test(option) && option.length <= 40, `${card.id}: ${option}`);
  assert.ok(/^“.+” 속 뜻과 품사는\?$/.test(card.question) || /필기한 .+의 뜻과 품사는\?$/.test(card.question), card.id);
  assert.ok([...card.question].length <= 200, card.id);
  assert.ok(!/(위 자료|학습지에서|앞 문제)/.test(card.question), card.id);
  assert.ok(card.explanation.length >= 16 && card.explanation.includes(card.subject), card.id);
  assert.match(card.sourceNote, /^진달래T 학습지[567] · \d쪽 단어 필기$/);
}
// 영어 기말 덱 안에서 본문 카드 뒤에 붙고, 본문 카드는 단어 카드로 섞이지 않는다.
const deck = finalMenu.children.find(n => n.id === 'humanities').children.find(n => n.id === 'english-final');
assert.deepEqual(deck.cards.map(c => c.id), [...englishFinalCards, ...cards].map(c => c.id));
assert.ok(englishFinalCards.every(c => !isEnglishWordCard(c)));
console.log(`PASS: 기말 영어 단어 ${cards.length}장 (${units.map(u => `${u} ${cards.filter(c => c.topic === u).length}`).join(' · ')})`);
