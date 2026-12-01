import type { ConceptLesson } from './study-concepts';
import { englishFinalCards, NOTE } from './english-final-cards';
import { ENGLISH_WORKSHEET_WORD_TOPICS, ENGLISH_WORKSHEET_GRAMMAR_TOPICS } from './english-final-worksheet-cards';

// 기말고사 · 영어(진달래T) 학습지 추가 1번 「연결사와 접속사」를 두 단원으로 정리했다.
// 각 단원의 예시는 같은 단원의 객관식 카드 전부다(카드를 고치면 예시도 같이 바뀐다).
// 7.6.0~: 학습지 5 · 6 · 7번 단어 · 문법 두 단원을 더했다. 영어 지문이 있는 카드는 지문을 예시 앞에 붙이고, [[밑줄]]은 [ ]로 보여 준다.
const examplesFor = (topics: string[]) => englishFinalCards
  .filter(card => topics.includes(card.topic))
  .map(card => ({ id: card.id, context: card.passage ? `${card.passage.replace(/\[\[([^\]]+)\]\]/g, '[$1]')}\n${card.question}` : card.question, explanation: card.explanation, sourceNote: card.sourceNote ?? NOTE }));

const lesson = (id: string, title: string, topicKeys: string[], summary: string, sections: ConceptLesson['sections'], sourceNote = NOTE): ConceptLesson => ({
  id, deckId: 'english-final', title, summary, sections, topicKeys, sourceNote,
  examplesLabel: '문제로 확인', examples: examplesFor(topicKeys),
});

