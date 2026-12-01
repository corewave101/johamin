// 카드 크기: one device setting for every blessing, in fixed steps.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, f);
const store = new Map([['johamin-card-size', '7']]);
global.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
const { cardSize, setCardSize, stepCardSize, onCardSizeChange, CARD_SIZES, DEFAULT_CARD_SIZE } = require('../lib/card-size.ts');
// 7.5.0~: 기본은 110%(패드가 주 기기).
assert.equal(DEFAULT_CARD_SIZE, 1.1);
assert.equal(cardSize(), DEFAULT_CARD_SIZE, 'A broken saved value falls back to the default (110%)');
let seen = [];
const stop = onCardSizeChange(s => seen.push(s));
stepCardSize(1); stepCardSize(1);
assert.equal(cardSize(), 1.3);
assert.equal(store.get('johamin-card-size'), '1.3');
for (let i = 0; i < 10; i++) stepCardSize(1);
assert.equal(cardSize(), CARD_SIZES.at(-1), 'Stops at the largest step');
for (let i = 0; i < 20; i++) stepCardSize(-1);
assert.equal(cardSize(), CARD_SIZES[0], 'Stops at the smallest step');
setCardSize(0.33);
assert.equal(cardSize(), DEFAULT_CARD_SIZE, 'Only known steps are accepted');
stop();
assert.ok(seen.length >= 3);
const css = fs.readFileSync('app/swipe.css', 'utf8');
assert.ok(css.includes('--card-zoom: min(var(--card-scale), 1.2)'), 'Phones stop at 120%');
// 5.0.0~: the problem screen zooms by --board-zoom = min(card size, fit to the screen); drag offsets divide by the same zoom.
assert.ok(fs.readFileSync('components/swipe/SwipeGame.tsx', 'utf8').includes('/ var(--board-zoom, 1)'), 'Dragging follows the finger at any size');
assert.ok(css.includes('--board-zoom: min(var(--card-zoom), var(--fit, 1))') && css.includes('.swipe-board { zoom: var(--board-zoom); }'), 'Board zoom = card size capped by the fit');
console.log('PASS: card size steps, limits, saved setting, phone cap and drag correction.');
