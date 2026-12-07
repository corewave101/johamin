// 기말고사 · 생물(박상영T) 「05 DNA 복제」: 메뉴 자리 · 카드 규격 · 근거 · 그림 · 계산 답을 확인한다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, f);
const { biologyParkFinalCards: cards, BIOLOGY_PARK_FINAL_TOPICS: topics } = require('../data/biology-park-final-cards.ts');
const { finalMenu } = require('../data/final-subjects.ts');

// 과학(→) → 생물(↑) → 박상영T(←) → 실전(→). 수행평가 실험(lab 'dna')은 그대로 둔다. 7.11.0~ 왼쪽은 기본 개념.
const bio = finalMenu.children.find(n => n.id === 'science').children.find(n => n.id === 'biology-final-group');
const park = bio.children.find(n => n.id === 'biology-park-final-group');
assert.equal(park.direction, 'left');
const deck = park.children.find(n => n.id === 'biology-park-final');
assert.equal(deck.direction, 'right');
assert.equal(deck.cards, cards);
assert.deepEqual(deck.lab, ['dnafilm', 'dna']); // 7.14.0~: DNA 복제 3D 애니메이션 + 수행평가 실험
assert.equal(deck.figures, true);
assert.equal(deck.fullName, '생물(박상영T · 기말)');

assert.ok(cards.length >= 70, `${cards.length} cards`);
assert.equal(new Set(cards.map(c => c.id)).size, cards.length);
assert.equal(new Set(cards.map(c => c.question)).size, cards.length);
assert.ok(cards.every(c => /^biology-park-final-\d{3}$/.test(c.id)), 'card ids');
assert.ok(cards.every(c => !!c.figure === Number(c.id.slice(-3)) >= 201), 'figure ids start at 201');
for (const c of cards) {
  assert.ok(topics.includes(c.topic), c.id);
  assert.equal(new Set(Object.values(c.answers)).size, 4, c.id);
  assert.ok([...c.question].length <= 200, `${c.id} question`);
  // 7.5.0~: 검수받은 보기를 그대로 싣는다(상한 100자, 화면이 글자 크기를 맞춤).
  assert.ok(Object.values(c.answers).every(a => [...a].length <= 100), `${c.id} answers`);
  assert.ok(c.explanation.length > 16 && c.explanation.endsWith('.'), c.id);
  // 게임이 보기 방향을 섞으므로 해설에 보기 번호(①~④)를 쓰지 않는다.
  assert.ok(!/[①②③④]/.test(c.explanation), `${c.id} explanation must not point at a choice number`);
  assert.ok(/^박상영T (교과서 필기|판서|수업 필기 정리) · \d+쪽$/.test(c.sourceNote), `${c.id} source`);
  assert.ok(!/(위 그림|학습지에서|앞 문제|위 자료|자료의|표에서)/.test(c.question), c.id);
  if (c.figure) {
    assert.ok(/^figures\/park-final\/[a-z-]+\.webp$/.test(c.figure.src) && fs.existsSync(`public/${c.figure.src}`), `${c.id} figure file`);
    assert.ok(c.figure.alt.length > 30 && /그림/.test(c.question), `${c.id} figure text`);
  } else assert.ok(!/그림/.test(c.question), `${c.id} text card must not point at a figure`);
}
for (const t of topics) assert.ok(cards.some(c => c.topic === t), t);
// 고친 필기가 다시 들어오지 않게: 리보자임은 정답이 아니고, 방사성 동위원소라는 말은 쓰지 않는다.
assert.ok(!cards.some(c => c.answers[c.correct].includes('리보자임')));
assert.ok(!cards.some(c => /방사성/.test(c.question + Object.values(c.answers).join(''))));

const answerOf = part => { const c = cards.find(x => x.question.includes(part)); assert.ok(c, part); return c.answers[c.correct]; };
// 반보존적 n회 복제: 분자 2ⁿ개 중 중간 2개 · 가벼운 2ⁿ−2개, 가닥은 2ⁿ⁺¹개 중 ¹⁵N 2개
assert.equal(answerOf('80분 뒤'), `1 : ${(2 ** 4 - 2) / 2}`);
assert.equal(answerOf('12.5%'), `${Math.log2(2 / 0.125)}회`);
assert.equal(answerOf("'가닥' 중"), `1/${2 ** 4 / 2}`);
// 대장균 4.6×10⁶ bp, 분기점 2개, 절편 2,000 → 지연 1,150 × 2 + 선도 2
assert.equal(answerOf('프라이머는 모두 몇 개'), `${(2.3e6 / 2000 * 2 + 2).toLocaleString('en-US')}개`);
// 원점 1개 양방향: 대장균 4.6×10⁶ ÷ (2×500), 진핵 1.5×10⁸ ÷ (2×50)
assert.equal(answerOf('500 뉴클레오타이드'), `${4.6e6 / 1000 / 1e3}×10³초 — ${1.5e8 / 100 / 1e6}×10⁶초`);
// 사람 6.0×10⁹ bp를 8시간(2.9×10⁴초)에: 원점 하나 = 2×50×2.9×10⁴
assert.equal(Math.round(6e9 / (2 * 50 * 2.9e4) / 100) * 100, 2100);
assert.equal(answerOf('6.0×10⁹'), '약 2,000개');
// 원점 3개 · 구간 1.0×10⁵ · 초당 50: 분기점 6개, (1.0×10⁵ ÷ 2) ÷ 50
assert.equal(answerOf('원점 3개'), `${3 * 2}개 — ${(1e5 / 2 / 50).toLocaleString('en-US')}초`);
// 오류율 10⁻⁵ → 교정 100배 → 10⁻⁷ → 짝틀림 수선 → 10⁻¹⁰
assert.ok(answerOf('100배 낮아지고').startsWith(`${(1e-7 / 1e-10).toLocaleString('en-US')}배`));
// 6×10⁹ × 10⁻⁵ = 6×10⁴ · × 10⁻¹⁰ = 0.6
assert.equal(answerOf('6×10⁹개'), '6×10⁴개 — 약 0.6개');
// 계수판: 한 칸 12마리 × 100칸 × 1000 = 1.2×10⁶, 3 → 12마리 = 2회 복제 → 중간 2 : 가벼운 2
assert.equal(answerOf('계수판'), `${12 * 100 * 1000 / 1e6}×10⁶마리 — 1 : 1`);

// 그림 카드는 DB로 그대로 나간다.
const { cards: exported } = require('../scripts/export-cards.cjs');
const rows = exported.filter(r => r.deck_id === 'biology-park-final');
assert.equal(rows.length, cards.length);
for (const c of cards.filter(c => c.figure)) assert.equal(rows.find(r => r.id === c.id).figure_src, c.figure.src);

console.log(`PASS: 생물 박상영T 기말 DNA 복제 ${cards.length}장(그림 ${cards.filter(c => c.figure).length}) · 계산 답 다시 확인`);
