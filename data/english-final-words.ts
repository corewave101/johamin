import type { SwipeCard } from './swipe-cards';
import { makeWordCards, type WordRow } from './english-words';

// 기말 영어 단어 문제(7.8.0~): 진달래T 학습지 5 · 6 · 7번 검은 단어 필기 → 영단어를 보고 본문 속 뜻 + 품사를 고른다.
// 중간고사 단어 문제(english-words.ts)와 같은 틀. 행 순서가 id 순서라서 새 단어는 맨 뒤에만 덧붙인다.
export const englishFinalWordUnits = ['단어 5 · Slang', '단어 6 · KEEP CALM!', '단어 7 · The Necklace'] as const;

const rows: WordRow[] = [
];

export const englishFinalWordCards: SwipeCard[] = makeWordCards(rows, {
  idPrefix: 'english-final-word-', units: englishFinalWordUnits,
  source: (unit, page) => `진달래T 학습지${unit + 4} · ${page}쪽 단어 필기`,
});
