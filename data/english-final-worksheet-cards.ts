// 기말고사 · 영어(진달래T) 학습지 5 · 6 · 7번 본문(Slang · KEEP CALM! · The Necklace)과 추가 1번(연결사와 접속사)의
// 필기로 만든 단어 · 문법 카드(2026-12-01 선배 검수 72장 전부 통과). 검은 필기 = 단어, 파란 필기 = 필수 문법.
// 뜻만 묻지 않고 문맥 속 뜻 · 헷갈리는 짝 · 2×2 · 바꿔 쓰기로 판단하게 했다. 개념 · 추론 · 심화 단계는 주석에 남긴다.
// 영어 지문(passage)의 [[ ]]는 밑줄이다(components/swipe/Passage.tsx). 질문의 "밑줄 친 부분"이 가리킨다.
// 필기를 사실에 맞게 고친 곳(★): democratized '공평한' → 민주화된 · platform '장소' → 무대 · 발판 ·
//   Having never traveled → Never having traveled(내신 기준) · 문장 맨 앞 Though, → However, · 문장 끝 thus → as a result ·
//   as much as + 수량은 '무려 ~나'(강조).
// 게임이 보기 방향을 섞으므로 정답을 첫 칸에 쓴다. 줄 순서가 id 순서라서 새 줄은 맨 끝에만 붙인다.
export const W5 = 'Slang · 단어', G5 = 'Slang · 문법', W6 = 'Keep Calm · 단어', G6 = 'Keep Calm · 문법', W7 = 'The Necklace · 단어', G7 = 'The Necklace · 문법';
export const ENGLISH_WORKSHEET_WORD_TOPICS = [W5, W6, W7];
export const ENGLISH_WORKSHEET_GRAMMAR_TOPICS = [G5, G6, G7];

