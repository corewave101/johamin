// 기말고사 · 영어(진달래T) 학습지 추가 1번 「연결사와 접속사」 + 7.6.0~ 학습지 5 · 6 · 7번 단어 · 문법.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, f);
const { englishFinalCards: cards, englishFinalWritten: written, NOTE } = require('../data/english-final-cards.ts');
const { finalMenu } = require('../data/final-subjects.ts');
const { conceptsFor } = require('../data/study-concepts.ts');
const { isEnglishWordCard } = require('../data/english-words.ts');
const { worksheetRows, ENGLISH_WORKSHEET_WORD_TOPICS: wordTopics, ENGLISH_WORKSHEET_GRAMMAR_TOPICS: grammarTopics } = require('../data/english-final-worksheet-cards.ts');

const deck = finalMenu.children.find(n => n.id === 'humanities').children.find(n => n.id === 'english-final');
assert.equal(deck.direction, 'right');
// 7.8.0~: 단어 문제(뜻+품사, test_english_final_words.cjs)가 본문 카드 뒤에 붙는다.
assert.deepEqual(deck.cards.slice(0, cards.length), cards);
assert.equal(deck.writtenQuestions, written);

assert.ok(cards.length >= 35 + worksheetRows.length, `${cards.length} cards`);
// 연결사 카드(001~042)는 예전 규격 그대로, 학습지 5 · 6 · 7번 카드(043~)는 7.5.0 규격(질문 200자 · 보기 100자)과 자료별 근거.
const worksheet = cards.slice(-worksheetRows.length);
const connector = cards.slice(0, cards.length - worksheetRows.length);
assert.equal(worksheet[0].id, `english-final-${String(connector.length + 1).padStart(3, '0')}`);
assert.equal(written.length, 3);
const all = [...cards, ...written];
assert.equal(new Set(all.map(c => c.id)).size, all.length);
assert.ok(all.every(c => /^english-final-(written-)?\d{3}$/.test(c.id)));
assert.ok(cards.every(c => !isEnglishWordCard(c)), '단어 문제 카드 패로 빠지지 않는다');
// 같은 질문("빈칸에 알맞은 것은?")은 지문이 다르면 다른 문제다.
assert.equal(new Set(cards.map(c => `${c.passage ?? ''}\n${c.question}`)).size, cards.length);
for (const c of cards) {
  assert.equal(new Set(Object.values(c.answers)).size, 4, c.id);
  assert.ok(!/(위 그림|학습지에서|앞 문제|위 자료|표에서)/.test(c.question), c.id);
}
for (const c of connector) {
  assert.ok([...c.question].length <= 80, `${c.id} question ${[...c.question].length}`);
  assert.ok(Object.values(c.answers).every(a => [...a].length <= 30), `${c.id} answers`);
  assert.ok(c.explanation.length > 16 && c.sourceNote === NOTE, c.id);
}
for (const c of worksheet) {
  assert.ok([...c.question].length <= 200, `${c.id} question ${[...c.question].length}`);
  assert.ok(Object.values(c.answers).every(a => [...a].length <= 100), `${c.id} answers`);
  assert.ok(c.explanation.length > 16 && c.explanation.endsWith('.'), c.id);
  assert.ok(!/[①②③④]/.test(c.explanation), `${c.id} explanation must not point at a choice number`);
  assert.ok(/^진달래T (학습지[567] |추가 1번 )/.test(c.sourceNote), `${c.id} source`);
  // 영어 지문에는 한글이 없어야 영어 지문으로 보이고 [[밑줄]]이 그려진다. "밑줄 친"을 묻는 카드는 지문에 밑줄이 있어야 한다.
  if (c.passage) assert.ok(!/[가-힣]/.test(c.passage) && /[a-z]/i.test(c.passage), `${c.id} passage`);
  if (/밑줄 친/.test(c.question)) assert.ok(/\[\[[^\]]+\]\]/.test(c.passage ?? ''), `${c.id} underline`);
  if (/\(A\)/.test(c.question)) assert.ok(/\(A\)[\s\S]*\(B\)/.test(c.passage ?? ''), `${c.id} (A)(B)`);
  assert.ok(c.passage || [...c.question].length > 30, `${c.id}: 지문이 없으면 질문 안에 문장(상황 · 우리말)이 있어야 한다`);
}
for (const t of [...wordTopics, ...grammarTopics]) assert.ok(worksheet.filter(c => c.topic === t).length >= 5, t);
for (const q of written) assert.ok(q.modelAnswer.length > 100 && q.criteria.length >= 3 && q.sourceNote === NOTE, q.id);
const lessons = conceptsFor('english-final');
assert.equal(lessons.length, 4);
for (const card of cards) assert.ok(lessons.some(l => l.topicKeys.includes(card.topic)), card.topic);

// Grammar from the worksheet (and the two corrected notes), checked by meaning.
const correct = phrase => { const c = cards.find(c => c.question.includes(phrase)); assert.ok(c, phrase); return c.answers[c.correct]; };
assert.equal(correct('It rained heavily. ___, the game continued.'), 'However'); // ★ 문장 맨 앞 연결사 자리
assert.equal(correct('실제로 비가 많이 왔던 일'), 'Even though');            // ★ even if가 아님
assert.equal(correct('The game continued ___ the heavy rain.'), 'despite');
assert.equal(correct('(원인, ___ 결과)'), 'so');
assert.equal(correct('(결과, ___ 원인)'), 'for');
assert.equal(correct('We arrived late ___ the blocked road.'), 'due to');
assert.equal(correct('등위접속사가 아닌 것은?'), 'although');
// 학습지 5 · 6 · 7번: 고친 필기(★)와 핵심 문법 정답을 뜻으로 확인한다.
const ws = (part, q) => { const c = worksheet.find(x => (x.passage ?? '').includes(part) && (!q || x.question.includes(q))); assert.ok(c, part); return c.answers[c.correct]; };
assert.equal(ws('As Irene had never traveled abroad before'), 'Never having traveled abroad before'); // ★ 부정어는 분사 앞
assert.equal(ws('[[as much as]]'), '무려 두 컵이나 되는 물');                                             // ★ 수량 강조
assert.equal(ws('had fortune been kinder'), 'if fortune had been kinder to her');
assert.equal(ws('allow the spacewalker'), 'to get – overcome');
assert.equal(ws('Would you [[mind]]'), '괜찮아, 빌려줄게');
assert.equal(ws('[[demonstrate]]'), '시범을 보이다');
assert.ok(!worksheet.some(c => /^Though, /.test(c.answers[c.correct])), '★ 문장 맨 앞 Though, 금지');
assert.equal(worksheet.find(c => c.question.includes('비가 많이 왔지만')).answers.up, 'Despite the heavy rain, the game continued.');
console.log(`PASS: 기말 영어 진달래T — ${connector.length} + ${worksheet.length} choices + ${written.length} rubrics, lengths, source, ${lessons.length} concept lessons, grammar facts.`);
