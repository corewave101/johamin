// 개발자 모드 · 카드 진열장(7.12.0~): 설정(≡) → 개발자 모드 → 비밀번호 → 덱의 카드를 4열 진열장에 늘어놓고 번호로 검수한다.
// 비밀번호는 학생이 실수로 들어오지 않게 막는 문일 뿐 보안이 아니다(정적 사이트라 코드에 그대로 보인다). 카드 수정 권한은 DB가 정한다.
import type { SwipeCard } from '../data/swipe-cards';
import type { WrittenQuestion } from '../data/biology-written';
import type { SubjectGroup, SubjectNode } from '../data/swipe-subjects';

export const DEV_PIN = '0000';
const UNLOCK_KEY = 'johamin-dev-unlocked';
const DECK_KEY = 'johamin-dev-deck';

/** 한 번 열면 이 탭을 닫을 때까지 다시 묻지 않는다. */
export function isUnlocked(): boolean {
  try { return sessionStorage.getItem(UNLOCK_KEY) === '1'; } catch { return false; }
}
export function unlock(pin: string): boolean {
  if (pin.trim() !== DEV_PIN) return false;
  try { sessionStorage.setItem(UNLOCK_KEY, '1'); } catch { /* 저장이 막혀 있으면 매번 묻는다 */ }
  return true;
}
export function lastDeck(): string | null {
  try { return localStorage.getItem(DECK_KEY); } catch { return null; }
}
export function saveDeck(id: string) {
  try { localStorage.setItem(DECK_KEY, id); } catch { /* 기억 못 해도 괜찮다 */ }
}

/** 진열장의 카드 한 장. 객관식과 서술형을 같은 모양으로 늘어놓는다. */
export interface ShelfItem {
  id: string; no: string; kind: 'choice' | 'written'; order: number; topic: string; question: string; passage?: string;
  /** 객관식: 위 · 왼쪽 · 오른쪽 · 아래 순서. 서술형은 빈 배열. */
  answers: { dir: 'up' | 'left' | 'right' | 'down'; text: string; correct: boolean }[];
  /** 객관식 해설 또는 서술형 모범 답안. */
  explanation: string; criteria: string[]; source: string; figure?: { src: string; alt: string };
}
export interface ShelfDeck { id: string; label: string; cards: SwipeCard[]; written: WrittenQuestion[] }

/** id 끝의 번호(예: biology-park-basic-final-027 → 027). 번호가 없으면 id 그대로. */
export const numberOf = (id: string) => /(\d+)$/.exec(id)?.[1] ?? id;

const DIRS = ['up', 'left', 'right', 'down'] as const;
const sourceOf = (card: { sourceNote?: string; sourceSlide?: number; source?: { label?: string; title: string; page: number } }) =>
  card.sourceNote ?? (card.source ? `${card.source.label ?? card.source.title} · ${card.source.page}쪽` : card.sourceSlide ? `슬라이드 ${card.sourceSlide}` : '');

export function shelfItems(deck: Pick<ShelfDeck, 'cards' | 'written'>): ShelfItem[] {
  const choice: ShelfItem[] = deck.cards.map((card, i) => ({
    id: card.id, no: numberOf(card.id), kind: 'choice', order: i, topic: card.topic, question: card.question, passage: card.passage,
    answers: DIRS.map(dir => ({ dir, text: card.answers[dir], correct: card.correct === dir })),
    explanation: card.explanation, criteria: [], source: sourceOf(card), figure: card.figure,
  }));
  const written: ShelfItem[] = deck.written.map((q, i) => ({
    id: q.id, no: numberOf(q.id), kind: 'written', order: deck.cards.length + i, topic: q.topic, question: q.question, passage: q.passage,
    answers: [], explanation: q.modelAnswer, criteria: q.criteria, source: q.sourceNote ?? '',
  }));
  return [...choice, ...written];
}

/** 메뉴 안의 덱을 '과학 › 생물 › 박상영T › 기본 개념'처럼 이름 붙여 펼친다(카드가 있는 덱만). */
export function shelfDecks(menu: SubjectGroup): ShelfDeck[] {
  const out: ShelfDeck[] = [];
  const walk = (node: SubjectNode, trail: string[]) => {
    if (node.kind === 'group') { for (const child of node.children) walk(child, node.id === menu.id ? trail : [...trail, node.name]); return; }
    const written = node.writtenQuestions ?? [];
    if (node.cards.length || written.length) out.push({ id: node.id, label: [...trail, node.name].join(' › '), cards: node.cards, written });
  };
  walk(menu, []);
  return out;
}

export type ShelfSort = 'order' | 'number' | 'topic' | 'question' | 'answers' | 'missed';
export const SHELF_SORTS: { id: ShelfSort; label: string }[] = [
  { id: 'order', label: '덱 순서' }, { id: 'number', label: '번호순' }, { id: 'topic', label: '단원순' },
  { id: 'question', label: '질문 긴 순' }, { id: 'answers', label: '보기 긴 순' }, { id: 'missed', label: '이 기기에서 많이 틀린 순' },
];

const longestAnswer = (item: ShelfItem) => Math.max(0, ...item.answers.map(a => Array.from(a.text).length));
const byNumber = (a: ShelfItem, b: ShelfItem) => a.id.localeCompare(b.id, 'en', { numeric: true });

/** 단원 · 종류 · 검색어로 거르고 정렬한다. `missed`: 카드 id → 이 기기에서 틀린 횟수. */
export function arrangeShelf(items: ShelfItem[], opts: { sort: ShelfSort; topic?: string; kind?: 'all' | 'choice' | 'written'; query?: string; missed?: (id: string) => number }): ShelfItem[] {
  const query = (opts.query ?? '').trim().toLowerCase();
  const topics = [...new Set(items.map(item => item.topic))];
  const list = items.filter(item =>
    (!opts.topic || item.topic === opts.topic)
    && (!opts.kind || opts.kind === 'all' || item.kind === opts.kind)
    && (!query || [item.id, item.no, item.question, item.passage ?? '', item.explanation, ...item.answers.map(a => a.text)].some(text => text.toLowerCase().includes(query))));
  const missed = opts.missed ?? (() => 0);
  const compare: Record<ShelfSort, (a: ShelfItem, b: ShelfItem) => number> = {
    order: (a, b) => a.order - b.order,
    number: byNumber,
    topic: (a, b) => topics.indexOf(a.topic) - topics.indexOf(b.topic) || a.order - b.order,
    question: (a, b) => Array.from(b.question).length - Array.from(a.question).length || a.order - b.order,
    answers: (a, b) => longestAnswer(b) - longestAnswer(a) || a.order - b.order,
    missed: (a, b) => missed(b.id) - missed(a.id) || a.order - b.order,
  };
  return [...list].sort(compare[opts.sort]);
}
