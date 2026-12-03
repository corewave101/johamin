// 기말고사 · 국어(백은미T): 「춘향전」 · 「봉산 탈춤」 · 「우리말과 매체의 변천」 · 「흰 바람벽이 있어」 · 「겨울 나들이」 · 대단원 어휘 카드 규격, 근거, 학습지 정답 표시와 필기 내용을 확인한다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, f);
const { koreanFinalCards: cards, koreanFinalWritten: written, KOREAN_FINAL_TOPICS: topics, breakLines } = require('../data/korean-final-cards.ts');
const { LITERATURE_TOPICS } = require('../data/korean-final-literature.ts');
const { finalMenu } = require('../data/final-subjects.ts');
const { conceptsFor } = require('../data/study-concepts.ts');

const deck = finalMenu.children.find(n => n.id === 'humanities').children.find(n => n.id === 'korean-final');
assert.equal(deck.fullName, '국어(백은미T · 기말)');
assert.equal(deck.cards, cards);
assert.equal(deck.writtenQuestions, written);
// 7.10.0~ 문학 문제는 작품 원문을 넣지 않아서(저작권), 덱에 들어오면 교과서 · 학습지를 준비하라고 안내한다.
assert.equal(deck.textNotice, true);

const len = s => [...s].length;
// 5.0.0~: 검수를 통과한 묶음만 들어가므로 수는 묶음이 늘 때마다 커진다(최소 기준만 둔다).
assert.ok(cards.length >= 20, `${cards.length} cards`);
const all = [...cards, ...written];
assert.equal(new Set(all.map(c => c.id)).size, all.length);
assert.equal(new Set(cards.map(c => (c.subject ?? c.passage ?? '') + c.question)).size, cards.length);
// 1차(001~119) · 2차 초안(120~197) 번호는 학생 기록 · 초안과 섞이지 않게 다시 쓰지 않는다.
for (const c of cards) assert.ok(Number(c.id.slice(-3)) >= 201, `${c.id} reuses an old id`);
for (const c of cards) {
  assert.match(c.id, /^korean-final-\d{3}$/);
  assert.ok(topics.includes(c.topic), c.id);
  assert.equal(new Set(Object.values(c.answers)).size, 4, c.id);
  // 7.9.0~ 「우리말과 매체의 변천」(중세 국어)은 옛한글 문장 · 뜯어보기 보기가 길어 DB 한도(질문 200자 · 보기 100자)만 지킨다.
  // 7.10.0~ 문학(흰 바람벽이 있어 · 겨울 나들이 · 대단원 어휘)도 검수받은 문장을 줄이지 않으므로 같은 기준. 구절 줄(자료)은 없어도 되고 300자까지.
  const medieval = c.topic === '우리말과 매체의 변천', literature = LITERATURE_TOPICS.includes(c.topic);
  if (medieval || literature) assert.ok(len(c.question) <= 200 && Object.values(c.answers).every(a => len(a) <= 100), `${c.id} size`);
  else assert.ok(len(c.question) <= 70 && Object.values(c.answers).every(a => len(a) <= 26), `${c.id} size`);
  assert.ok(!/[①②③④]/.test(c.explanation), `${c.id} explanation must not point at a choice number`);
  assert.ok(c.explanation.length > 16 && /다\.$/.test(c.explanation), c.id);
  assert.match(c.sourceNote, /^백은미T · (공통국어2 교과서 1(2[89]|3[0-5])쪽|공통국어2 교과서 1(4[2-9]|[56]\d|7[01])쪽|흰 바람벽이 있어 학습지 1[2-7]쪽|겨울 나들이 학습지 (1[89]|2[0-6])쪽|춘향전·봉산 탈춤 학습지 ([1-9]|1[01])쪽|우리말과 매체의 변천 학습지 (2[7-9]|3[0-7])쪽|수업 필기)$/, c.id);
  assert.ok(!/(위 그림|다음 그림|학습지에서|앞 문제|위 자료|윗글|위 지문|〈보기〉)/.test(c.question), `${c.id} self-contained`);
  // 「뉴욕제과점」식: 카드 위 큰 줄에 구절 한 줄, 질문은 그 구절의 개념을 묻는다.
  if (c.passage) {
    // 지문 세트: 질문이 가리키는 ㉠~㉤은 지문에 있어야 한다.
    for (const mark of c.question.match(/[㉠-㉦]/g) ?? []) assert.ok(c.passage.includes(mark), `${c.id} ${mark} not in passage`);
  } else if (literature) assert.ok(!c.subject || len(c.subject) <= 300, `${c.id} data line too long`);
  else if (medieval) assert.ok(!c.subject || len(c.subject) <= 120, `${c.id} quote line too long`); // (가)~(라)처럼 구절 여러 개를 나란히 보여 주는 자료가 있어 120자까지
  else assert.ok(c.subject && len(c.subject) <= 90, `${c.id} needs a short quote line`);
}
const lessons = conceptsFor('korean-final');
assert.ok(lessons.length >= 1);
for (const l of lessons) assert.ok(!/sc-\d/.test(l.sourceNote + JSON.stringify(l.sections)), `${l.id} cites a scratch file name`);

