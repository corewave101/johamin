/**
 * 개발용 미리보기(로그인 없이 화면 확인). `npm run dev` 뒤 http://127.0.0.1:5175/dev/game.html
 *   ?deck=<덱 id>   그 덱의 문제 화면(번들 카드, DB 안 읽음). 없으면 샘플 덱. 예: ?deck=biology-jo-bulk
 *   ?n=<수>         카드 앞에서부터 n장만
 *   ?only=figure    그림 카드만 · ?only=passage 지문 카드만 (그림 칸 · 지문 칸 확인용)
 *   ?topic=<단원>   그 단원 카드만 (예: ?deck=korean-final&topic=우리말과 매체의 변천)
 *   ?ids=<번호,…>   id가 그 번호로 끝나는 카드만, 적은 순서대로 (예: ?deck=biology-jo-final&ids=052,037)
 *   ?screen=menu    과목 메뉴(기말) 처음 화면
 * 빌드는 index.html만 묶어서 이 페이지는 사이트에 안 나간다. 스크린샷은 scripts/shots.py.
 */
import '../components/swipe/observation.css';
import '../components/swipe/optics.css';
import '../components/swipe/polarization.css';
import '../components/swipe/settings.css';
import '../components/swipe/dna-lab.css';
import '../components/swipe/structure.css';
import '../components/swipe/orbital.css';
import '../components/swipe/elice.css';
import '../components/swipe/lotte.css';
import '../components/swipe/lotte-theme.css';
import '../app/globals.css';
import '../app/scene.css';
import '../app/swipe.css';
import '../app/intro.css';
import '../app/blessing.css';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import Backdrop from '../components/swipe/Backdrop';
import BlessingToggle from '../components/swipe/BlessingToggle';
import JumpscareLayer from '../components/swipe/JumpscareLayer';
import SettingsDock from '../components/swipe/SettingsDock';
import SubjectPicker from '../components/swipe/SubjectPicker';
import SwipeGame from '../components/swipe/SwipeGame';
import { swipeCards } from '../data/swipe-cards';
import { finalMenu } from '../data/final-subjects';
import { subjectMenu, type SubjectDeck, type SubjectGroup } from '../data/swipe-subjects';
import { guardOldHangulSpacing } from '../lib/old-hangul';

const flatten = (group: SubjectGroup): SubjectDeck[] => group.children.flatMap(node => node.kind === 'group' ? flatten(node) : node.kind === 'deck' ? [node] : []);
const params = new URLSearchParams(location.search);
const deckId = params.get('deck');
const deck = deckId ? [...flatten(finalMenu), ...flatten(subjectMenu)].find(d => d.id === deckId) : undefined;
if (deckId && !deck) console.error(`[dev] 덱 '${deckId}'을 찾지 못해 샘플 덱을 띄워요`);
// 그림 · 지문 덱은 실제 앱(SubjectStudy의 FigureStudy)처럼: 가로면 오른쪽 칸, 세로면 그 카드들을 뺀다.
const portrait = innerHeight > innerWidth;
const panelDeck = Boolean(deck && (deck.figures || deck.passages));
let cards = deck ? deck.cards : swipeCards;
if (deck && panelDeck && portrait) cards = cards.filter(card => !card.figure && !(deck.passages && card.passage));
const only = params.get('only');
if (only === 'figure') cards = cards.filter(card => card.figure);
if (only === 'passage') cards = cards.filter(card => card.passage);
const topic = params.get('topic');
if (topic) cards = cards.filter(card => card.topic === topic);
const ids = params.get('ids');
if (ids) cards = ids.split(',').map(id => cards.find(card => card.id.endsWith(id))!).filter(Boolean);
const n = Number(params.get('n'));
if (n > 0) cards = cards.slice(0, n);
// 스크립트(scripts/shots.py)가 정답을 찾아 연속 정답 화면을 만들 수 있게.
(window as unknown as { __johaminDev: unknown }).__johaminDev = { cards, deckId: deck?.id ?? 'sample' };

function Game() {
  const [round, setRound] = useState(0);
  const [left, setLeft] = useState(false);
  if (left) return <main id="dev-left" className="swipe-app" style={{ placeItems: 'center' }}>
    <button type="button" className="glass-button" onClick={() => { setLeft(false); setRound(r => r + 1); }}>나갔어요 · 다시 들어가기</button>
  </main>;
  return <SwipeGame key={round} cards={cards} deckId={deck?.id ?? 'dev-sample'} deckName={deck?.fullName ?? deck?.name ?? '샘플 덱'}
    onBack={() => setLeft(true)} backLabel="← 학습 메뉴" figurePanel={panelDeck && !portrait} />;
}

guardOldHangulSpacing();
createRoot(document.getElementById('root')!).render(<>
  <Backdrop />
  <BlessingToggle />
  <SettingsDock />
  {params.get('screen') === 'menu' ? <SubjectPicker /> : <Game />}
  <JumpscareLayer />
</>);
