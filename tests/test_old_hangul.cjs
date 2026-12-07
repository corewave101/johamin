// 옛한글 글자 간격(7.10.2): Safari는 letter-spacing을 자모마다 넣어 첫가끝 자모로 적은 옛한글이 깨진다(아래아가 밀림).
// lib/old-hangul.ts가 옛한글을 품은 요소에 data-yet을 붙이고, globals.css가 그 요소의 글자 간격을 0으로 둔다.
const assert = require('node:assert/strict');
const fs = require('node:fs');

const lib = fs.readFileSync('lib/old-hangul.ts', 'utf8');
const literal = lib.match(/export const OLD_HANGUL = (\/.+\/);/)[1];
const OLD_HANGUL = eval(literal);
for (const yes of ['ᄆᆞᄅᆞ미', '몯ᄒᆞᇙ', 'ᄠᅳ들', '수ᄫᅵ', 'ᄆᆞᅀᆞᆷ']) assert.ok(OLD_HANGUL.test(yes), `옛한글로 알아봐야 한다: ${yes}`);
for (const no of ['나랏 말씀이', '世·솅宗종', 'ㄱ. ㄴ. ㄷ.', '㉠ (가) ㆍ']) assert.ok(!OLD_HANGUL.test(no), `요즘 글은 그대로: ${no}`);

// 실제 카드에 든 옛한글은 전부 이 범위로 잡힌다(첫가끝 자모 · 확장 A · B).
const medieval = fs.readFileSync('data/korean-final-medieval.ts', 'utf8');
const jamo = medieval.match(/[ᄀ-ᇿꥠ-꥿ힰ-퟿]/g) || [];
assert.ok(jamo.length > 0 && jamo.every(ch => OLD_HANGUL.test(ch)), '중세 국어 카드의 옛한글 자모');

assert.match(fs.readFileSync('app/globals.css', 'utf8'), /\[data-yet\]\s*\{\s*letter-spacing:\s*0 !important;\s*\}/, 'data-yet 글자 간격 0');
assert.ok(lib.includes("setAttribute('data-yet', '')") && lib.includes('MutationObserver'), '글이 바뀌어도 다시 붙인다');
for (const file of ['app/main.tsx', 'dev/game.tsx']) assert.ok(fs.readFileSync(file, 'utf8').includes('guardOldHangulSpacing();'), `${file}에서 켠다`);

// 옛한글 글꼴(7.13.1): 아이패드 기본 글꼴은 일부 옛자모를 못 모아서 글자가 흩어졌다. 첫가끝 자모만 담은 글꼴을 맨 앞에 둔다.
const globals = fs.readFileSync('app/globals.css', 'utf8');
const faces = globals.match(/@font-face \{ font-family: "Johamin Old Hangul";[^}]+\}/g) || [];
assert.equal(faces.length, 2, '옛한글 글꼴 두 굵기(400 · 700)');
for (const face of faces) {
  assert.match(face, /unicode-range: U\+1100-11FF, U\+A960-A97F, U\+D7B0-D7FF/, '옛한글 자모에만 쓴다(다른 글자는 Pretendard 그대로)');
  const file = face.match(/url\('\/(fonts\/old-hangul-\d+\.woff2)'\)/)[1];
  const size = fs.statSync(`public/${file}`).size;
  assert.ok(size > 50_000 && size < 160_000, `${file} 크기 ${size}`);
}
assert.match(globals, /body \{[^}]*font-family: "Johamin Old Hangul", "Pretendard Variable"/, '글꼴 목록 맨 앞');
assert.ok(fs.readFileSync('public/fonts/OFL.txt', 'utf8').includes('SIL OPEN FONT LICENSE Version 1.1'), 'OFL 라이선스');
assert.ok(fs.readFileSync('scripts/make-old-hangul-font.py', 'utf8').includes("'ljmo', 'vjmo', 'tjmo'"), '글꼴 만드는 법');
console.log('PASS: 옛한글은 글자 간격 0 + 옛한글 글꼴(아이패드에서 자모가 흩어지지 않음).');
