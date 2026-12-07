// 개발자 모드 · 카드 진열장(7.12.0~): 지금 페이지 메뉴의 덱을 골라 카드를 4열로 늘어놓고, 위쪽 막대로 거르고 정렬한다.
// DB 카드(useLiveMenu)를 그대로 보여 주므로 학생이 보는 카드와 같다. 번호를 누르면 카드 id가 복사된다.
// 설정(≡) 버튼에서 비밀번호(lib/dev-mode.ts의 DEV_PIN)를 넣어야 열린다. 처음 화면에 안 섞이게 SettingsDock이 import()로 불러온다.
import { useEffect, useMemo, useRef, useState } from 'react';
import { arrangeShelf, lastDeck, saveDeck, SHELF_SORTS, shelfDecks, shelfItems, type ShelfSort } from '../../lib/dev-mode';
import { progressOf } from '../../lib/progress';
import { useLiveMenu } from './useLiveMenu';
import './dev-showcase.css';

const ARROW = { up: '↑', left: '←', right: '→', down: '↓' } as const;

export default function DevShowcase({ onClose }: { onClose: () => void }) {
  const menu = useLiveMenu();
  const decks = useMemo(() => shelfDecks(menu), [menu]);
  const [deckId, setDeckId] = useState(() => lastDeck() ?? '');
  const deck = decks.find(d => d.id === deckId) ?? decks[0];
  const items = useMemo(() => deck ? shelfItems(deck) : [], [deck]);
  const topics = useMemo(() => [...new Set(items.map(item => item.topic))], [items]);
  const hasWritten = items.some(item => item.kind === 'written');
  const [topic, setTopic] = useState('');
  const [kind, setKind] = useState<'all' | 'choice' | 'written'>('all');
  const [sort, setSort] = useState<ShelfSort>('order');
  const [query, setQuery] = useState('');
  const [showAnswer, setShowAnswer] = useState(true);
  const [showNote, setShowNote] = useState(false);
  const [toast, setToast] = useState('');
  const list = useMemo(() => arrangeShelf(items, { sort, topic: topics.includes(topic) ? topic : '', kind, query, missed: id => progressOf(id)?.wrong ?? 0 }),
    [items, sort, topic, topics, kind, query]);
  const closeButton = useRef<HTMLButtonElement>(null);
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => { closeButton.current?.focus(); }, []);
  useEffect(() => {
    // 열려 있는 동안 방향키 · Esc가 뒤의 카드나 메뉴를 움직이지 않게 막는다(입력 칸 타이핑은 그대로).
    const guard = (event: KeyboardEvent) => {
      if (event.key === 'Tab') return;
      if (event.key === 'Escape') { event.preventDefault(); onClose(); }
      event.stopImmediatePropagation();
    };
    window.addEventListener('keydown', guard, true);
    return () => window.removeEventListener('keydown', guard, true);
  }, [onClose]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 1600); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { grid.current?.scrollTo({ top: 0 }); }, [deck?.id, topic, kind, sort]);

  const chooseDeck = (id: string) => { setDeckId(id); saveDeck(id); setTopic(''); setKind('all'); };
  const copy = (id: string) => {
    const done = () => setToast(`${id} 복사했어요`);
    try { navigator.clipboard.writeText(id).then(done, () => setToast(id)); } catch { setToast(id); }
  };

  return <div className="dev-shelf" role="dialog" aria-modal="true" aria-label="카드 진열장">
    <header className="dev-shelf-bar">
      <div className="dev-shelf-title">
        <strong>카드 진열장</strong>
        <small>{list.length === items.length ? `${items.length}장` : `${list.length} / ${items.length}장`}</small>
        <button ref={closeButton} type="button" className="dev-shelf-close" onClick={onClose}>닫기</button>
      </div>
      <div className="dev-shelf-controls">
        <label className="dev-field dev-field-deck"><span>덱</span>
          <select value={deck?.id ?? ''} onChange={event => chooseDeck(event.target.value)}>
            {decks.map(d => <option key={d.id} value={d.id}>{d.label} ({d.cards.length + d.written.length})</option>)}
          </select>
        </label>
        <label className="dev-field"><span>단원</span>
          <select value={topics.includes(topic) ? topic : ''} onChange={event => setTopic(event.target.value)}>
            <option value="">전체 ({topics.length}단원)</option>
            {topics.map(t => <option key={t} value={t}>{t} ({items.filter(item => item.topic === t).length})</option>)}
          </select>
        </label>
        {hasWritten && <label className="dev-field"><span>종류</span>
          <select value={kind} onChange={event => setKind(event.target.value as typeof kind)}>
            <option value="all">전체</option><option value="choice">객관식</option><option value="written">서술형</option>
          </select>
        </label>}
        <label className="dev-field"><span>정렬</span>
          <select value={sort} onChange={event => setSort(event.target.value as ShelfSort)}>
            {SHELF_SORTS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </label>
        <label className="dev-field dev-field-search"><span>찾기</span>
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="번호 · 낱말" />
        </label>
        <div className="dev-toggles">
          <button type="button" aria-pressed={showAnswer} onClick={() => setShowAnswer(v => !v)}>정답</button>
          <button type="button" aria-pressed={showNote} onClick={() => setShowNote(v => !v)}>해설</button>
        </div>
      </div>
    </header>
    <div className="dev-shelf-grid" ref={grid}>
      {list.map(item => {
        const missed = progressOf(item.id)?.wrong ?? 0;
        return <article key={item.id} className={`dev-tile${item.kind === 'written' ? ' is-written' : ''}`}>
          <div className="dev-tile-head">
            <button type="button" className="dev-no" onClick={() => copy(item.id)} title={`${item.id} 복사`}>{item.no}</button>
            <span className="dev-topic">{item.topic}</span>
            {item.kind === 'written' && <span className="dev-badge">서술형</span>}
            {missed > 0 && <span className="dev-badge is-missed" title="이 기기에서 틀린 횟수">✗{missed}</span>}
          </div>
          {item.figure && <img className="dev-figure" src={item.figure.src} alt={item.figure.alt} loading="lazy" />}
          {item.passage && <p className="dev-passage">{item.passage}</p>}
          <p className="dev-question">{item.question}</p>
          {item.answers.length > 0 && <ol className="dev-answers">
            {item.answers.map(a => <li key={a.dir} className={showAnswer && a.correct ? 'is-correct' : ''}><b aria-hidden="true">{ARROW[a.dir]}</b><span>{a.text}</span></li>)}
          </ol>}
          {(showNote || (item.kind === 'written' && showAnswer)) && <div className="dev-note">
            <p>{item.explanation}</p>
            {item.criteria.length > 0 && <ul>{item.criteria.map(c => <li key={c}>{c}</li>)}</ul>}
          </div>}
          {showNote && item.source && <p className="dev-source">{item.source}</p>}
        </article>;
      })}
      {!list.length && <p className="dev-empty">{decks.length ? '맞는 카드가 없어요.' : '카드를 불러오는 중이에요.'}</p>}
    </div>
    {toast && <div className="dev-toast" role="status">{toast}</div>}
  </div>;
}
