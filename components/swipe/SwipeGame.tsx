import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { swipeCards, type Direction, type SwipeCard } from '../../data/swipe-cards';
import { answerView, onAnswerViewChange } from '../../lib/answer-view';
import { arrows, directionOf, directions, isTyping, keyDirections, SWIPE_DISTANCE } from '../../lib/directions';
import { playResult, playSwipe } from '../../lib/sound';
import { recordResult } from '../../lib/progress';
import { recordStreak } from '../../lib/best-streak';
import { IDLE_MS, LEAVE_CHANCE, newTracker, scareForAnswer, triggerCustomScare, triggerScare } from '../../lib/jumpscare';
import { customScareForAnswer, newCustomTracker } from '../../lib/custom-scares';
import { getTheme } from '../../lib/theme';
import { answerCard, getStats, newGame, type AnswerChoice, type Attempt } from '../../lib/swipe-game';
import LaminatedCard from './LaminatedCard';
import StreakFlame, { FlameSvg, flameStyle } from './StreakFlame';
import { modalOpen } from './MenuCard';
import { PassageText, passageLabels } from './Passage';
import QuestionText from './QuestionText';

// 7.5.0~: 보기는 100자까지 된다. 길수록 글자를 줄이고, 위 · 아래 보기는 양옆 칸까지 넓게 쓴다(app/swipe.css).
const answerLength = (text: string) => text.length > 56 ? 'long' : text.length > 26 ? 'medium' : undefined;

type Offset = { x: number; y: number };
type Flight = { card: SwipeCard; direction: Direction; id: number; from: Offset };
const FLIGHT_MS = 380;
const OPPOSITE: Record<Direction, Direction> = { up: 'down', down: 'up', left: 'right', right: 'left' };
const verdictOf = (a: Attempt) => a.direction === 'unknown' ? '모름 · 다시 나와요' : a.correct ? '정답' : `오답 · 정답은 ${a.card.answers[a.card.correct]}`;
const toneOf = (a: Attempt) => a.direction === 'unknown' ? 'unknown' : a.correct ? 'correct' : 'wrong';

/** 베타 · 해설 카드: the back of the answered card, laid on top of the deck. */
function BackFace({ attempt }: { attempt: Attempt }) {
  const c = attempt.card;
  return <>
    <div className="back-top"><span className="swipe-result-icon" aria-hidden="true">{attempt.direction === 'unknown' ? '?' : attempt.correct ? '✓' : '✕'}</span><strong>{verdictOf(attempt)}</strong></div>
    <div className="back-body">
      <p className="back-question">{c.subject ? `${c.subject} · ` : ''}<QuestionText text={c.question} /></p>
      <p className="back-explanation">{c.explanation}</p>
      {c.sourceNote && <p className="back-source">{c.sourceNote}</p>}
      {c.sourceSlide && <p className="back-source">황윤환T · 슬라이드 {c.sourceSlide}</p>}
      {c.source && <p className="back-source">{c.source.teacher && `${c.source.teacher} · `}{c.source.label ?? c.source.title.split('_')[0]} · PDF {c.source.page}쪽</p>}
    </div>
    <p className="back-hint">아무 방향으로 넘기면 다음 카드</p>
  </>;
}

/** 나가기(7.9.1~): 오른쪽 위 빨간 네온 버튼 → "진짜요? 진짜 나가신다구요?" 확인창. 카드를 끌어 놓는 점선 칸은 없앴다
 *  (아래로 넘길 때 손가락이 그 칸에 떨어져서 문제를 풀다 튕겨 나가곤 했다). */