export type WorksheetRow = [topic: string, passage: string, question: string, choices: [string, string, string, string], explanation: string, sourceNote: string];
export const worksheetRows: WorksheetRow[] = [
  // ── 단어카드 1차 ──
  [W5, "[[Since the emergence of Standard English]], the rule makers of language have been in charge.",
    "밑줄 친 부분의 해석으로 알맞은 것은?",
    ["표준 영어가 생겨난 이후로", "표준 영어가 생겨났기 때문에", "표준 영어의 비상사태 이후로", "표준 영어의 비상사태 때문에"],
    "emergence는 '출현, 생겨남'이다. since 뒤에 명사만 오니 전치사이고, 전치사 since는 '~이후로'다.",
    "진달래T 학습지5 1쪽 본문 · 2쪽 단어 필기(emergence ≠ emergency), 파란 필기 2번(since 전치사)"], // 추론
  [W5, "Social media completely broke that barrier. [[The playing field is now level]], and public access is democratized.",
    "밑줄 친 문장이 뜻하는 것으로 알맞은 것은?",
    ["누구나 같은 조건에서 목소리를 낼 수 있다", "은어의 수준이 표준어만큼 높아졌다", "표준 영어와 은어의 차이가 사라졌다", "대중 매체의 활동 영역이 더 넓어졌다"],
    "level은 형용사 '평평한'이다. 기울지 않은 경기장, 곧 누구에게나 같은 조건이라는 뜻이다.",
    "진달래T 학습지5 1쪽 본문 · 2쪽 단어 필기(level 평평한, playing field 활동 영역, democratized)"], // 추론
  [W5, "We regularly use words like ‘function’ and ‘side-eye,’ and our influence both [[legitimizes]] these terms and gives them a large platform to spread quicker.",
    "콘텐츠 제작자의 영향력이 이런 은어에 하는 일로 알맞은 것은?",
    ["써도 되는 말로 인정받게 한다", "옛 규칙에 맞게 다듬는다", "남들에게 쓰도록 강요한다", "표준어를 밀어내고 지배한다"],
    "legitimize는 '정당성을 주다'이다. 영향력 있는 사람들이 쓰면 그 말이 써도 되는 말로 인정받는다.",
    "진달래T 학습지5 1쪽 본문 · 2쪽 단어 필기(legitimize, enforce, conform to, dominate)"], // 개념
  [W5, "Memes are now [[transmitted]] at rapid pace.",
    "trans-로 시작하는 단어와 그 뜻의 짝이 알맞지 않은 것은?",
    ["transcend – 수송하다", "transform – 변형시키다", "transplant – 이식하다", "transfer – 이동하다"],
    "transcend는 '초월하다'이고, '수송하다'는 transport다.",
    "진달래T 학습지5 2쪽 초록 필기(trans- : form · late · fer · port · cend · plant · ition · action)"], // 개념
  [W6, "In the movie, two astronauts are [[stranded]] in space. They have no way of contacting Earth.",
    "stranded의 뜻으로 알맞은 것은?",
    ["오도 가도 못하게 된", "의식을 잃은", "우주선에 묶여 있는", "두려움을 이겨 낸"],
    "stranded는 '오도 가도 못하는, 고립된'이다.",
    "진달래T 학습지6 1쪽 본문 · 단어 필기(stranded, consciousness, overcome), 2쪽(tether)"], // 개념
  [W6, "",
    "계획하지 않았는데 우주복이 우주 정거장에서 떨어져 나가 버리는 사고를 본문 표현으로 쓴 것으로 알맞은 것은?",
    ["accidental detachment", "intentional detachment", "accidental attachment", "intentional attachment"],
    "accidental은 '의도치 않은', detachment는 '떨어짐, 분리'이다.",
    "진달래T 학습지6 2쪽 본문 · 단어 필기(detachment, accidental ↔ intentional), 1쪽 파란 필기 3번(detach from / attach to)"], // 추론
  [W6, "Repeated exposure to the source of your fear under (a) [[controlled]] conditions increases your (b) [[familiarity]] with it. You then feel confident that the fear is (c) [[rational]], and it gradually (d) [[loses]] its power over you.",
    "문맥상 낱말의 쓰임이 적절하지 않은 것은?",
    ["(c) rational", "(a) controlled", "(b) familiarity", "(d) loses"],
    "노출 치료는 두려움이 근거 없다(irrational)고 확신하게 만들어 힘을 잃게 한다. rational이면 뒤의 '힘을 잃는다'와 맞지 않는다.",
    "진달래T 학습지6 4쪽 본문(irrational 굵은 글씨, 2문장으로 줄여 씀) · 3쪽 빨간 필기(rational, rationalize, rationalization)"], // 심화
  [W7, "“Why, my dear, I thought you would be pleased. I had to make a [[considerable]] effort to obtain the invitation.”",
    "남편의 말에서 알 수 있는 것으로 알맞은 것은?",
    ["상당히 애써서 초대장을 구했다", "아내를 배려해 초대장을 구했다", "곰곰이 따져 보고 초대장을 구했다", "윗사람의 배려로 쉽게 받았다"],
    "considerable은 '상당한, 꽤 많은'이다. 초대장을 구하려고 꽤 애썼다는 말이다.",
    "진달래T 학습지7 1쪽 본문 · 단어 필기(considerate 사려 깊은 / considerable 상당한)"], // 개념
  [W7, "She had expected her friend to examine the jewelry, but Madame Forestier [[merely placed it aside]] and thanked her.",
    "포레스티에 부인이 한 일로 알맞은 것은?",
    ["살펴보지 않고 그냥 한쪽에 두었다", "꼼꼼히 살펴본 뒤 한쪽에 두었다", "가짜인 줄 알고 한쪽에 치웠다", "마틸드에게 한쪽에 두라고 했다"],
    "merely는 '그저', place aside는 '한쪽에 두다'이다. 살펴보지도 않고 그냥 둔 것이다.",
    "진달래T 학습지7 4쪽 본문 · 단어 필기(merely 그저, place aside 한쪽에 두다)"], // 추론
  [W7, "Her husband was silent for a moment, trying to calculate how much he could [[spare]] without [[depriving himself of the pleasure]] he had been saving for.",
    "남편이 계산하려 한 것으로 알맞은 것은?",
    ["자기 즐거움은 지키면서 내줄 수 있는 돈", "아내의 즐거움을 빼앗지 않고 아낄 수 있는 돈", "즐거움을 위해 더 모아야 할 돈", "자기 즐거움을 포기하고 내줄 돈"],
    "spare는 '내주다', deprive himself of B는 '자기에게서 B를 빼앗다'이다. without과 합쳐 자기 즐거움은 지키면서 내줄 돈이다.",
    "진달래T 학습지7 2쪽 본문 · 단어 필기(deprive A of B, spare 할애하다, calculate)"], // 심화
  // ── 단어카드 2차 ──
  [W5, "Their prescriptive norms about a ‘correct’ version of English have dominated our channels of communication. If you wanted your voice to be heard by the public, you had to work within their limits, [[conforming to the strict expectations of either print or broadcast media]].",
    "예전에 대중에게 목소리를 내려면 어떻게 해야 했는지로 알맞은 것은?",
    ["인쇄나 방송 중 한 매체의 엄격한 기대에 맞춰야 했다", "은어를 써서 매체의 엄격한 기대를 깨야 했다", "인쇄와 방송 두 매체에 모두 맞춰야 했다", "매체에 맞는 기준을 직접 새로 정해야 했다"],
    "either A or B는 둘 중 하나다. 인쇄든 방송이든 한 매체의 엄격한 기준에 맞춰야(conform to) 했다.",
    "진달래T 학습지5 1쪽 본문 · 2쪽 단어 필기(prescriptive 규정적인, norm 규범, conform to 순응하다), 파란 필기 5번 · 7번"], // 심화
  [W5, "Anybody and everybody can become a [[public figure]] on the new communicative platforms, meaning that nobody’s left to enforce the old rules.",
    "public figure의 뜻으로 알맞은 것은?",
    ["공인(널리 알려진 사람)", "공공 통계 수치", "공공 조형물", "공무원"],
    "public figure는 '공인'이다. figure는 여기서 '인물'이다.",
    "진달래T 학습지5 1쪽 본문 · 2쪽 단어 필기(figure 모형, 인물, 수치 / public figure 공인)"], // 개념
  [W5, "Content creators also come from [[a greater variety of]] backgrounds than people working in traditional media. This means that slang can more naturally go [[beyond]] the economic and social barriers that once limited its growth.",
    "은어가 더 자연스럽게 퍼질 수 있는 이유로 알맞은 것은?",
    ["제작자들의 배경이 더 다양해서", "제작자들이 경제적 장벽을 없애 줘서", "제작자들이 전통 매체 출신이라서", "제작자들이 지역적으로 가까워서"],
    "a variety of는 '다양한'이다. 배경이 다양한 사람들이 쓰니 은어가 계층의 벽을 넘어 퍼진다.",
    "진달래T 학습지5 1쪽 본문 · 2쪽 단어 필기(a variety of = various, beyond ~너머)"], // 추론
  [W5, "The [[loose]] social networks that previously connected us [[geographically]] are simply stronger online, and memes are now [[transmitted]] at rapid pace.",
    "이 문장의 내용으로 알맞은 것은?",
    ["사는 곳 따라 느슨했던 관계망이 온라인에선 더 강하다", "온라인에서도 사는 곳이 가까운 사람끼리만 이어진다", "관계망이 느슨해서 밈이 천천히 퍼진다", "지역 관계망은 사라지고 온라인 관계만 남았다"],
    "loose는 '느슨한'이다. 사는 곳을 따라 느슨했던 관계망이 온라인에서는 더 강해졌다.",
    "진달래T 학습지5 1쪽 본문 · 42번 빨간 필기(weaker → stronger) · 2쪽 단어 필기(loose, geographically, transmit)"], // 심화
  [W6, "You’re suited up and about to go on a spacewalk to [[conduct]] experiments in space.",
    "conduct의 뜻으로 알맞은 것은?",
    ["수행하다", "지휘하다", "안내하다", "(열·전기를) 전달하다"],
    "conduct는 목적어 experiments와 묶여 '(실험을) 수행하다'이다.",
    "진달래T 학습지6 1쪽 본문 · 단어 필기(conduct 수행하다 = perform)"], // 개념
  [W6, "When his helmet started filling up with water (probably because of a [[fault]] within the spacesuit’s cooling system), his spacewalk had to be canceled.",
    "fault의 뜻으로 알맞은 것은?",
    ["결함", "(누군가의) 잘못", "구멍", "갈라진 틈"],
    "fault는 여기서 '결함'이다. 우주복 냉각 장치 안의 결함 때문에 헬멧에 물이 찼다.",
    "진달래T 학습지6 2쪽 본문 · 단어 필기(fault 결함, puncture 구멍)"], // 개념
  [W6, "Astronauts go through countless hours of training for spacewalks to [[familiarize themselves with]] the route they will take after leaving the airlock.",
    "우주비행사가 훈련하는 목적으로 알맞은 것은?",
    ["에어록을 나간 뒤 갈 경로에 스스로 익숙해지려고", "에어록 밖 경로를 동료에게 익히게 하려고", "경로를 따라 우주복을 정거장에 묶으려고", "셀 수 없이 많은 경로를 모두 외우려고"],
    "familiarize A with B는 'A를 B에 익숙하게 하다'이다. A가 themselves라서 자신이 경로에 익숙해진다.",
    "진달래T 학습지6 2쪽 본문 · 단어 필기(familiarize, route, go through, countless), 파란 필기 8번(재귀대명사)"], // 추론
  [W6, "Chris Hadfield describes the importance of [[rationalization]] in overcoming fear. This involves asking questions about the logic of one’s fear.",
    "이 글에서 rationalization이 뜻하는 것으로 알맞은 것은?",
    ["두려움이 논리적으로 맞는지 따져 묻는 것", "두려움을 그럴듯한 핑계로 덮는 것", "두려운 상황에 반복해서 부딪히는 것", "두려움을 참고 견디는 연습"],
    "rationalization은 합리적으로 따지는 과정이다. 바로 뒤 문장이 '두려움의 논리를 질문하는 것'이라고 풀어 준다.",
    "진달래T 학습지6 3쪽 본문 · 빨간 필기(rational 합리적인, rationalize, rationalization 합리화)"], // 추론
  [W6, "The process involves gradually exposing yourself to the source of your fear, often with a therapist to [[demonstrate]] and guide you along each stage of the therapy.",
    "demonstrate의 뜻으로 알맞은 것은?",
    ["시범을 보이다", "시위하다", "입증하다", "처방하다"],
    "demonstrate는 여기서 '시범을 보이다'이다. guide(이끌다)와 나란히 단계마다 보여 주며 이끈다.",
    "진달래T 학습지6 4쪽 본문 · 단어 필기(demonstrate 시위하다, 입증하다, 시범 보이다 — '시범' 네모)"], // 개념
  [W6, "If you have arachnophobia, you can research how many species of spiders in your [[immediate environment]] are likely to be poisonous (probably very few).",
    "밑줄 친 말과 바꿔 쓸 수 있는 것은?",
    ["surroundings", "conditions", "emergencies", "exposure"],
    "immediate는 '바로 가까이의'라서 immediate environment는 내 바로 주변, 곧 surroundings다.",
    "진달래T 학습지6 3쪽 본문 · 단어 필기(immediate environments = surroundings)"], // 개념
  [W7, "At first, Mathilde examined the pieces with hesitation, uncertain which would best [[complement]] her dress.",
    "마틸드가 망설인 이유로 알맞은 것은?",
    ["어느 것이 드레스와 가장 잘 어울릴지 몰라서", "어느 것이 드레스를 가장 잘 칭찬해 줄지 몰라서", "어느 것이 드레스 값을 채워 줄지 몰라서", "어느 것이 드레스를 가장 잘 가려 줄지 몰라서"],
    "complement는 '보완하다'이다. 드레스와 잘 어울릴 장신구를 고르는 중이다.",
    "진달래T 학습지7 2쪽 본문 · 단어 필기(complement 보완하다 / compliment 칭찬하다, hesitation, uncertain)"], // 개념
  [W7, "Although she had bought a beautiful dress, she remained dissatisfied, for she had no jewelry. Without it, she feared, her appearance would [[betray]] her [[humble]] circumstances.",
    "마틸드가 걱정한 것으로 알맞은 것은?",
    ["초라한 형편이 드러날까 봐", "겸손한 성품이 드러날까 봐", "초라한 형편을 배신할까 봐", "겸손한 성품을 배신할까 봐"],
    "betray는 여기서 '드러내다', humble circumstances는 '초라한 형편'이다.",
    "진달래T 학습지7 2쪽 본문 · 단어 필기(betray 드러내다, humble 초라한, appearance, dissatisfied)"], // 추론
  [W7, "“Would you [[mind]] lending me this one?” she asked.\n“Of course not,” Madame Forestier replied.",
    "포레스티에 부인의 대답이 뜻하는 것은?",
    ["괜찮아, 빌려줄게", "안 돼, 빌려줄 수 없어", "응, 그건 좀 꺼려져", "생각해 보고 알려 줄게"],
    "mind -ing는 '~하는 것을 꺼리다'이다. Of course not은 '전혀 안 꺼려', 곧 빌려준다는 뜻이다.",
    "진달래T 학습지7 2쪽 본문 · 단어 필기(mind -ing ~하는 것을 꺼리다)"], // 추론
  [W7, "She moved through the crowded rooms, [[intoxicated]] by the admiration, as though she had finally entered the world to which she had always believed she belonged.",
    "밑줄 친 부분이 나타내는 마틸드의 상태는?",
    ["찬사에 도취되어 있다", "술에 취해 있다", "찬사에 지쳐 있다", "찬사가 부끄럽다"],
    "intoxicated by the admiration은 '찬사에 도취된'이다.",
    "진달래T 학습지7 3쪽 본문 · 단어 필기(intoxicated 도취된, exhaust, Embarrassed, as though)"], // 개념
  [W7, "The couple [[dismissed]] their servant and moved into a smaller apartment.",
    "부부가 한 일로 알맞은 것은?",
    ["하인을 내보냈다", "하인의 말을 무시했다", "하인을 데리고 이사했다", "하인에게 집을 맡겼다"],
    "dismiss는 여기서 '해고하다'이다. 빚을 갚으려고 하인을 내보낸 절약 장면이다.",
    "진달래T 학습지7 4쪽 본문 · 단어 필기(dismiss 해고하다)"], // 개념
  [W7, "Her friend gave a [[cry]] of astonishment.\n“Oh, my poor Mathilde! How you have changed!”",
    "포레스티에 부인이 한 일로 알맞은 것은?",
    ["깜짝 놀라 소리를 질렀다", "놀라서 울음을 터뜨렸다", "안쓰러워 눈물을 흘렸다", "놀라서 말을 잇지 못했다"],
    "give a cry of astonishment는 '놀라서 소리를 지르다'이다. 여기서 cry는 명사 '외침'이다.",
    "진달래T 학습지7 5쪽 본문 · 단어 필기(cry 외침, 비명 / astonishment 놀람)"], // 개념
  [W7, "[[Rather than]] expressing gratitude, she placed the invitation on the table and looked at her husband with [[dismay]].",
    "초대장을 받은 마틸드의 반응으로 알맞은 것은?",
    ["고마워하기는커녕 실망한 눈으로 남편을 봤다", "고맙다고 한 뒤 놀란 눈으로 남편을 봤다", "감사 인사 대신 기쁜 얼굴로 남편을 봤다", "초대장을 정중히 놓고 남편에게 고마워했다"],
    "rather than A는 'A하기는커녕'이고, dismay는 '실망, 당황'이다.",
    "진달래T 학습지7 1쪽 본문 · 단어 필기(dismay 실망, gratitude 감사, Rather than ~하지 않고, delight)"], // 추론
  [W7, "Yet she found herself living in circumstances [[far removed from]] the world to which she believed she belonged.",
    "마틸드의 처지로 알맞은 것은?",
    ["속한다고 믿은 세계와 동떨어진 형편", "원래 속했던 세계에서 쫓겨난 형편", "속한 세계에서 멀리 이사 온 형편", "속한 세계를 스스로 떠나온 형편"],
    "far removed from은 '~와 동떨어진'이다. 자기가 속한다고 믿은(believed) 세계와 동떨어진 형편이다.",
    "진달래T 학습지7 1쪽 본문 · 단어 필기(remove 제거하다, belong to ~에 속하다, circumstance 상황)"], // 추론
  // ── 문법카드 시범 ──
  [G5, "(A) The role of ‘slang’ in popular culture has fundamentally changed ______ the internet.\n(B) ______ the emergence of Standard English, the rule makers of language have been in charge.",
    "(A), (B)에 들어갈 말로 알맞은 것은?",
    ["because of – Since", "because – Since", "because of – For", "because – For"],
    "(A) 뒤에 명사만 오니 전치사 because of, (B)는 현재완료와 함께 시작점을 말하니 Since다.",
    "진달래T 학습지5 1쪽 본문 · 파란 필기 1번(because of = due to = owing to), 2번(since 접속사/전치사)"], // 개념
  [G5, "If you wanted your voice ______ by the public, you had to work within their limits.",
    "빈칸에 알맞은 것은?",
    ["to be heard", "to hear", "be heard", "hear"],
    "want O to V이고, 목소리는 대중에게 '들리는' 대상이라 수동 to be heard다.",
    "진달래T 학습지5 1쪽 본문 · 파란 필기 3번(want O to V, voice to be heard 수동태)"], // 추론
  [G5, "We regularly use words like ‘function’ and ‘side-eye,’ and our influence both legitimizes these terms and ______ them a large platform to spread quicker.",
    "빈칸에 알맞은 것은?",
    ["gives", "giving", "to give", "give"],
    "both A and B는 병렬이다. A가 legitimizes이니 B도 주어에 맞춘 gives다.",
    "진달래T 학습지5 1쪽 본문 · 파란 필기 7번(both A and B)"], // 개념
  [G5, "…our influence gives them a large platform to spread quicker than they [[could have]] before.",
    "밑줄 친 부분을 살려 해석한 것으로 알맞은 것은?",
    ["예전에 퍼질 수 있었던 것보다 더 빨리", "예전에 퍼졌어야 했던 것보다 더 빨리", "예전엔 퍼지지 못했지만 이제 더 빨리", "앞으로 퍼질 수 있을 것보다 더 빨리"],
    "could have 뒤에 spread가 생략됐다. could have p.p.는 '과거에 ~할 수 있었다'이다.",
    "진달래T 학습지5 1쪽 본문 · 파란 필기 8번(could have p.p., spread 생략 표시)"], // 추론
  [G6, "(A) Spacesuits all have mini-jetpacks that allow the spacewalker ______ back to the station.\n(B) Hadfield describes how repeated practice also helped him ______ his fear.",
    "(A), (B)에 들어갈 말로 알맞은 것은?",
    ["to get – overcome", "get – overcome", "to get – overcoming", "get – overcoming"],
    "allow는 allow O to V, help는 help O (to) V라서 to get – overcome이다.",
    "진달래T 학습지6 2쪽 · 3쪽 본문 · 파란 필기 10번(allow O to V), 13번(help O (to) V)"], // 추론
  [G6, "When his helmet was removed, they found that it contained [[as much as]] two cups (half a liter) of fluid.",
    "밑줄 친 부분을 살려 해석한 것으로 알맞은 것은?",
    ["무려 두 컵이나 되는 물", "겨우 두 컵밖에 안 되는 물", "두 컵이 채 안 되는 물", "두 컵보다 훨씬 많은 물"],
    "as much as + 수량은 '무려 ~만큼이나'로 양이 많음을 강조한다.",
    "진달래T 학습지6 2쪽 본문 · 파란 필기 7번(as 형/부 as)"], // 개념
  [G7, "“No, I would rather not go at all than appear so poorly dressed among women who have everything.”",
    "마틸드의 말이 뜻하는 것으로 알맞은 것은?",
    ["초라하게 입고 나타나느니 아예 안 가겠다", "아예 안 가느니 초라하게라도 가겠다", "초라하게 입느니 잠깐만 들렀다 오겠다", "가고 싶지 않지만 초라하게라도 가겠다"],
    "would rather A than B는 'B하느니 차라리 A하겠다'이다. A가 not go at all이다.",
    "진달래T 학습지7 2쪽 본문 · 파란 필기 6번(would rather A than B), 7번(not at all → never)"], // 추론
  [G7, "She spent her days imagining the life she might have led [[had fortune been kinder to her]].",
    "밑줄 친 부분과 뜻이 같은 것은?",
    ["if fortune had been kinder to her", "if fortune was kinder to her", "if fortune has been kinder to her", "if fortune would be kinder to her"],
    "had fortune been은 if가 빠진 가정법 과거완료(= if fortune had been)다.",
    "진달래T 학습지7 1쪽 본문 · 파란 필기 3번(had fortune been = if fortune had been, 가정법 과거완료)"], // 추론
  [G7, "[[As Irene had never traveled abroad before]], she felt nervous at the airport.",
    "밑줄 친 부분을 분사구문으로 바르게 바꾼 것은?",
    ["Never having traveled abroad before", "Never traveling abroad before", "Never having been traveled abroad before", "Irene never having traveled abroad before"],
    "had traveled가 felt보다 먼저라 Having p.p.를 쓴다. 주어가 같아 빼고, 부정어 never는 분사 앞에 둔다.",
    "진달래T 학습지7 6쪽 연습 5번 · 4쪽 파란 필기 18번(having p.p. → 6쪽)"], // 심화
  ['역접', "",
    "'비가 많이 왔지만 경기는 계속되었다.'를 영작한 문장으로 어법상 알맞은 것은?",
    ["Despite the heavy rain, the game continued.", "Despite it rained heavily, the game continued.", "It rained heavily, however the game continued.", "However it rained heavily, the game continued."],
    "despite는 전치사라 뒤에 명사(구) the heavy rain이 온다.",
    "진달래T 추가 1번 학습지 2-(1) 역접 ①②③ · 3번 표(연결사 / 접속사)"], // 심화
  // ── 문법카드 2차 ──
  [G5, "If you wanted your voice to be heard by the public, you had to work within their limits, [[conforming]] to the strict expectations of either print or broadcast media.",
    "conforming의 의미상 주어로 알맞은 것은?",
    ["you", "the rule makers", "their limits", "the public"],
    "분사구문은 주절 주어와 같을 때 주어를 뺀다. 주절 주어가 you다.",
    "진달래T 학습지5 1쪽 본문 · 파란 필기 4번(분사구문)"], // 추론
  [G5, "TV presenters and journalists might not have been able to use slang, but content creators [[can]].",
    "can 뒤에 생략된 말로 알맞은 것은?",
    ["use slang", "be able to use slang", "have used slang", "not use slang"],
    "앞 절의 use slang이 반복되어 생략됐다.",
    "진달래T 학습지5 1쪽 본문 · 파란 필기 6번(can (use slang))"], // 개념
  [G5, "If you wanted your voice to be heard by the public, you had to work within their limits, conforming to the strict expectations of either print or broadcast media. [[Social media completely broke that barrier.]] The playing field is now level, and public access is democratized.",
    "that barrier가 가리키는 것으로 알맞은 것은?",
    ["매체의 엄격한 기준에 맞춰야만 대중에게 말할 수 있던 것", "은어가 지역마다 달라 멀리 퍼지지 못한 것", "콘텐츠 제작자가 방송에 나갈 수 없던 것", "표준 영어를 배우기가 어려웠던 것"],
    "that barrier는 바로 앞 문장, 곧 매체의 기준에 맞춰야만 대중에게 말할 수 있던 것을 가리킨다.",
    "진달래T 학습지5 1쪽 빨간 박스 · 2쪽 빨간 필기(기점으로 흐름이 바뀜, 매우 중요)"], // 심화
  [G5, "Content creators also come from a greater variety of backgrounds than people working in traditional media. This means that slang can more naturally go beyond the economic and social barriers that once limited [[its]] growth.",
    "its가 가리키는 것은?",
    ["slang", "the economic and social barriers", "traditional media", "content creators"],
    "its는 단수 대명사이고, 장벽 때문에 성장이 막혔던 것은 slang이다.",
    "진달래T 학습지5 1쪽 본문 · 빨간 필기(its → slang)"], // 개념
  [G5, "(A) …conforming to the strict expectations of either print ______ broadcast media.\n(B) …our influence both legitimizes these terms ______ gives them a large platform.",
    "(A), (B)에 들어갈 말로 알맞은 것은?",
    ["or – and", "nor – and", "and – or", "or – but"],
    "either A or B, both A and B로 짝이 정해져 있다.",
    "진달래T 학습지5 1쪽 본문 · 파란 필기 5번(either A or B), 7번(both A and B)"], // 개념
  [G6, "You’re an astronaut on a space station. You’re [[suited up and about to go]] on a spacewalk to conduct experiments in space.",
    "밑줄 친 부분의 해석으로 알맞은 것은?",
    ["우주복을 다 갖춰 입고 막 우주 유영을 나가려는 참이다", "우주복을 입은 채 우주 유영을 다녀왔다", "우주복을 입고 우주 유영에 대해 이야기하는 중이다", "우주복을 입다가 우주 유영을 그만두려 한다"],
    "suit up은 '갖춰 입다', be about to V는 '막 ~하려는 참이다'이다.",
    "진달래T 학습지6 1쪽 본문 · 파란 필기 1번(V+up), 2번(be about to V)"], // 개념
  [G6, "(A) Detaching ______ the spacecraft and getting lost in space?\n(B) Spacesuits are also directly tethered ______ the space station.",
    "(A), (B)에 들어갈 말로 알맞은 것은?",
    ["from – to", "to – from", "from – from", "to – to"],
    "detach는 '~에서 떨어지다'라 from, tether는 '~에 묶다'라 to다.",
    "진달래T 학습지6 1쪽 · 2쪽 본문 · 파란 필기 3번(detach from / attach to)"], // 개념
  [G6, "Perhaps [[none of these]] can compare to the situation depicted in Gravity, the highly successful science fiction film.",
    "밑줄 친 부분을 살려 해석한 것으로 알맞은 것은?",
    ["이것들 중 어느 것도 영화 속 상황에 비할 수 없을 것이다", "이것들 중 몇몇만 영화 속 상황에 비할 수 있을 것이다", "이것들을 모두 합쳐야 영화 속 상황과 비슷할 것이다", "영화 속 상황은 이것들 중 무엇과도 비슷할 것이다"],
    "none of + 복수는 '그중 어느 것도 ~않다'이다.",
    "진달래T 학습지6 1쪽 본문 · 파란 필기 4번(none of (복수) can V)"], // 개념
  [G6, "In the movie, two astronauts are stranded in space. They have no way of ______ Earth.",
    "빈칸에 알맞은 것은?",
    ["contacting", "contacting to", "contacting with", "contact"],
    "contact는 타동사라 바로 목적어가 오고, 전치사 of 뒤라 동명사 contacting이다.",
    "진달래T 학습지6 1쪽 본문 · 빨간 필기(contacting Earth: to X, with X)"], // 개념
  [G7, "(A) Yet she found ______ living in circumstances far removed from the world to which she believed she belonged.\n(B) Astronauts go through countless hours of training to familiarize ______ with the route.",
    "(A), (B)에 들어갈 말로 알맞은 것은?",
    ["herself – themselves", "her – them", "herself – them", "her – themselves"],
    "주어와 목적어가 같은 사람이면 재귀대명사를 쓴다. she → herself, Astronauts → themselves.",
    "진달래T 학습지7 1쪽 파란 필기 1번 · 학습지6 2쪽 파란 필기 8번(재귀대명사, S V O에서 S = O일 때)"], // 추론
  [G6, "",
    "'하지만 만약 우주복이 어떻게든 정말 떨어져 나간다 해도, 다시 돌아올 방법은 있다.'를 영작한 문장으로 어법상 알맞은 것은?",
    ["However, if a spacesuit does somehow detach, there is still a way back in.", "However a spacesuit does somehow detach, there is still a way back in.", "However, if a spacesuit does somehow detaches, there is still a way back in.", "If a spacesuit does somehow detach, however there is still a way back in."],
    "however는 연결사라 콤마와 함께 문장 앞에 오고, 두 절은 if가 잇는다. 강조 does 뒤에는 원형 detach가 온다.",
    "진달래T 학습지6 2쪽 본문 · 파란 필기 9번(however 연결사, if 접속사)"], // 심화
  [G6, "[[Given]] the unpredictable risks of space missions, how do astronauts train to deal with the feeling of fear?",
    "Given의 뜻으로 알맞은 것은?",
    ["~을 고려하면", "~이 주어진다면", "~을 받은 뒤에", "~에도 불구하고"],
    "Given + 명사는 considering처럼 '~을 고려하면'이다.",
    "진달래T 학습지6 2쪽 본문 · 파란 필기 11번(Given 전치사 = considering)"], // 개념
  [G6, "(A) Hadfield describes [[how]] repeated practice also helped him overcome his fear.\n(B) You can research [[how]] many species of spiders in your immediate environment are likely to be poisonous.",
    "(A)의 how와 바꿔 쓸 수 있는 말과 (B)의 how의 뜻을 바르게 짝지은 것은?",
    ["the way – 얼마나", "the way how – 얼마나", "the way – 어떻게", "the way how – 어떻게"],
    "(A) 방법의 how는 the way로 바꿀 수 있고, (B)는 how many로 묶여 '얼마나'다.",
    "진달래T 학습지6 3쪽 본문 · 파란 필기 12번(the way, 관계부사), 16번(how 어떻게(부) ≠ the way)"], // 심화
  [G6, "“We knew everything about the spacesuit and we trained underwater thousands of times. [[And]] we don’t just practice things going right, we practice things going wrong all the time.”",
    "밑줄 친 And에 대한 설명으로 알맞은 것은?",
    ["등위접속사인데 말로 이어 가다 보니 문장 앞에 온 구어체다", "however 같은 연결사라 문장 앞이 원래 자리다", "앞 문장의 이유를 나타내는 접속사다", "강조하려고 문장을 도치한 표시다"],
    "and는 등위접속사라 원래 두 절 사이에 온다. 인용문은 말한 그대로라 이어 말하다 문장 앞에 왔다.",
    "진달래T 학습지6 3쪽 파란 필기 14번(구어체에서 흐르듯 나옴) · 추가 1번 학습지 3번 표(* 등위접속사는 문장 중간에만)"], // 개념
  [G6, "(A) Hadfield recommends a similar approach ______ more everyday fears.\n(B) Mathilde hesitated before ______. Nevertheless, she decided that she would speak to her.",
    "(A), (B)에 들어갈 말로 알맞은 것은?",
    ["to overcoming – approaching her", "to overcome – approaching her", "to overcoming – approaching to her", "to overcome – approaching to her"],
    "명사 approach는 approach to + 동명사(to는 전치사), 동사 approach는 타동사라 바로 목적어가 온다.",
    "진달래T 학습지6 3쪽 파란 필기 15번(approach 동사 X, 명사) · 학습지7 4쪽 본문"], // 추론
  [G6, "Increasing familiarity with the source of your fear will help you to feel confident that it is irrational. Gradually, it will start to lose its power over you.",
    "이 내용과 뜻이 같은 문장은?",
    ["The more familiar you become with your fear, the weaker it grows.", "The more you fear something, the more familiar it becomes.", "Once you feel your fear is rational, it loses its power.", "You should avoid your fear until it loses its power."],
    "익숙해질수록 두려움이 힘을 잃는다는 내용을 'the 비교급, the 비교급'으로 말한 문장이다.",
    "진달래T 학습지6 4쪽 본문 · 3쪽 파란 필기 17번(말은 달라도 표현은 비슷)"], // 심화
  [G6, "In addition, [[repeated exposure to the feared situation or object]] can help to reduce your fear.",
    "Hadfield의 우주 훈련에서 밑줄 친 방법에 해당하는 것은?",
    ["일이 잘못되는 상황을 물속에서 수천 번 연습한 것", "우주복에 대해 모든 것을 알아 둔 것", "두려움이 논리적인지 따져 물은 것", "주변 거미 중 독거미가 몇 종인지 조사한 것"],
    "물속에서 수천 번 일이 잘못되는 상황을 연습한 것이 반복 노출이다.",
    "진달래T 학습지6 3쪽 본문 · 파란 필기 18번(위 문단 속 표현 비슷)"], // 추론
  [G6, "Chris Hadfield, [[former NASA astronaut and author of An Astronaut’s Guide to Life on Earth]], describes the importance of rationalization in overcoming fear.",
    "밑줄 친 부분의 역할로 알맞은 것은?",
    ["Chris Hadfield를 풀어 설명하는 동격", "문장의 주어", "describes의 목적어", "Chris Hadfield와 다른 인물"],
    "콤마 사이의 명사구가 앞의 Chris Hadfield를 다시 설명하는 동격이다.",
    "진달래T 학습지6 3쪽 본문 · 빨간 필기(S, former 이전의, V 표시)"], // 개념
  [G6, "“[[Next time]] you see a spider web,” Hadfield suggests, “have a good look — make sure it’s not a black widow spider — and then walk into it.”",
    "Next time의 쓰임으로 알맞은 것은?",
    ["절을 이끌어 '다음에 ~할 때'(when처럼)", "부사 '다음번에'로 혼자 쓰임", "문장의 주어", "have의 목적어"],
    "Next time + 주어 + 동사는 when처럼 절을 이끌어 '다음에 ~할 때'이다.",
    "진달래T 학습지6 3쪽 파란 필기 19번(접속사) · 2쪽 6번(when 접속사)"], // 개념
  [G7, "(A) Her marriage to a minor clerk had left her with ______ hope of enjoying the comforts she so desperately desired.\n(B) For a ______ glorious hours, she forgot the small apartment and the worn furniture.",
    "(A), (B)에 들어갈 말로 알맞은 것은?",
    ["little – few", "a little – few", "little – little", "a little – little"],
    "(A)는 희망이 '거의 없었다'라 셀 수 없는 명사에 쓰는 little, (B)는 셀 수 있는 hours라 few다.",
    "진달래T 학습지7 1쪽 파란 필기 2번(a little ≠ little), 3쪽 13번(a few 와 a little)"], // 추론
  [G7, "…she could not bear the thought that she has to endure [[such an ordinary existence]].",
    "밑줄 친 부분과 같은 뜻으로 어법상 알맞은 것은?",
    ["so ordinary an existence", "such ordinary an existence", "so an ordinary existence", "an such ordinary existence"],
    "such a + 형용사 + 명사 = so + 형용사 + a + 명사다.",
    "진달래T 학습지7 1쪽 본문 · 파란 필기 4번(such a(n) 형 명 = so 형 a(n) 명 that)"], // 개념
  [G7, "The worst, she believed, was over. She was soon to discover how mistaken [[she had been]].",
    "밑줄 친 부분을 살려 해석한 것으로 알맞은 것은?",
    ["그녀는 그때까지 자기가 얼마나 착각하고 있었는지 곧 알게 될 참이었다", "그녀는 곧 자기가 얼마나 착각하게 될지 알아냈다", "그녀는 자기가 착각했다는 것을 이미 알고 있었다", "그녀는 곧 착각에서 벗어나 안심하게 되었다"],
    "had been(대과거)은 discover보다 앞선 착각이고, was to V는 '~하게 될 참이었다'이다.",
    "진달래T 학습지7 4쪽 본문 · 파란 필기 17번(대과거), 2쪽 5번(대과거: 과거보다 앞선 과거)"], // 추론
  [G7, "Although she had bought a beautiful dress, [[she remained dissatisfied, for she had no jewelry]].",
    "밑줄 친 부분과 같은 뜻으로 어법상 알맞은 것은?",
    ["She had no jewelry, so she remained dissatisfied.", "She had no jewelry, for she remained dissatisfied.", "For she had no jewelry, she remained dissatisfied.", "She remained dissatisfied, so she had no jewelry."],
    "for는 '결과, for 원인', so는 '원인, so 결과'다.",
    "진달래T 학습지7 2쪽 파란 필기 8번(= for) · 추가 1번 학습지 초록 필기(원인 so 결과, 결과 for 원인), 3번 표 *"], // 심화
  [G7, "As she lifted it from its case, the stones seemed to catch the light from every direction, and she could not help ______ how admired she would be wearing it.",
    "빈칸에 들어갈 말과 그 뜻을 바르게 짝지은 것은?",
    ["imagining – 상상하지 않을 수 없었다", "to imagine – 상상하지 않을 수 없었다", "imagining – 상상하는 걸 도울 수 없었다", "to imagine – 상상하는 걸 도울 수 없었다"],
    "cannot help -ing는 '~하지 않을 수 없다'이다.",
    "진달래T 학습지7 2쪽 본문 · 파란 필기 9번(cannot help -ing)"], // 개념
  [G7, "Her dress fitted her beautifully, and the necklace glittered at her throat, making her ______ more elegant.",
    "빈칸에 알맞은 것은?",
    ["appear", "to appear", "appearing", "appeared"],
    "사역동사 make는 make O 원형을 쓴다.",
    "진달래T 학습지7 3쪽 본문 · 파란 필기 12번(make O 동사원형)"], // 개념
  [G7, "Her husband, meanwhile, had spent much of the evening waiting quietly in a side room. He was [[content]] to see Mathilde happy.",
    "밑줄 친 content의 쓰임으로 알맞은 것은?",
    ["형용사 '만족하는'(= contented)", "명사 '내용'", "동사 '만족시키다'", "명사 '목차'"],
    "be동사 뒤 보어 자리라 형용사 '만족하는'이다. be content to V는 '~해서 만족하다'다.",
    "진달래T 학습지7 3쪽 본문 · 파란 필기 14번(= contented)"], // 개념
  [G7, "[[Having no idea how to explain what had happened]], Mathilde wrote to Madame Forestier.",
    "밑줄 친 부분을 절로 바르게 바꾼 것은?",
    ["Because she had no idea how to explain what had happened", "Because she had had no idea how to explain what had happened", "After she had no idea how to explain what had happened", "Because Madame Forestier had no idea how to explain what had happened"],
    "Having + 명사라 동사 have(가지다)의 분사다. 주절과 같은 때라 had, 이유라 because, 주어는 Mathilde다.",
    "진달래T 학습지7 3쪽 본문 · 파란 필기 15번(Because/As/Since + she had)"], // 심화
  [G7, "Mathilde wrote to Madame Forestier, saying that the clasp of the necklace had broken and that she [[was having it repaired]].",
    "밑줄 친 부분의 뜻으로 알맞은 것은?",
    ["목걸이를 수리 맡기는 중이다", "목걸이를 직접 고치는 중이다", "목걸이가 이미 다 고쳐졌다", "목걸이 수리를 부탁받은 중이다"],
    "have O p.p.는 'O를 ~되게 하다'다. 목걸이가 수리되니 맡겨 고치는 중이다.",
    "진달래T 학습지7 3쪽 본문 · 파란 필기 16번(have O repaired 사역)"], // 개념
  [G7, "[[As Emma was nervous about the presentation]], she spoke very slowly.",
    "밑줄 친 부분을 분사구문으로 바르게 바꾼 것은?",
    ["Being nervous about the presentation", "Having nervous about the presentation", "Been nervous about the presentation", "Emma being nervous about the presentation"],
    "be동사 was는 Being이 되고, 두 절이 같은 때라 단순 분사다.",
    "진달래T 학습지7 6쪽 연습 7번"], // 추론
  [G7, "[[Because I lost my phone yesterday]], I have to use my old one now.",
    "밑줄 친 부분을 분사구문으로 바르게 바꾼 것은?",
    ["Having lost my phone yesterday", "Losing my phone yesterday", "Lost my phone yesterday", "Having been lost my phone yesterday"],
    "잃어버린 일(어제)이 have to(지금)보다 먼저라 Having p.p.를 쓰고, 주어 I가 같아 뺀다.",
    "진달래T 학습지7 6쪽 연습 6번"], // 추론
  [G7, "She moved through the crowded rooms, intoxicated by the admiration, [[as though]] she had finally entered the world to which she had always believed she belonged.",
    "as though의 뜻으로 알맞은 것은?",
    ["마치 ~인 것처럼", "~했기 때문에", "~했을 때", "~했는데도"],
    "as though(= as if)는 '마치 ~인 것처럼'이다.",
    "진달래T 학습지7 3쪽 본문 · 단어 필기(as though 마치 ~인 것처럼) · 추가 1번 학습지 역접 though"], // 추론
  ['인과', "",
    "'길이 막혀서 우리는 늦게 도착했다.'를 영작한 문장으로 어법상 알맞지 않은 것은?",
    ["Because of the road was blocked, we arrived late.", "The road was blocked. Therefore, we arrived late.", "We arrived late because the road was blocked.", "Due to the blocked road, we arrived late."],
    "because of는 전치사라 뒤에 절이 올 수 없다.",
    "진달래T 추가 1번 학습지 2-(2) 인과 ①②③"], // 추론
  ['자주 쓰는 연결사와 접속사', "Astronauts practice things going wrong all the time. ______, they can stay calm in real emergencies.",
    "빈칸에 알맞은 연결사는?",
    ["As a result", "Instead", "Meanwhile", "Otherwise"],
    "잘못되는 상황을 연습한 결과 실제 비상에서 침착할 수 있으니 인과·결과 As a result다.",
    "진달래T 추가 1번 학습지 3번 표 · 학습지6 3쪽 내용"], // 개념
  ['자주 쓰는 연결사와 접속사', "Spacesuits are directly tethered to the space station. ______, astronauts could float away into outer space.",
    "빈칸에 알맞은 연결사는?",
    ["Otherwise", "Moreover", "As a result", "Meanwhile"],
    "Otherwise는 '그렇지 않으면', 곧 '묶여 있지 않으면'이다.",
    "진달래T 추가 1번 학습지 3번 표(대안 instead, otherwise / 조건 if, unless) · 학습지6 2쪽 내용"], // 추론
];
