import { isHwangExam } from '../../data/hwang-exam';
import { isShortQuestion } from '../../data/study-practice';
import ChemistryLab from './ChemistryLab';
import ObservationLab from './ObservationLab';
import OpticsLab from './OpticsLab';
import PolarizationLab from './PolarizationLab';
import StructureLab from './StructureLab';
import OrbitalLab from './OrbitalLab';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { SubjectDeck } from '../../data/swipe-subjects';
import { labsOf, type LabKind } from '../../lib/labs';
import type { SwipeCard } from '../../data/swipe-cards';
import { missedCards, seenCount } from '../../lib/progress';
import SwipeGame from './SwipeGame';
import ParkStudy from './ParkStudy';
import WrittenPractice, { blankWritten, type WrittenState } from './WrittenPractice';
import CardHand, { type HandCard } from './CardHand';
import ConceptReader from './ConceptReader';
import { conceptsFor } from '../../data/study-concepts';
import { usePortrait } from '../../lib/figure-mode';
import RotateNotice from './RotateNotice';
import TextbookNotice from './TextbookNotice';
import DnaLab from './DnaLab';
import { isEnglishWordCard } from '../../data/english-words';

export default function SubjectStudy({ deck, onBack }: { deck: SubjectDeck; onBack: () => void }) {
  // 7.10.0~ 원문 준비 안내(textNotice): 덱에 들어올 때 먼저 띄우고, 닫은 뒤에야 가로 안내가 나온다.
  const [textReady, setTextReady] = useState(!deck.textNotice);
  const notice = !textReady && <TextbookNotice deckName={deck.name} onContinue={() => setTextReady(true)} />;
  // 박상영T has its own card-style menus (see ParkStudy).
  if (deck.id === 'biology-park') return <ParkStudy deck={deck} onBack={onBack} />;
  if (deck.figures || deck.passages) return <><FigureStudy deck={deck} onBack={onBack} blocked={!textReady} />{notice}</>;
  return <><GeneralStudy deck={deck} onBack={onBack} />{notice}</>;
}

/** A deck with 그림 카드 or 지문 세트: asks to rotate on an upright phone; upright, those cards are left out. */
function FigureStudy({ deck, onBack, blocked }: { deck: SubjectDeck; onBack: () => void; blocked?: boolean }) {
  const portrait = usePortrait();
  const [upright, setUpright] = useState(false);
  const shown = useMemo(() => portrait ? { ...deck, cards: deck.cards.filter(card => !card.figure && !(deck.passages && card.passage)) } : deck, [deck, portrait]);
  return <>
    <GeneralStudy deck={shown} onBack={onBack} figurePanel={!portrait} />
    {portrait && !upright && !blocked && <RotateNotice deckName={deck.name} kind={deck.figures ? '그림' : '지문'} onContinue={() => setUpright(true)} />}
  </>;
}