function ExitConfirm({ streak, best, mastered, total, attempts, onStay, onLeave }: { streak: number; best: number; mastered: number; total: number; attempts: number; onStay: () => void; onLeave: () => void }) {
  const stay = useRef<HTMLButtonElement>(null);
  useEffect(() => { stay.current?.focus(); }, []);
  const note = streak ? `연속 정답 ${streak}개, 여기서 끊겨요.` : attempts ? `이번 판 ${mastered} / ${total}장 맞혔어요.` : '아직 한 문제도 안 풀었어요.';
  // body에 바로 띄운다: 문제 화면(main) 밖에 있는 가호 · 설정 버튼보다 위에 덮이게.
  return createPortal(<div className="exit-confirm" onPointerDown={event => { if (event.target === event.currentTarget) onStay(); }}>
    <section className="exit-confirm-box glass" role="alertdialog" aria-modal="true" aria-labelledby="exit-confirm-title" aria-describedby="exit-confirm-note">
      <div className={`exit-confirm-streak ${streak ? 'is-lit' : 'is-cool'}`} style={flameStyle(streak)} aria-label={`연속 정답 ${streak}회`}>
        <FlameSvg /><strong>{streak}</strong><span>연속 정답{best > streak ? ` · 이번 판 최고 ${best}` : ''}</span>
      </div>
      <h2 id="exit-confirm-title">진짜요? 진짜 나가신다구요?</h2>
      <p id="exit-confirm-note">{note}</p>
      <div className="exit-confirm-actions">
        <button ref={stay} type="button" className="exit-stay" onClick={onStay}>계속 풀래요</button>
        <button type="button" className="exit-leave" onClick={onLeave}>나갈래요</button>
      </div>
    </section>
  </div>, document.body);
}

/** 문제 화면은 스크롤 없이 한 화면에 다 들어간다(5.0.0~): 보드가 남는 높이에 맞춰 작아진다(--fit, 카드 크기 설정보다 크지 않게). */
const MIN_FIT = 0.55;

