// 그림 · 지문 칸(가로 화면 오른쪽)의 줄 · 칸은 칸 크기로 못 박는다(7.10.2).
// 자동(auto) 줄을 쓰면 아이패드 Safari가 점선 판(4:3)과 그림 원래 크기만큼 줄을 넓혀서 그림 · 지문 카드가 화면 밖으로 나간다.
// Chromium은 안 넓혀서 PC 화면으로는 안 잡힌다 — 그래서 CSS를 직접 검사한다.
const assert = require('node:assert/strict');
const fs = require('node:fs');

const css = fs.readFileSync('app/swipe.css', 'utf8');
const rule = sel => {
  const i = css.indexOf(`\n${sel} {`);
  assert.ok(i >= 0, `${sel} 규칙이 있어야 한다`);
  return css.slice(i, css.indexOf('}', i));
};
assert.match(rule('.figure-panel'), /grid-template:\s*minmax\(0, 1fr\)\s*\/\s*minmax\(0, 1fr\)/, '그림 칸: 줄 · 칸을 칸 크기로');
assert.match(rule('.figure-card'), /grid-template:[^;]*\/\s*minmax\(0, 1fr\)/, '그림 카드: 칸을 카드 너비로');
assert.match(rule('.passage-card'), /grid-template:[^;]*\/\s*minmax\(0, 1fr\)/, '지문 카드: 칸을 카드 너비로');
for (const sel of ['.figure-slot', '.figure-card', '.passage-card']) assert.match(rule(sel), /width:\s*min\(100%, 680px\)/, `${sel}: 칸보다 넓어지지 않게`);
console.log('PASS: 그림 · 지문 칸은 칸 크기로 고정(아이패드 Safari에서 화면 밖으로 안 나감).');
