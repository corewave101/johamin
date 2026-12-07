// 기말고사 · 생물(조용민T) 「Ⅱ. 유전자의 발현」 2·3단원(26~44쪽): 메뉴 자리 · 카드 규격 · 근거 쪽을 확인한다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, f);
const { biologyJoFinalCards: cards, biologyJoFinalWritten: written, biologyJoBasicFinalCards: basic, BIOLOGY_JO_FINAL_TOPICS: topics } = require('../data/biology-jo-final-cards.ts');
const { finalMenu } = require('../data/final-subjects.ts');

// 과학(→) → 생물(↑) → 조용민T(→) → 실전(→) · 기본 개념(←). 박상영T(←) 자리는 그대로
const bio = finalMenu.children.find(n => n.id === 'science').children.find(n => n.id === 'biology-final-group');
assert.equal(bio.direction, 'up');
const jo = bio.children.find(n => n.id === 'biology-jo-final-group');
assert.equal(jo.direction, 'right');
assert.equal(new Set(jo.children.map(n => n.direction)).size, jo.children.length, 'directions differ');
const deck = jo.children.find(n => n.id === 'biology-jo-final');
assert.equal(deck.direction, 'right');
const basicDeck = jo.children.find(n => n.id === 'biology-jo-basic-final');
assert.equal(basicDeck.direction, 'left');
assert.equal(basicDeck.cards, basic);
assert.equal(bio.children.find(n => n.id === 'biology-park-final-group').direction, 'left');
assert.equal(deck.cards, cards);
assert.equal(deck.writtenQuestions, written);

// 중간고사 덱(biology-jo)의 지운 번호(biology-jo-023 · 040~054, jo-written-011~015)는 다시 쓰지 않는다.
const all = [...cards, ...written];
assert.ok(cards.length >= 10, `${cards.length} cards`);
assert.equal(new Set(all.map(c => c.id)).size, all.length);
assert.ok(cards.every(c => /^biology-jo-final-\d{3}$/.test(c.id)), 'card ids');
// 그림 카드는 201번부터(글 카드가 늘어도 번호가 밀리지 않게)
assert.ok(cards.every(c => !!c.figure === Number(c.id.slice(-3)) >= 201), 'figure ids start at 201');
assert.equal(deck.figures, true);
assert.ok(written.every(q => /^biology-jo-final-written-\d{3}$/.test(q.id)), 'written ids');
assert.equal(new Set(cards.map(c => c.question)).size, cards.length);
for (const c of cards) {
  assert.ok(topics.includes(c.topic), c.id);
  assert.equal(new Set(Object.values(c.answers)).size, 4, c.id);
  assert.ok([...c.question].length <= 100, `${c.id} question`);
  assert.ok(Object.values(c.answers).every(a => [...a].length <= 40), `${c.id} answers`);
  assert.ok(c.explanation.length > 16 && c.explanation.endsWith('.'), c.id);
  assert.equal(c.source?.teacher, '조용민T', c.id);
  assert.ok(c.source.page >= 26 && c.source.page <= 44, `${c.id} page ${c.source.page}`);
  assert.ok(/^유전자의 발현 PPT( 필기| ★필기 바로잡음)?$/.test(c.source.label), `${c.id} label`);
  assert.ok(!/(위 그림|학습지에서|앞 문제|위 자료|자료의|표에서)/.test(c.question), c.id);
  if (c.figure) {
    assert.ok(/^figures\/jo-final\/[a-z-]+\.webp$/.test(c.figure.src) && fs.existsSync(`public/${c.figure.src}`), `${c.id} figure file`);
    assert.ok(c.figure.alt.length > 30 && /그림/.test(c.question), `${c.id} figure text`);
  } else assert.ok(!/그림/.test(c.question), `${c.id} text card must not point at a figure`);
}
for (const q of written) assert.ok(q.modelAnswer.length > 100 && q.criteria.length >= 3 && q.sourceNote, q.id);

// 활성자 조합 카드: B·C·D·E 세포는 B·C·D(뇌) · C·D·E(간)만 갖춘다.
const need = { 눈: 'ABC', 뇌: 'BCD', 간: 'CDE' };
const on = Object.keys(need).filter(k => [...need[k]].every(a => 'BCDE'.includes(a)));
const combo = cards.find(c => c.question.includes('B·C·D·E만'));
assert.equal(combo.answers[combo.correct], `${on.join(' 유전자와 ')} 유전자`);