function GeneralStudy({ deck, onBack, figurePanel }: { deck: SubjectDeck; onBack: () => void; figurePanel?: boolean }) {
  const [mode, setMode] = useState<'menu' | 'concept' | 'problems' | 'choice' | 'missed' | 'written' | 'short' | 'practice' | 'words' | 'word-game'>('menu');
  const [wordList, setWordList] = useState<{ name: string; cards: SwipeCard[] }>({ name: '', cards: [] });
  const [retryCards, setRetryCards] = useState<SwipeCard[]>([]);
  const [read, setRead] = useState<string[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [writtenTopic, setWrittenTopic] = useState('');
  const lessons = conceptsFor(deck.id);
  // 양동비T 빛과 렌즈 실습(4.1.0부터 정식 기능): 덱에 lab: 'optics'가 있으면 학습 메뉴 맨 앞에 나온다.
  // 4.10.0~: 같은 덱에 편광 가상실험실(lab: 'polarization')도 있어서 lab은 배열일 수 있다.
  const labs = labsOf(deck);
  const optics = labs.includes('optics'), polarization = labs.includes('polarization'), castle = labs.includes('castle'), stellar = labs.includes('stellar'), dnafilm = labs.includes('dnafilm');
  // 주민지T 구조식 실습(4.4.0~): lab: 'structure'.
  const structure = labs.includes('structure');
  // 주민지T 오비탈 실습(7.7.0~): lab: 'orbital'. 3D로 돌려 보기와 문제를 따로 고를 수 있다.
  const orbital = labs.includes('orbital');
  const [orbitalStart, setOrbitalStart] = useState<'menu' | 'quiz'>('menu');
  // 박상영T 수행평가 대비(5.0.0~): lab: 'dna' — 구강상피세포 DNA 추출 · NanoDrop 실험 장면.
  const dna = labs.includes('dna');
  const [practice, setPractice] = useState<LabKind | null>(null);
  // 영어 단어 문제(뜻+품사)는 본문 문제와 따로 '단어 문제' 카드 패에서 푼다.
  const generalCards = deck.cards.filter(card => !isEnglishWordCard(card));
  const wordCards = deck.cards.filter(isEnglishWordCard);
  const choiceCards = topics.length ? generalCards.filter(card => topics.includes(card.topic)) : generalCards;
  const [written, setWritten] = useState<WrittenState>(() => {
    if (deck.id === 'astronomy-hwang') try { const saved = JSON.parse(localStorage.getItem('johamin-hwang-exam-drafts-v1') ?? 'null'); if (saved && typeof saved.index === 'number' && saved.drafts && saved.revealed) return saved; } catch { /* use an empty draft */ }
    return blankWritten();
  });
  useEffect(() => { if (deck.id === 'astronomy-hwang') try { localStorage.setItem('johamin-hwang-exam-drafts-v1', JSON.stringify(written)); } catch { /* storage unavailable */ } }, [deck.id, written]);
  const [wrongOnly, setWrongOnly] = useState(false);
  const exam = deck.id === 'astronomy-hwang';
  const bank = exam ? (deck.writtenQuestions ?? []).filter(isHwangExam) : (deck.writtenQuestions ?? []);
  const allWritten = bank.filter(q => !isShortQuestion(q));
  const allShort = bank.filter(isShortQuestion);
  const activeWritten = mode === 'short' ? allShort : allWritten;
  const scopedQuestions = writtenTopic ? activeWritten.filter(q => q.topic === writtenTopic) : activeWritten;
  const questions = wrongOnly && mode === 'short' ? scopedQuestions.filter(q => written.drafts[q.id]?.correct === false) : scopedQuestions;
  const pending = !deck.cards.length && !questions.length && !lessons.length && !labs.length; // a part whose class material has not arrived yet
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, [mode, written.index]);
  // The parent handles Esc; mode navigation uses explicit buttons.
  // A game goes back to the hand it came from: a unit card → the unit hand, otherwise the subject hand.
  const gameBack = mode === 'choice' && topics.length ? 'problems' : 'menu';
  const gameBackLabel = '← 카드 패';
  if (mode === 'missed') return <SwipeGame cards={retryCards} deckId={deck.id} deckName={`${deck.fullName ?? deck.name} · 오답 다시`} onBack={() => setMode(gameBack)} backLabel={gameBackLabel} figurePanel={figurePanel} />;
  if (mode === 'choice') return <SwipeGame cards={choiceCards} deckId={deck.id} deckName={`${deck.fullName ?? deck.name} · 객관식`} onBack={() => setMode(gameBack)} backLabel={gameBackLabel} figurePanel={figurePanel} />;
  if (mode === 'word-game') return <SwipeGame cards={wordList.cards} deckId={deck.id} deckName={`${deck.fullName ?? deck.name} · ${wordList.name}`} onBack={() => setMode('words')} backLabel={gameBackLabel} />;
  if (mode === 'practice') return practice === 'orbital' ? <OrbitalLab start={orbitalStart} onBack={() => setMode('menu')} /> : practice === 'dna' ? <DnaLab onBack={() => setMode('menu')} /> : practice === 'polarization' ? <PolarizationLab onBack={() => setMode('menu')} /> : practice === 'optics' ? <OpticsLab onBack={() => setMode('menu')} /> : structure ? <StructureLab onBack={() => setMode('menu')} /> : deck.id === 'chemistry' ? <ChemistryLab onBack={() => setMode('menu')} /> : <ObservationLab onBack={() => setMode('menu')} />;
  const name = deck.fullName ?? deck.name;
  // 카드 패: the subject menu and the unit menu are hands of cards.
  if (mode === 'menu' && !pending) {
    const missedAll = missedCards(generalCards);
    const topicCount = new Set(generalCards.map(card => card.topic)).size;
    const hand: HandCard[] = [
      // DNA 복제 3D 애니메이션(7.14.0~): 별의 일생처럼 따로 된 페이지. 분기점 → 말단 → 수선 → 사람까지 한 편으로 본다.
      ...(dnafilm ? [{ id: 'practice-dnafilm', kicker: 'DNA 복제 3D', title: '복제 애니메이션', note: '분기점 → 말단 → 수선 → 가을이', onPlay: () => { window.location.href = 'dna-replication/'; } }] : []),
      ...(dna ? [{ id: 'practice-dna', kicker: '수행평가 대비', title: 'DNA 추출 실험 장면', note: '피펫 · 스핀 컬럼 · NanoDrop', onPlay: () => { setPractice('dna'); setMode('practice'); } }] : []),
      // 피직스 캐슬(6.0.0~): 3D 게임이라 따로 된 페이지로 간다. 앱을 처음 열 때는 받지 않고, 누를 때 받는다.
      ...(castle ? [{ id: 'practice-castle', kicker: '물리 디펜스 게임', title: '피직스 캐슬', note: '렌즈 · 편광 · 광전 효과 · 레이저', onPlay: () => { window.location.href = 'physics-castle/'; } }] : []),
      // 별의 일생 3D(7.3.0~): 피직스 캐슬처럼 따로 된 페이지. 처음 화면에서 시뮬 → 문제 순서로 안내한다.
      ...(stellar ? [{ id: 'practice-stellar', kicker: '별의 진화 3D', title: '별의 일생', note: '시뮬로 먼저 보고 → 문제 풀기', onPlay: () => { window.location.href = 'stellar-life/'; } }] : []),
      ...(polarization ? [{ id: 'practice-polarization', kicker: '편광 가상실험실', title: '편광판 돌려 보기', note: '말뤼스 법칙 · LCD · 광자 정보', onPlay: () => { setPractice('polarization'); setMode('practice'); } }] : []),
      ...(optics ? [{ id: 'practice', kicker: '빛과 렌즈 실습', title: '광선 작도하기', note: '렌즈 · 거울 · 스크린 상맺힘', onPlay: () => { setPractice('optics'); setMode('practice'); } }] : []),
      ...(structure ? [{ id: 'practice', kicker: '구조식 실습', title: '구조식 ↔ 이름', note: '이름 맞히기 · 점 이어 그리기', onPlay: () => { setPractice('structure'); setMode('practice'); } }] : []),
      ...(orbital ? [{ id: 'practice-orbital', kicker: '오비탈 실습', title: '3D로 돌려 보기', note: '혼성 · σ/π와 회전 · 고리 스트레인', onPlay: () => { setOrbitalStart('menu'); setPractice('orbital'); setMode('practice'); } },
        { id: 'practice-orbital-quiz', kicker: '오비탈 문제', title: '돌려 보고 맞히기', note: '혼성 · σπ 개수 · 시스-트랜스 · 고리', onPlay: () => { setOrbitalStart('quiz'); setPractice('orbital'); setMode('practice'); } }] : []),
      ...(deck.id === 'chemistry' ? [{ id: 'practice', kicker: '화학 실험', title: '직접 연습하기', note: '적정 곡선 · 완충 · 5% 규칙', onPlay: () => setMode('practice') }] : []),
      ...(deck.id === 'astronomy-hwang' ? [{ id: 'practice', kicker: '관측 실습', title: '직접 연습하기', note: '정렬 · 천구 좌표 · 기록', onPlay: () => setMode('practice') }] : []),
      { id: 'concept', kicker: '개념', title: '개념 정리', note: `${lessons.length}단원`, disabled: !lessons.length, onPlay: () => setMode('concept') },
      { id: 'all', kicker: '객관식', title: '전체 풀기', note: `${generalCards.length}문제 · 푼 문제 ${seenCount(generalCards)}`, disabled: !generalCards.length, onPlay: () => { setTopics([]); setMode('choice'); } },
      { id: 'topics', kicker: '객관식', title: '단원 골라 풀기', note: `${topicCount}단원`, disabled: !generalCards.length, onPlay: () => { setTopics([]); setMode('problems'); } },
      ...(wordCards.length ? [{ id: 'words', kicker: '단어', title: '단어 문제', note: `${wordCards.length}단어 · 뜻+품사`, onPlay: () => setMode('words') }] : []),
      ...(missedAll.length ? [{ id: 'missed', kicker: '복습', title: '오답만 다시', note: `${missedAll.length}문제`, onPlay: () => { setRetryCards(missedAll); setMode('missed'); } }] : []),
      ...(allShort.length ? [{ id: 'short', kicker: '단답형', title: '정답 하나 쓰기', note: `${allShort.length}문제`, onPlay: () => { setWrongOnly(false); setWrittenTopic(''); setWritten(w => ({ ...w, index: 0 })); setMode('short'); } }] : []),
      ...(allWritten.length ? [{ id: 'written', kicker: '서술형', title: '서술형 쓰기', note: `${allWritten.length}문제`, onPlay: () => { setWrongOnly(false); setWrittenTopic(''); setWritten(w => ({ ...w, index: 0 })); setMode('written'); } }] : []),
    ];
    // 카드가 아직 없는 파트(실습만 있는 파트)는 비활성 카드 없이 실습만 보여 준다.
    const shown = deck.cards.length ? hand : hand.filter(card => !card.disabled);
    return <CardHand key="menu" deckName={name} prompt="무엇을 할까요?" cards={shown} onBack={onBack} backLabel="과목·파트" start={exam ? shown.findIndex(c => c.id === 'short') : Math.max(0, shown.findIndex(c => c.id === 'all'))} />;
  }
  if (mode === 'words') {
    const play = (name: string, cards: SwipeCard[]) => { setWordList({ name, cards }); setMode('word-game'); };
    const missedWords = missedCards(wordCards);
    const hand: HandCard[] = [
      { id: 'w-all', kicker: '단어 · 뜻+품사', title: '전체 단어', note: `${wordCards.length}단어 · 푼 단어 ${seenCount(wordCards)}`, onPlay: () => play('단어 전체', wordCards) },
      ...[...new Set(wordCards.map(card => card.topic))].map(topic => { const list = wordCards.filter(card => card.topic === topic); return { id: `w-${topic}`, kicker: `단어 · 푼 단어 ${seenCount(list)}`, title: topic, note: `${list.length}단어`, onPlay: () => play(topic, list) }; }),
      ...(missedWords.length ? [{ id: 'w-missed', kicker: '복습', title: '틀린 단어만', note: `${missedWords.length}단어`, onPlay: () => play('틀린 단어', missedWords) }] : []),
    ];
    return <CardHand key="words" deckName={name} prompt="어느 단어를 풀까요?" cards={hand} onBack={() => setMode('menu')} backLabel="학습 메뉴" />;
  }
  if (mode === 'problems') {
    const byTopic = [...new Set(generalCards.map(card => card.topic))];
    const related = generalCards.filter(card => topics.includes(card.topic));
    const hand: HandCard[] = [
      ...(topics.length > 1 ? [{ id: 'related', kicker: '방금 본 개념', title: '관련 단원', note: `${related.length}문제`, onPlay: () => setMode('choice') }] : []),
      { id: 'all', kicker: '객관식', title: '전체 단원', note: `${generalCards.length}문제`, onPlay: () => { setTopics([]); setMode('choice'); } },
      ...byTopic.map(topic => { const list = generalCards.filter(card => card.topic === topic); return { id: `t-${topic}`, kicker: `객관식 · 푼 문제 ${seenCount(list)}`, title: topic, note: `${list.length}문제`, onPlay: () => { setTopics([topic]); setMode('choice'); } }; }),
    ];
    return <CardHand key="problems" deckName={name} prompt="어느 단원을 풀까요?" cards={hand} onBack={() => { setTopics([]); setMode('menu'); }} backLabel="학습 메뉴" />;
  }
  return <main className="swipe-app biology-app">
    <div className="biology-study">
      <header className="biology-header glass">
        <button type="button" className="glass-button" onClick={mode === 'menu' ? onBack : () => setMode('menu')}>{mode === 'menu' ? '← 과목·파트' : '← 학습 메뉴'}</button>
        <h1 ref={title} tabIndex={-1}>{deck.fullName ?? deck.name}{mode === 'short' ? ' · 단답형' : mode === 'written' ? ' · 서술형' : mode === 'concept' ? ' · 개념 정리' : ''}</h1>
      </header>
      {mode === 'menu' ? <section className="biology-menu glass" aria-label="학습 메뉴">
        <h2>준비 중</h2><p>{deck.description}</p>
        <p className="study-scope">아직 자료가 없어요. 수업 자료가 들어오면 개념과 문제를 추가할게요.</p>
      </section> : mode === 'concept' ? <ConceptReader read={read} setRead={setRead} lessons={lessons} onPractice={keys => { setTopics(keys); setMode('problems'); }} />
      : <><div className="hwang-exam-filters">
        {exam && <p className="study-scope">시험 범위: 3~38쪽 + EM200 43~46쪽 · 표류법·EM11·카메라 제외 · 답안은 이 기기에 자동 저장돼요.</p>}
        <label>단원 선택 <select value={writtenTopic} onChange={event => { setWrittenTopic(event.target.value); setWritten(w => ({...w,index:0})); }}><option value="">전체 단원</option>{[...new Set(activeWritten.map(q => q.topic))].map(topic => <option key={topic} value={topic}>{topic}</option>)}</select></label>
        {mode === 'short' && <button type="button" className="glass-button" aria-pressed={wrongOnly} onClick={() => { setWrongOnly(!wrongOnly); setWritten(w => ({...w,index:0})); }}>{wrongOnly ? '전체 문제 보기' : '틀린 단답형만 다시'}</button>}
      </div>{questions.length ? <WrittenPractice questions={questions} state={written} setState={setWritten} /> : <p role="status">이 단원에 틀린 단답형이 없어요. 전체 문제 보기로 돌아가 연습하세요.</p>}</>}
    </div>
  </main>;
}