// 학습지 정답 표시 · 필기와 같은지 (뜻으로 확인)
// 지문 세트는 3장 이상이고 번호가 이어진다(게임에서 이 순서대로 나온다).
const sets = new Map();
cards.forEach((c, i) => { if (c.passage) sets.set(c.passage, [...(sets.get(c.passage) ?? []), i]); });
assert.ok(sets.size >= 1);
// 7.10.0~ 중세 국어 · 문학의 긴 자료는 카드 한 장짜리 지문이라 1장도 된다.
for (const idx of sets.values()) assert.ok((idx.length >= 3 || idx.every(i => cards[i].topic === '우리말과 매체의 변천' || LITERATURE_TOPICS.includes(cards[i].topic))) && idx.every((v, k) => k === 0 || v === idx[k - 1] + 1), 'passage set');
assert.ok(written.every(q => !q.passage), 'passage sets stay out of the practice cards');
const by = (subject, q) => { const c = cards.find(c => c.subject?.includes(subject) && c.question.includes(q)); assert.ok(c, subject); return c.answers[c.correct]; };
assert.equal(by('어찌 다 설화', '말하는 이'), '서술자 · 이야기를 줄여 넘김');
assert.equal(by('대감이 좌정하시던', '대감'), '이몽룡의 아버지');
assert.equal(by('흰 창옷에 관', '차림'), '차림은 위엄, 언청이는 희화화');            // 학습지 5쪽 6번 ② 오답 처리
assert.equal(by('모가지를 뽑아서', '명령'), '서민에 대한 양반의 횡포');
assert.equal(by('나랏돈 노랑돈', '계층'), '조선 후기 신흥 상인층');
assert.equal(by('천지가 뒤집히는', '표현'), '과장 · 설의');
// 「우리말과 매체의 변천」: 필기 정정(학습지 31쪽 정리본 '비롯 + 옴' → 필기 '비릇 + 옴'), 판단이 갈렸던 항목
const medievalCards = cards.filter(c => c.topic === '우리말과 매체의 변천');
assert.ok(medievalCards.length >= 58);
assert.ok(cards.filter(c => LITERATURE_TOPICS.includes(c.topic)).length >= 62);
// 목록 표시 앞 줄바꿈: ' / '와 문장 뒤 ㄱ. · (가) · ㉠은 새 줄, 범위(㉠~㉥)와 문장 속 (나)는 그대로.
assert.equal(breakLines('것은? ㄱ. 가다. ㄴ. 오다.'), '것은?\nㄱ. 가다.\nㄴ. 오다.');
assert.equal(breakLines('(가) 하나 / (나) 둘'), '(가) 하나\n(나) 둘');
assert.equal(breakLines('정리했다. ㉠~㉥ 중 고르면? (가)는 ㄱ, (나)는 ㄴ이다.'), '정리했다. ㉠~㉥ 중 고르면?\n(가)는 ㄱ, (나)는 ㄴ이다.');
assert.ok(cards.find(c => c.id === 'korean-final-334').passage.includes('\nㄱ. '));
assert.ok(cards.filter(c => LITERATURE_TOPICS.includes(c.topic)).every(c => !c.subject || len(c.subject) <= 150), 'long data goes to the passage panel');
// DB 한도: 연습 문제 질문도 200자 이하.
assert.ok(written.every(q => len(q.question) <= 200), 'practice question too long');
assert.ok(medievalCards.some(c => c.explanation.includes('비릇 + 옴')) && !medievalCards.some(c => /비롯 ?\+ ?옴/.test(c.explanation)));
assert.equal(by('이런 젼ᄎᆞ로 어린', '의미 변화 유형'), '의미 이동');
assert.equal(by('얼굴이며', '같은 유형의 의미 변화'), '놈');                  // 얼굴 · 놈: 의미 축소
assert.equal(by('새로 스믈여듧', '창제 정신'), '창조 정신');
assert.ok(written.filter(q => q.topic === '우리말과 매체의 변천').every(q => !/(같은|예는|옳은)/.test(q.question)), 'medieval practice needs no choices');
console.log(`PASS: 기말 국어 백은미T — 객관식 ${cards.length} (${topics.map(t => `${t} ${cards.filter(c => c.topic === t).length}`).join(', ')}) + 서술형 ${written.filter(q => q.id.startsWith('korean-final-written-')).length} + 연습 ${written.length} · 개념 ${lessons.length}`);