// 전사 인자 조합 카드: 켜거나 안 켜거나 두 가지씩 세 번 → 2³
const tree = cards.find(c => c.question.includes('①, ②, ③'));
assert.equal(tree.answers[tree.correct], `${2 ** 3}가지`);
// 서술형 근거도 26~44쪽
for (const q of written) { const m = /^조용민T 유전자의 발현 PPT · (\d+)쪽$/.exec(q.sourceNote); assert.ok(m && +m[1] >= 26 && +m[1] <= 44, q.id); }
for (const t of topics) assert.ok(cards.some(c => c.topic === t), t);

// 전사 인자 조합 그림: ②를 가진 세포
const tf = { A: '', B: '3', C: '2', D: '23', E: '1', F: '13', G: '12', H: '123' };
const noTwo = cards.find(c => c.question.includes('전사 인자 ②를 만들지 못하는'));
assert.equal(noTwo.answers[noTwo.correct], Object.keys(tf).filter(k => tf[k].includes('2')).join(', '));
// 활성자 · 억제자 세포 카드: P(a,b,c) · Q(b,c,d), Ⅲ은 a가 억제자로 막힘
const cellsAct = { 'Ⅰ': 'abcd', 'Ⅱ': 'bcd', 'Ⅲ': 'bc' };
const onP = k => [...'abc'].every(a => cellsAct[k].includes(a)), onQ = k => [...'bcd'].every(a => cellsAct[k].includes(a));
const pOnly = Object.keys(cellsAct).filter(k => onP(k) && !onQ(k));
const pq = cards.find(c => c.question.includes('P만 켜지는'));
assert.equal(pq.answers[pq.correct], pOnly.length ? pOnly.join(', ') : '없다');
// 항체 카드: 엑손 4가 든 단백질
const mrnas = ['1-2-4-5-6', '1-3-5-6', '1-3-4-5-6'];
const ab = cards.find(c => c.question.includes('엑손 4 부분을'));
assert.equal(ab.answers[ab.correct], '단백질 ' + mrnas.map((m, i) => m.split('-').includes('4') ? i + 1 : 0).filter(Boolean).join(', '));
// lac 돌연변이 표: 젖당 없음 → 억제자가 작동자에 붙을 수 있는 정상만 꺼짐
const mut = cards.find(c => c.question.includes('억제자를 못 만드는'));
assert.equal(mut.answers[mut.correct], 'Ⅱ와 Ⅲ');

// 기본 개념: 개념 하나만 짧게(질문 60자 · 보기 30자 이하), 실전 문제를 그대로 다시 쓰지 않고, 단원을 빠짐없이.
assert.ok(basic.length >= 40, `${basic.length} basic cards`);
assert.equal(new Set(basic.map(c => c.id)).size, basic.length);
assert.ok(basic.every(c => /^biology-jo-basic-final-\d{3}$/.test(c.id)), 'basic ids');
assert.equal(new Set(basic.map(c => c.question)).size, basic.length);
const hard = new Set(cards.map(c => c.question));
for (const c of basic) {
  assert.ok(!hard.has(c.question) && !c.figure, c.id);
  assert.ok(topics.includes(c.topic), c.id);
  assert.equal(new Set(Object.values(c.answers)).size, 4, c.id);
  assert.ok([...c.question].length <= 60, `${c.id} question`);
  assert.ok(Object.values(c.answers).every(a => [...a].length <= 30), `${c.id} answers`);
  assert.ok(c.explanation.length > 16 && c.explanation.endsWith('.') && !/[①②③④]/.test(c.explanation), c.id);
  assert.ok(c.source.page >= 26 && c.source.page <= 44, c.id);
}
for (const t of topics) assert.ok(basic.some(c => c.topic === t), `basic topic ${t}`);
const { cards: exported } = require('../scripts/export-cards.cjs');
assert.equal(exported.filter(r => r.deck_id === 'biology-jo-basic-final').length, basic.length);

console.log(`PASS: 생물 조용민T 기말 26~44쪽 실전 ${cards.length}장 · 기본 개념 ${basic.length}장 · 서술형 ${written.length}`);