export const englishFinalConcepts: ConceptLesson[] = [
  lesson('english-final-concept-1', '연결사와 접속사 · 같은 상황 두 가지 표현', ['연결사와 접속사', '역접', '인과'],
    '연결사와 접속사는 모두 내용 사이의 관계를 나타내지만 문법적 역할이 다르다. 연결사는 문장과 문장 사이의 부사, 접속사는 한 문장 안에서 두 절을 잇는 필수 성분이다. 뒤에 명사구가 오면 전치사를 쓴다.',
    [
      { heading: '연결사 vs 접속사', table: { columns: ['', '연결사 (Conjunctive Adverb)', '접속사 (Conjunction)'], rows: [
        ['기본 역할', '문장과 문장 사이의 의미 관계를 나타냄', '한 문장 안에서 두 쌍의 주어-동사를 연결함'],
        ['필수 여부', '“부사”이므로 필수 성분이 아님', '필수 성분 (없으면 어법상 틀림)'],
        ['특징', '두 번째 문장 안에서 위치를 바꿀 수 있음 (중간이면 앞뒤 쉼표)', '—'],
      ] } },
      { heading: '역접: 비가 많이 왔지만 경기가 계속되었다', points: [
        '연결사: It rained heavily. However, the game continued. / The game, however, continued. / The game continued, though.',
        '접속사: Although(Though, Even though) it rained heavily, the game continued. / The game continued although it rained heavily.',
        '전치사(+명사구): The game continued despite(in spite of) the heavy rain. / Despite the heavy rain, the game continued.',
        '★ 실제로 일어난 일에는 even though(비록 ~이지만). even if는 “만약 ~하더라도”라는 가정이다.',
        '★ 문장 맨 앞 연결사 자리는 However. though는 연결사(부사)로 쓸 때 문장 중간·끝에 둔다.',
      ] },
      { heading: '인과: 길이 막혀서 늦었다', points: [
        '연결사: The road was blocked. Therefore(Thus), we arrived late. / We, thus, arrived late.',
        '접속사: Because(As, Since) the road was blocked, we arrived late. / We arrived late because the road was blocked.',
        '전치사(+명사구): We arrived late because of(due to, owing to) the blocked road.',
        '등위접속사: 원인, so 결과 / 결과, for 원인',
      ] },
    ]),
  lesson('english-final-concept-2', '자주 쓰는 연결사와 접속사', ['자주 쓰는 연결사와 접속사'],
    '관계별로 대표 연결사와 접속사를 묶어 둔다. 일대일로 대응하는 것은 아니며, 등위접속사(*)는 문장 중간에만 온다.',
    [
      { heading: '관계별 표현', table: { columns: ['관계', '연결사', '접속사'], rows: [
        ['역접', 'however(그러나), nevertheless(그럼에도 불구하고), on the other hand(반면에), though', 'although, though(비록 ~이지만), while(~인 반면), but*, yet*(그러나)'],
        ['인과·결과', 'therefore(그러므로), consequently(결과적으로), thus(따라서), as a result(그 결과)', 'because, since, as(~ 때문에), so*, for*'],
        ['추가', 'moreover, furthermore, besides, in addition(게다가)', 'and*'],
        ['대안', 'instead(대신에), otherwise(그렇지 않으면)', 'or*(그렇지 않으면)'],
        ['시간', 'thereafter(그 후에), meanwhile(그동안, 그 사이에)', 'when(~할 때), while(~하는 동안), before, after, as(~할 때, ~하는 동안)'],
        ['조건', '—', 'if, unless(~하지 않는 한)'],
      ] } },
      { heading: '헷갈리는 것', points: [
        '* 등위접속사(but, yet, so, for, and, or)는 문장 중간에만 올 수 있다',
        'while: 역접(~인 반면)과 시간(~하는 동안) / as: 인과(~ 때문에)와 시간(~할 때)',
        'though는 접속사로도, 연결사로도 쓰인다',
        'therefore(인과·결과) vs thereafter(시간) 철자 주의',
      ] },
    ]),
  lesson('english-final-concept-3', '학습지 5 · 6 · 7 단어', ENGLISH_WORKSHEET_WORD_TOPICS,
    'Slang · KEEP CALM! · The Necklace 본문의 검은 필기 단어. 뜻 하나만 외우지 말고, 문장 속에서 어떤 뜻인지(다의어), 철자 · 소리가 비슷한 짝, 반대말과 묶어서 기억한다.',
    [
      { heading: '헷갈리는 짝', table: { columns: ['단어', '이 글에서', '헷갈리는 것'], rows: [
        ['emergence', '출현, 생겨남', 'emergency 비상사태'],
        ['considerable', '상당한', 'considerate 사려 깊은'],
        ['complement', '보완하다(잘 어울려 돋보이게)', 'compliment 칭찬하다'],
        ['accidental', '의도치 않은, 우연한', '↔ intentional 의도적인'],
        ['detach from', '~에서 떨어지다', '↔ attach(tether) to ~에 붙이다(묶다)'],
        ['legitimize', '합법화하다(써도 되는 말로 인정)', 'enforce 강요 · 시행 / conform to 순응 / dominate 지배'],
        ['transcend', '초월하다', 'transport 수송하다 (trans- 가족: transform · transfer · transplant · transmit)'],
        ['stranded', '오도 가도 못하는', 'tethered 묶인'],
      ] } },
      { heading: '문장 속 뜻(다의어)', points: [
        'level: 평평한 → The playing field is now level. = 누구나 같은 조건 (수준 X)',
        'figure: public figure 공인 (수치 · 모형 X)',
        'conduct experiments: 수행하다 = perform (지휘하다 X)',
        'fault within the cooling system: 결함 (누군가의 잘못 X)',
        'demonstrate and guide you: 시범을 보이다 (시위하다 · 입증하다 X)',
        'immediate environment = surroundings: 바로 주변',
        'betray her humble circumstances: 초라한 형편을 드러내다 (배신하다 · 겸손한 X)',
        'dismiss their servant: 해고하다, 내보내다 (무시하다 X)',
        'intoxicated by the admiration: 찬사에 도취된 (술에 취한 X)',
        'a cry of astonishment: 놀란 외침 (울음 X)',
      ] },
      { heading: '뜻으로 읽어야 하는 표현', points: [
        'prescriptive norm 규범적 기준 · conform to ~에 맞추다 · within their limits 그 한계 안에서',
        'a variety of = various · beyond ~을 넘어서 · loose 느슨한 · geographically 지리적으로 · transmit 퍼뜨리다',
        'rational → rationalize → rationalization: 두려움의 논리를 따져 묻기 (우리말 ‘핑계’ 합리화 X) · irrational 근거 없는',
        'familiarize oneself with ~에 스스로 익숙해지다',
        'merely placed it aside: 살펴보지도 않고 그냥 한쪽에 둠',
        'spare 할애하다(내주다) · deprive A of B A에게서 B를 빼앗다',
        'Would you mind -ing? — Of course not. = 괜찮아, 해 줄게 (mind 꺼리다)',
        'rather than A, with dismay: A하기는커녕 실망하여',
        'far removed from 동떨어진 · belong to ~에 속하다',
        '★ democratized: 민주화된(누구나 접근할 수 있게 된) · platform: (널리 퍼질) 무대, 발판',
      ] },
    ], '진달래T 학습지 5 · 6 · 7번 단어 필기'),
  lesson('english-final-concept-4', '학습지 5 · 6 · 7 문법', ENGLISH_WORKSHEET_GRAMMAR_TOPICS,
    'Slang · KEEP CALM! · The Necklace 본문의 파란 필기(필수 문법). 서술형 대비로 ‘왜 이 형태인지’와 바꿔 쓰기를 같이 정리한다.',
    [
      { heading: 'Slang', points: [
        'because of + 명사 (= due to = owing to) / because + 절 · since + 시작점(현재완료) “~ 이후로”',
        'want O to V: wanted your voice to be heard (목소리는 들리는 것 → 수동)',
        '분사구문의 생략된 주어 = 주절 주어: …, conforming to … (you가 순응)',
        'either A or B / both A and B (A · B 같은 형태, 동사 수 일치: legitimizes … and gives)',
        '대동사 생략: content creators can (use slang) · than they could have (spread) before — could have p.p. 과거에 ~할 수 있었다',
        'its growth의 its = slang (단수) · Social media completely broke that barrier. — 이 문장을 기점으로 예전 → 지금으로 흐름이 바뀐다',
      ] },
      { heading: 'KEEP CALM!', points: [
        'suit up (V+up: 완전히) · be about to V 막 ~하려는 참',
        'detach from / tether(attach) to · contact Earth (타동사, to · with X)',
        'none of + 복수 + can V: 그중 어느 것도 ~할 수 없다 · as much as + 수량: 무려 ~나',
        '재귀대명사: 주어 = 목적어 (familiarize themselves, found herself)',
        'allow O to V / help O (to) V (-ing X)',
        'However,(연결사) if(접속사) a spacesuit does(강조) somehow detach(원형)',
        'Given + 명사 = considering · Next time + 절 = 다음에 ~할 때 (when처럼)',
        'how = the way (the way how X) · how many 얼마나 많은',
        '문장 앞 And: 등위접속사지만 인용문(구어체)이라 흐르듯 앞에 옴',
        '명사 approach to -ing / 동사 approach O (approach to her X)',
        'Chris Hadfield, former NASA astronaut and author …, describes … (콤마 동격, 주어 · 동사 찾기)',
        '같은 뜻 다른 표현: repeated exposure to the feared situation = 수중에서 일이 잘못되는 상황을 수천 번 연습',
      ] },
      { heading: 'The Necklace', points: [
        '가정법 과거완료 도치: had fortune been kinder = if fortune had been kinder (주절 might have p.p.)',
        'would rather A than B: B하느니 차라리 A · not at all = never',
        'little 거의 없는 / a little 조금 있는(셀 수 없음) · a few 몇(셀 수 있음)',
        'such an ordinary existence = so ordinary an existence',
        '대과거(had p.p.): 과거보다 먼저 · was to V ~할 예정이었다',
        '결과, for 원인 / 원인, so 결과 (등위접속사는 문장 중간에만)',
        'cannot help -ing ~하지 않을 수 없다 · make O 원형 · have O p.p.(맡겨서 ~되게 하다)',
        'be content to V (= contented, 형용사) · as though = as if 마치 ~처럼',
      ] },
      { heading: '분사구문 바꿔 쓰기', points: [
        'Having p.p.: 주절보다 먼저 일어난 일 (Having repaid every debt = After she had repaid …)',
        '★ 부정어는 분사 앞: Never having traveled abroad before',
        'be동사 → Being (생략 가능): (Being) Nervous about the presentation, …',
        'Having + 명사는 단순 분사: Having no idea … = Because she had no idea … (had had X)',
        '주어가 같을 때만 주어를 뺀다',
      ] },
    ], '진달래T 학습지 5 · 6 · 7번 파란 필기'),
];