export default function SwipeGame({ cards = swipeCards, deckName = '샘플 덱', deckId, onBack, backLabel = '← 과목', figurePanel }: { cards?: SwipeCard[]; deckName?: string; deckId?: string; onBack?: () => void; backLabel?: string; figurePanel?: boolean }) {
  const [game, setGame] = useState(() => newGame(cards));
  const gameRef = useRef(game);
  const scares = useRef(newTracker());
  const customScares = useRef(newCustomTracker());
  const idleShown = useRef(false);
  const deck = useRef({ deckId, deckName, onBack });
  deck.current = { deckId, deckName, onBack };
  const started = useRef(performance.now());
  const [flight, setFlight] = useState<Flight | null>(null);
  const [drag, setDrag] = useState<Offset>({ x: 0, y: 0 });
  const dragRef = useRef<Offset>({ x: 0, y: 0 });
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const flightTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // 나가기(7.9.1~): 판이 끝났으면 바로 나가고, 푸는 중이면 확인창을 띄운다. Esc도 같은 길.
  const exitRef = useRef<HTMLButtonElement>(null);
  const [confirmExit, setConfirmExit] = useState(false);
  const confirmRef = useRef(false);
  confirmRef.current = confirmExit;
  const [round, setRound] = useState(0); // 한 판 더 → 나가기 네온이 다시 켜진다
  const mainRef = useRef<HTMLElement>(null);
  const boardRef = useRef<HTMLElement>(null);
  const card = game.queue[0];
  const last = game.attempts.at(-1);
  const stats = getStats(game);
  const finished = !card;
  const distance = Math.hypot(drag.x, drag.y);
  const activeDirection = distance > 18 ? directionOf(drag.x, drag.y) : null;
  // 답 보기 = 가리고 밀기: answers stay blurred until pulled toward (or picked once with a key or tap); a ring fills to confirm.
  const [view, setView] = useState(answerView);
  useEffect(() => onAnswerViewChange(next => { setView(next); setPeek(null); }), []);
  const hidden = view === 'hidden';
  // 해설 카드: after an answer, the card's back comes in from the opposite side and lies on top of the deck.
  // Throw it any way (swipe, arrow, Space/Enter, or any answer button) to reach the next card.
  const [back, setBack] = useState<{ id: number; from: Direction } | null>(null);
  const backRef = useRef(back);
  backRef.current = back;
  const [backDrag, setBackDrag] = useState<Offset>({ x: 0, y: 0 });
  const backDragRef = useRef<Offset>({ x: 0, y: 0 });
  const backPointer = useRef<{ id: number; x: number; y: number; lastY: number; mode: 'scroll' | 'drag' | null } | null>(null);
  const [thrown, setThrown] = useState<{ id: number; dir: Direction; from: Offset; attempt: Attempt } | null>(null);
  const thrownTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const moveBack = (offset: Offset) => { backDragRef.current = offset; setBackDrag(offset); };
  const throwBack = useCallback((dir: Direction) => {
    const attempt = gameRef.current.attempts.at(-1);
    if (!backRef.current || !attempt) return;
    const now = performance.now();
    setThrown({ id: now, dir, from: backDragRef.current, attempt });
    clearTimeout(thrownTimer.current);
    thrownTimer.current = setTimeout(() => setThrown(null), FLIGHT_MS);
    backRef.current = null;
    setBack(null);
    backPointer.current = null;
    moveBack({ x: 0, y: 0 });
    playSwipe(dir);
    started.current = now; // reading the explanation does not count toward the next answer's time
  }, []);
  const [peek, setPeek] = useState<Direction | null>(null);
  const peekRef = useRef<Direction | null>(null);
  peekRef.current = peek;
  const revealed = activeDirection ?? (hidden ? peek : null);
  const pull = activeDirection ? Math.min(distance / SWIPE_DISTANCE, 1) : peek ? 1 : 0;

  const moveCard = (offset: Offset) => { dragRef.current = offset; setDrag(offset); };

  const choose = useCallback((direction: AnswerChoice) => {
    if (backRef.current) { throwBack(direction === 'unknown' ? 'down' : direction); return; }
    const current = gameRef.current;
    if (!current.queue.length) return;
    const now = performance.now();
    const flyTo = direction === 'unknown' ? 'down' : direction;
    setFlight({ card: current.queue[0], direction: flyTo, id: now, from: dragRef.current });
    clearTimeout(flightTimer.current);
    flightTimer.current = setTimeout(() => setFlight(null), FLIGHT_MS);
    const next = answerCard(current, direction, (now - started.current) / 1000);
    const answered = next.attempts[next.attempts.length - 1];
    recordResult(answered.card.id, direction === 'unknown' ? 'u' : answered.correct ? 'c' : 'w');
    const event = { correct: answered.correct, unknown: direction === 'unknown', seconds: answered.seconds,
      streakBefore: current.streak, streakAfter: next.streak, astronomy: Boolean(deck.current.deckId?.startsWith('astronomy')) };
    // 다른 화면(롯데 네온 등)이 정답 · 오답에 반응할 수 있게 알린다.
    window.dispatchEvent(new CustomEvent('johamin:answer', { detail: { ...event, topic: answered.card.topic, deckId: deck.current.deckId } }));
    const theme = getTheme();
    if (theme.scares) {
      const judged = scareForAnswer(scares.current, event);
      scares.current = judged.tracker;
      if (judged.scare) triggerScare(judged.scare);
    } else if (theme.customScares.length) {
      // A custom blessing's own scares, checked in the order the person listed them.
      const judged = customScareForAnswer(customScares.current, theme.customScares, event);
      customScares.current = judged.tracker;
      const rule = theme.customScares.find(r => r.id === judged.rule);
      if (rule) triggerCustomScare(rule);
    }
    if (deck.current.onBack) recordStreak(deck.current.deckName.split(' · ')[0], next.streak);
    playSwipe(flyTo);
    if (direction !== 'unknown') playResult(next.attempts[next.attempts.length - 1].correct);
    gameRef.current = next;
    setGame(next);
    started.current = now;
    pointer.current = null;
    setPeek(null);
    moveCard({ x: 0, y: 0 });
    if (next.queue.length) { const b = { id: now, from: OPPOSITE[flyTo] }; backRef.current = b; setBack(b); }
  }, [throwBack]);
  /** In 가리고 밀기, the first press of a direction only brings its answer into focus; the same direction again (or Enter) answers. */
  const pick = useCallback((direction: Direction) => {
    if (backRef.current) { throwBack(direction); return; }
    if (answerView() === 'hidden' && peekRef.current !== direction) { setPeek(direction); return; }
    choose(direction);
  }, [choose, throwBack]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (modalOpen()) return; // 설정 · 업데이트 기록 같은 창이 열려 있으면 카드는 그대로
      if (backRef.current && !isTyping(event)) {
        const dir = keyDirections[event.key] ?? (event.code === 'Space' || event.key === 'Enter' ? 'up' : null);
        if (!dir || (event.key === 'Enter' && event.target instanceof HTMLButtonElement)) return;
        event.preventDefault();
        if (!event.repeat) throwBack(dir);
        return;
      }
      if (event.key === 'Enter' && peekRef.current && !isTyping(event) && !(event.target instanceof HTMLButtonElement) && gameRef.current.queue.length) {
        event.preventDefault();
        if (!event.repeat) choose(peekRef.current);
        return;
      }
      const direction = keyDirections[event.key];
      if (!direction || isTyping(event) || !gameRef.current.queue.length) return;
      event.preventDefault();
      if (event.repeat) return;
      pick(direction);
    };
    window.addEventListener('keydown', handleKey);
    return () => { window.removeEventListener('keydown', handleKey); clearTimeout(flightTimer.current); clearTimeout(thrownTimer.current); };
  }, [choose, pick, throwBack]);

  // 9: five minutes on one card. 10: leaving a game in progress.
  const cardKey = card ? `${card.id}-${game.attempts.length}` : '';
  useEffect(() => {
    if (!cardKey) return;
    const theme = getTheme();
    const idleRule = theme.scares ? null : theme.customScares.find(r => r.trigger === 'idle');
    if (!theme.scares && !idleRule) return;
    const timer = setTimeout(() => {
      if (theme.scares) idleShown.current = triggerScare('idle', true);
      else if (idleRule && Math.random() < idleRule.chance / 100) idleShown.current = triggerCustomScare(idleRule, true);
    }, idleRule ? idleRule.n * 60 * 1000 : IDLE_MS);
    return () => clearTimeout(timer);
  }, [cardKey]);
  useEffect(() => () => {
    const left = gameRef.current;
    if (idleShown.current || left.attempts.length === 0 || left.queue.length === 0) return;
    const theme = getTheme();
    if (theme.scares) { if (Math.random() < LEAVE_CHANCE) triggerScare('leave'); return; }
    const leaveRule = theme.customScares.find(r => r.trigger === 'leave');
    if (leaveRule && Math.random() < leaveRule.chance / 100) triggerCustomScare(leaveRule);
  }, []);

  const restart = () => {
    scares.current = newTracker();
    customScares.current = newCustomTracker();
    const next = newGame(cards);
    gameRef.current = next;
    setGame(next);
    setFlight(null);
    setPeek(null);
    pointer.current = null;
    moveCard({ x: 0, y: 0 });
    clearTimeout(flightTimer.current);
    started.current = performance.now();
    setRound(r => r + 1);
  };
  const askExit = useCallback(() => {
    const leave = deck.current.onBack;
    if (!leave) return;
    if (!gameRef.current.queue.length) { leave(); return; }
    pointer.current = null;
    backPointer.current = null;
    dragRef.current = { x: 0, y: 0 };
    setDrag({ x: 0, y: 0 });
    backDragRef.current = { x: 0, y: 0 };
    setBackDrag({ x: 0, y: 0 });
    setConfirmExit(true);
  }, []);
  const stayHere = useCallback(() => {
    setConfirmExit(false);
    requestAnimationFrame(() => exitRef.current?.focus({ preventScroll: true }));
  }, []);
  // Esc: 확인창이 떠 있으면 닫고(계속 풀기), 아니면 확인창을 띄운다. 과목 메뉴 · 학습 메뉴의 Esc(뒤로)보다 먼저 받는다.
  const canLeave = Boolean(onBack);
  useEffect(() => {
    if (!canLeave) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (!confirmRef.current && modalOpen()) return; // 설정 · 업데이트 기록 같은 다른 창은 스스로 닫는다
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.repeat) return;
      if (confirmRef.current) stayHere(); else askExit();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [canLeave, askExit, stayHere]);
  const press = (event: PointerEvent<HTMLElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent<HTMLElement>) => {
    if (!pointer.current || event.pointerId !== pointer.current.id) return;
    moveCard({ x: event.clientX - pointer.current.x, y: event.clientY - pointer.current.y });
  };
  const release = (event: PointerEvent<HTMLElement>) => {
    if (!pointer.current || event.pointerId !== pointer.current.id) return;
    const x = event.clientX - pointer.current.x, y = event.clientY - pointer.current.y;
    pointer.current = null;
    if (Math.hypot(x, y) >= SWIPE_DISTANCE) { dragRef.current = { x, y }; choose(directionOf(x, y)); }
    else moveCard({ x: 0, y: 0 });
  };
  const cancel = () => { pointer.current = null; moveCard({ x: 0, y: 0 }); };
  // 해설 카드 끌기(7.14.1~): 해설 글 칸이 브라우저 세로 스크롤(touch-action: pan-y)을 쥐고 있어서 패드에서 위 · 아래로
  // 넘기면 pointercancel이 나고 카드가 제자리로 돌아왔다. 이제 글 칸도 손가락을 놓지 않고, 처음 세로로 끈 쪽에
  // 남은 글이 있으면 그 손짓 동안은 글만 굴리고(scroll), 아니면 카드를 끈다(drag).
  const backDown = (event: PointerEvent<HTMLElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    backPointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, lastY: event.clientY, mode: null };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const backMove = (event: PointerEvent<HTMLElement>) => {
    const b = backPointer.current;
    if (!b || b.id !== event.pointerId) return;
    const x = event.clientX - b.x, y = event.clientY - b.y;
    if (!b.mode) {
      if (Math.hypot(x, y) < 8) return;
      const body = event.currentTarget.querySelector<HTMLElement>('.back-body');
      const room = body ? (y < 0 ? body.scrollHeight - body.clientHeight - body.scrollTop : body.scrollTop) : 0;
      b.mode = Math.abs(y) > Math.abs(x) && room > 1 ? 'scroll' : 'drag';
    }
    if (b.mode === 'scroll') {
      const body = event.currentTarget.querySelector<HTMLElement>('.back-body');
      if (body) body.scrollTop -= event.clientY - b.lastY;
      b.lastY = event.clientY;
      return;
    }
    moveBack({ x, y });
  };
  const backUp = (event: PointerEvent<HTMLElement>) => {
    const b = backPointer.current;
    if (!b || b.id !== event.pointerId) return;
    backPointer.current = null;
    if (b.mode === 'scroll') return;
    const x = event.clientX - b.x, y = event.clientY - b.y;
    if (Math.hypot(x, y) >= SWIPE_DISTANCE) { backDragRef.current = { x, y }; throwBack(directionOf(x, y)); } else moveBack({ x: 0, y: 0 });
  };
  const backCancel = () => { backPointer.current = null; moveBack({ x: 0, y: 0 }); };

  // 문제 화면 동안 <html>에 in-game을 붙여 페이지 스크롤을 잠그고(정보 · 실습 화면은 해당 없음), 위쪽 막대 자리를 바꾼다.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('in-game');
    return () => root.classList.remove('in-game');
  }, []);
  // 보드를 남는 높이에 맞춘다: (화면 아래 - 보드 위 - 아래 여백) ÷ 보드 본래 높이.
  const fitBoard = useCallback(() => {
    const main = mainRef.current, board = boardRef.current;
    if (!main || !board) return;
    const zoom = parseFloat(getComputedStyle(board).zoom || '1') || 1;
    const natural = board.getBoundingClientRect().height / zoom;
    // 보드는 남는 칸 가운데에 놓이므로(margin auto), 위 기준은 보드 자신이 아니라 바로 위 요소(진행 막대 · 지문)의 아래쪽이다.
    const above = board.previousElementSibling?.getBoundingClientRect().bottom ?? main.getBoundingClientRect().top;
    const below = parseFloat(getComputedStyle(main).paddingBottom || '0') + 8;
    const room = window.innerHeight - above - 8 - below;
    if (natural > 0) main.style.setProperty('--fit', String(Math.max(MIN_FIT, room / natural).toFixed(3)));
  }, []);
  useLayoutEffect(() => {
    fitBoard();
    window.addEventListener('resize', fitBoard);
    return () => window.removeEventListener('resize', fitBoard);
  }, [fitBoard, card?.id, card?.passage, back === null, finished]);

  const verdict = !last ? '' : last.direction === 'unknown' ? '모름 · 다시 나와요' : last.correct ? '정답' : `오답 · 정답은 ${last.card.answers[last.card.correct]}`;
  const tone = !last ? 'is-idle' : last.direction === 'unknown' ? 'is-unknown' : last.correct ? 'is-correct' : 'is-wrong';

  // 그림 카드: while the explanation card is up, the figure of the card just answered stays in the panel.
  const figureCard = back && last ? last.card : card;
  // 해설 카드가 떠 있는 동안 지문 칸은 방금 푼 카드의 지문을 그대로 보여 준다(다음 카드 지문이 미리 바뀌지 않게).
  const readingCard = back && last ? last.card : card;
  // 지문 세트(5.0.0~): 가로 화면에서는 지문을 오른쪽 칸에 띄운다. 같은 지문이면 카드를 넘겨도 지문 칸은 그대로 있다.
  const sidePassage = figurePanel && readingCard?.passage && !readingCard.figure ? readingCard.passage : '';
  const setCards = sidePassage ? cards.filter(c => c.passage === sidePassage) : [];
  const setIndex = setCards.findIndex(c => c.id === readingCard?.id) + 1;
  const panelKind = cards.some(c => c.figure) ? '그림' : '지문';
  return <main ref={mainRef} className={`swipe-app is-locked ${onBack ? 'swipe-study has-exit' : ''} ${figurePanel ? 'has-figures' : ''}`}>
    <StreakFlame streak={game.streak} />
    {/* 나가기(7.9.1~): 오른쪽 위. 들어오면 빨간 네온으로 번쩍 켜졌다가 3초 뒤 픽 꺼져서 어둡게 남는다(app/swipe.css). */}
    {onBack && <button ref={exitRef} key={`exit-${round}`} type="button" className="swipe-exit" onClick={askExit} aria-haspopup="dialog" aria-label={`나가기 (${backLabel.replace(/^←\s*/, '')})`}><span>나가기</span></button>}
    <div className={`swipe-game ${readingCard?.passage && !sidePassage ? 'has-passage' : ''} ${finished ? 'is-finished' : ''}`}>
      <div className="swipe-main">
      {/* 5.0.0~: 문제 화면에는 제목 · 과목 이름 · 돌아가기 버튼 없이 진행 막대만(과목 이름은 화면 읽기용으로만). */}
      <div className="swipe-deck-bar glass">
        <strong className="visually-hidden">{deckName}</strong>
        <div className="deck-progress">
          <div className="swipe-progress"><i style={{ width: `${cards.length ? game.mastered.length / cards.length * 100 : 0}%` }} /></div>
          <span className="swipe-progress-row">{game.mastered.length} / {cards.length}</span>
        </div>
      </div>
      {readingCard?.passage && !sidePassage && (() => { const l = passageLabels(readingCard.passage, 'solve'); return <details key={readingCard.id} open className={`swipe-reading glass ${l.lang === 'ko' ? 'is-korean' : ''}`} onKeyDown={e => { if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.stopPropagation(); }}><summary>{l.summary}</summary>{l.hint && <small>{l.hint}</small>}<p lang={l.lang} tabIndex={0} aria-label={l.label}><PassageText text={readingCard.passage} /></p></details>; })()}
      {!figurePanel && card?.figure && !back && <p className="figure-missing glass" role="note">이 문제는 그림이 있어요. 화면을 가로로 돌리면 그림 카드가 보여요.</p>}
      {finished ? <section className="swipe-complete glass" aria-label="최종 결과">
        <h2>깔끔하게 털었다!</h2>
        <p>{cards.length}장 완료 · 총 {game.attempts.length}번 선택</p>
        <div className="swipe-final-stats">
          <div><strong>{stats.accuracy}<small>%</small></strong><span>정답률</span></div>
          <div><strong>{stats.average.toFixed(1)}<small>초</small></strong><span>평균 반응</span></div>
          <div><strong>{game.bestStreak}</strong><span>최고 연속</span></div>
        </div>
        <button type="button" className="swipe-restart" onClick={restart}>한 판 더</button>
      </section>
      : <section ref={boardRef} className={`swipe-board ${hidden ? 'answers-hidden' : ''} ${revealed ? 'is-pulling' : ''} ${back ? 'has-back' : ''}`} aria-label="방향을 선택해 답하기" style={{ '--pull': pull.toFixed(3) } as CSSProperties}>
        {directions.map(direction => <button type="button" key={direction} className={`swipe-option glass swipe-option-${direction} ${activeDirection === direction ? 'is-active' : ''} ${revealed === direction ? 'is-revealed' : ''}`} data-length={answerLength(card.answers[direction])} onClick={() => pick(direction)} aria-label={`${arrows[direction]} ${card.answers[direction]}`}><kbd>{arrows[direction]}</kbd><span>{card.answers[direction]}</span>{hidden && peek === direction && !activeDirection && <small className="peek-hint">한 번 더 · Enter</small>}</button>)}
        <div className="swipe-stack">
          {game.queue.length > 2 && <div className="swipe-under swipe-under-two" />}
          {game.queue.length > 1 && <div className="swipe-under swipe-under-one" />}
          <LaminatedCard key={`${card.id}-${game.attempts.length}`} className={`is-current ${pointer.current ? 'is-dragging' : ''}`}
            style={{ '--tx': `calc(${drag.x}px / var(--board-zoom, 1))`, '--ty': `calc(${drag.y}px / var(--board-zoom, 1))`, '--rot': `${drag.x / 22}deg` } as CSSProperties}
            topic={card.topic} subject={card.subject} question={card.question}
            onPointerDown={press} onPointerMove={move} onPointerUp={release} onPointerCancel={cancel}>
            {/* The sticker shows only while dragging; a key or tap preview shows its hint on the answer instead (so the card face stays clear). */}
            {activeDirection && <div className={`swipe-drag-label ${distance >= SWIPE_DISTANCE ? 'is-ready' : ''}`}>{arrows[activeDirection]} {card.answers[activeDirection]}{hidden && <small>{distance >= SWIPE_DISTANCE ? '놓으면 선택' : '더 밀면 선택'}</small>}</div>}
          </LaminatedCard>
          {/* Each layer gets its own key prefix: the answer's flight and its back card share a timestamp, and a
              duplicate key made React leave finished cards (with their blur animations) in the DOM. */}
          {flight && <LaminatedCard key={`flight-${flight.id}`} aria-hidden="true" className={`swipe-flying fly-${flight.direction}`}
            style={{ '--fx': `calc(${flight.from.x}px / var(--board-zoom, 1))`, '--fy': `calc(${flight.from.y}px / var(--board-zoom, 1))`, '--fr': `${flight.from.x / 22}deg` } as CSSProperties}
            topic={flight.card.topic} subject={flight.card.subject} question={flight.card.question} />}
          {back && last && <article key={`back-${back.id}`} className={`swipe-card swipe-back from-${back.from} back-${toneOf(last)} ${backPointer.current ? 'is-dragging' : ''}`} aria-label="해설 카드"
            style={{ '--tx': `calc(${backDrag.x}px / var(--board-zoom, 1))`, '--ty': `calc(${backDrag.y}px / var(--board-zoom, 1))`, '--rot': `${backDrag.x / 22}deg` } as CSSProperties}
            onPointerDown={backDown} onPointerMove={backMove} onPointerUp={backUp} onPointerCancel={backCancel}>
            <BackFace attempt={last} />
          </article>}
          {thrown && <article key={`thrown-${thrown.id}`} aria-hidden="true" className={`swipe-card swipe-back back-${toneOf(thrown.attempt)} swipe-flying fly-${thrown.dir}`}
            style={{ '--fx': `calc(${thrown.from.x}px / var(--board-zoom, 1))`, '--fy': `calc(${thrown.from.y}px / var(--board-zoom, 1))`, '--fr': `${thrown.from.x / 22}deg` } as CSSProperties}>
            <BackFace attempt={thrown.attempt} />
          </article>}
        </div>
      </section>}
      </div>
      <section className={`swipe-feedback glass ${tone}`} aria-label="결과창" aria-live="polite" aria-atomic="true">
        {last && <div className="swipe-feedback-face" key={game.attempts.length}>
          <div className="swipe-feedback-top"><span className="swipe-result-icon" aria-hidden="true">{last.direction === 'unknown' ? '?' : last.correct ? '✓' : '✕'}</span><strong>{verdict}</strong></div>
          <p className="swipe-previous">{last.card.subject ? `${last.card.subject} · ` : ''}{last.card.question}</p>
          <p className="swipe-explanation">{last.card.explanation}</p>
          {last.card.sourceNote && <div className="swipe-source">{last.card.sourceNote}</div>}
          {last.card.sourceSlide && <div className="swipe-source">황윤환T · 슬라이드 {last.card.sourceSlide}</div>}
          {last.card.source && <div className="swipe-source">{last.card.source.teacher && `${last.card.source.teacher} · `}<a href={last.card.source.url} target="_blank" rel="noreferrer">{last.card.source.label ?? last.card.source.title.split('_')[0]} · PDF {last.card.source.page}쪽 ↗</a></div>}
        </div>}
      </section>
    </div>
    {figurePanel && !finished && <aside className="figure-panel" aria-label={panelKind}>
      <div className="figure-slot" aria-hidden={Boolean(figureCard?.figure || sidePassage)}><span>{panelKind} 문제가 나오면<br />여기로 {panelKind === '그림' ? '그림 카드가' : '지문이'} 올라와요</span></div>
      {figureCard?.figure && <figure key={figureCard.id} className="figure-card">
        {/* Relative to the page, like the 황윤환T exam figures, so it works under the site's base path and offline. */}
        <img src={figureCard.figure.src} alt={figureCard.figure.alt} draggable={false} />
        <figcaption>그림 · {figureCard.source?.teacher ? `${figureCard.source.teacher} ` : ''}{figureCard.source ? `${figureCard.source.page}쪽` : ''}</figcaption>
      </figure>}
      {sidePassage && <article key={sidePassage} className="passage-card glass" lang="ko" aria-label="문제 지문">
        <header><b>지문</b></header>
        <p><PassageText text={sidePassage} /></p>
        <footer>{setCards.length > 1 && <b>이 지문 문제 {Math.max(setIndex, 1)} / {setCards.length}</b>}<span>{readingCard?.sourceNote}</span></footer>
      </article>}
    </aside>}
    {confirmExit && onBack && <ExitConfirm streak={game.streak} best={game.bestStreak} mastered={game.mastered.length} total={cards.length} attempts={game.attempts.length} onStay={stayHere} onLeave={onBack} />}
  </main>;
}
