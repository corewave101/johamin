import type { SubjectGroup } from './swipe-subjects';
import { socialJoFinalCards, socialJoFinalWritten } from './social-jo-final-cards';
import { chemistryFinalCards, chemistryFinalWritten } from './chemistry-final-cards';
import { socialSungFinalCards, socialSungFinalWritten } from './social-sung-final-cards';
import { englishFinalCards, englishFinalWritten } from './english-final-cards';
import { englishFinalWordCards } from './english-final-words';
import { mathTrigFinalCards, mathTrigFinalWritten } from './math-trig-final-cards';
import { astronomyJeonFinalCards, astronomyJeonFinalWritten } from './astronomy-jeon-final-cards';
import { astronomyHwangFinalCards, astronomyHwangFinalWritten } from './astronomy-hwang-final-cards';
import { physicsYangFinalCards, physicsYangFinalWritten } from './physics-yang-final-cards';
import { koreanFinalCards, koreanFinalWritten } from './korean-final-cards';
import { biologyJoFinalCards, biologyJoFinalWritten, biologyJoBasicFinalCards } from './biology-jo-final-cards';
import { biologyParkFinalCards } from './biology-park-final-cards';
import { biologyParkBasicFinalCards } from './biology-park-basic-final-cards';

// 기말고사 메뉴. 중간고사 카드(data/swipe-subjects.ts의 subjectMenu)는 /midterm/ 보관함으로 옮겼다.
// 처음 화면에서 ↓는 뒤로 갈 곳이 없어서 수학 자리로 쓴다(↑는 중간고사 바로가기).
// 처음 화면에서 ↓는 뒤로 갈 곳이 없어서 수학 자리로 쓴다(↑는 중간고사 바로가기).
// 카드가 없는 덱은 '준비 중'으로 보인다. 카드는 아래 덱 id로 넣는다(DB의 deck_id도 같은 id). 중간고사 덱 id는 다시 쓰지 않는다.
export const finalMenu: SubjectGroup = {
  id: 'root', kind: 'group', name: '과목 선택', direction: 'up', symbol: '✳', description: '분야를 고르고, 그 안에서 공부할 과목을 골라요.',
  children: [
    { id: 'humanities', kind: 'group', name: '인문', direction: 'left', symbol: '가', description: '국어 · 사회 · 영어를 방향으로 골라요.', children: [
      { id: 'korean-final', kind: 'deck', name: '국어', fullName: '국어(백은미T · 기말)', direction: 'up', symbol: '가', description: '우리 문학의 어제와 오늘: 「춘향전」(판소리계 소설 · 어사또의 한시 · 사회상)과 「봉산 탈춤」(말뚝이의 재담 · 양반 풍자). 「흰 바람벽이 있어」 · 「별 헤는 밤」, 「겨울 나들이」 · 「저건 사람도 아니다」, 대단원 어휘. 우리말과 매체의 변천: 중세 국어(음운 · 표기 · 어휘 · 문법 · 문헌).', cards: koreanFinalCards, writtenQuestions: koreanFinalWritten, passages: true, textNotice: true },
      { id: 'social-final-group', kind: 'group', name: '사회', direction: 'left', symbol: '◎', description: '왼쪽은 성신제T, 오른쪽은 조안나T. 공부할 파트를 골라요.', children: [
        { id: 'social-sung-final', kind: 'deck', name: '성신제T', fullName: '사회(성신제T · 기말)', direction: 'left', symbol: '◎', description: '학습지 하나 = 에디션 하나. 213 피라미드 에디션(인구 분포 · 인구 구조 · 인구 정책), 214 부양비 에디션(인구 변천 · 인구 지표 · 인구 이동).', cards: socialSungFinalCards, writtenQuestions: socialSungFinalWritten },
        { id: 'social-jo-final', kind: 'deck', name: '조안나T', fullName: '사회(조안나T · 기말)', direction: 'right', symbol: '◎', description: '자본주의의 발달과 시장경제: 상업·산업·수정 자본주의·신자유주의 · 경제 체제.', cards: socialJoFinalCards, writtenQuestions: socialJoFinalWritten },
      ] },
      { id: 'english-final', kind: 'deck', name: '영어', fullName: '영어(진달래T · 기말)', direction: 'right', symbol: 'A', description: '학습지 5 · 6 · 7번(Slang · KEEP CALM! · The Necklace) 단어 · 문법 + 연결사와 접속사(역접 · 인과 · 전치사와의 차이) + 단어 문제(뜻+품사).', cards: [...englishFinalCards, ...englishFinalWordCards], writtenQuestions: englishFinalWritten },
    ] },
    { id: 'science', kind: 'group', name: '과학', direction: 'right', symbol: '✳', description: '생물 · 지구과학 · 물리학Ⅱ · 화학을 골라요.', children: [
      { id: 'biology-final-group', kind: 'group', name: '생물', direction: 'up', symbol: '✳', description: '공부할 선생님 파트를 골라요.', children: [
        // 5.0.0~: 박상영T 수행평가(구강상피세포 DNA 추출 · NanoDrop) 대비 실험 장면 + 개념 정리.
        // 7.5.0~: 기말 「05 DNA 복제」 카드(교과서 046~049쪽 · 판서 · 수업 필기 정리). 실험은 학습 메뉴 맨 앞 그대로.
        // 7.11.0~: 박상영T는 왼쪽 기본 개념(개념 하나만 짧게) · 오른쪽 실전(원래 덱, id 그대로)으로 나뉜다.
        { id: 'biology-park-final-group', kind: 'group', name: '박상영T', direction: 'left', symbol: '✳', description: '왼쪽은 개념 하나만 짧게 묻는 기본 개념, 오른쪽은 실전 문제와 수행평가 실험.', children: [
          { id: 'biology-park-final', kind: 'deck', name: '실전', fullName: '생물(박상영T · 기말)', direction: 'right', symbol: '✳', description: 'DNA 복제: 메셀슨-스탈 · 복제원점 · 선도와 지연 가닥 · 교정과 수선 · 텔로미어 · 원핵과 진핵 + 수행평가 대비 실험(DNA 추출 · NanoDrop).', cards: biologyParkFinalCards, lab: ['dnafilm', 'dna'], figures: true },
          { id: 'biology-park-basic-final', kind: 'deck', name: '기본 개념', fullName: '생물(박상영T · 기본 개념)', direction: 'left', symbol: '✳', description: 'DNA 복제의 개념 하나만 짧게 물어요. 메셀슨-스탈 · 복제원점 · 풀림 · 합성 · 교정과 수선 · 텔로미어 · 염색질까지 10단원.', cards: biologyParkBasicFinalCards, lab: 'dnafilm' },
        ] },
        // 기말 조용민T: 「Ⅱ. 유전자의 발현」 2·3단원(26~44쪽). 중간고사 때 지운 카드를 씨앗으로 새로 씀.
        // 7.13.0~: 조용민T도 박상영T처럼 왼쪽 기본 개념(개념 하나만 짧게) · 오른쪽 실전(원래 덱, id 그대로)으로 나뉜다.
        { id: 'biology-jo-final-group', kind: 'group', name: '조용민T', direction: 'right', symbol: '✳', description: '왼쪽은 개념 하나만 짧게 묻는 기본 개념, 오른쪽은 상황 · 표 · 그림을 읽는 실전 문제.', children: [
          { id: 'biology-jo-final', kind: 'deck', name: '실전', fullName: '생물(조용민T · 기말)', direction: 'right', symbol: '✳', description: '유전자 발현 조절(젖당 오페론 · 염색질 · 특수전사인자 · 선택적 스플라이싱) · 세포 분화와 발생(myoD · Hox · iPS).', cards: biologyJoFinalCards, writtenQuestions: biologyJoFinalWritten, figures: true },
          { id: 'biology-jo-basic-final', kind: 'deck', name: '기본 개념', fullName: '생물(조용민T · 기본 개념)', direction: 'left', symbol: '✳', description: '유전자 발현의 개념 하나만 짧게 물어요. 젖당 오페론 · 염색질 · 인핸서 · 스플라이싱과 분해 · 세포 분화 · Hox · iPS까지 7단원.', cards: biologyJoBasicFinalCards },
        ] },
      ] },
      { id: 'astronomy-final-group', kind: 'group', name: '지구과학', direction: 'left', symbol: '✦', description: '왼쪽은 황윤환T, 오른쪽은 전효진T. 공부할 파트를 골라요.', children: [
        { id: 'astronomy-hwang-final', kind: 'deck', name: '황윤환T', fullName: '행성우주과학(황윤환T · 기말)', direction: 'left', symbol: '✦', description: 'CCD와 CMOS · 노출 · DSLR 천체 촬영 · 토성 관측과 영상 처리 · 태양 자전 주기.', cards: astronomyHwangFinalCards, writtenQuestions: astronomyHwangFinalWritten },
        { id: 'astronomy-jeon-final', kind: 'deck', name: '전효진T', fullName: '행성우주과학(전효진T · 기말)', direction: 'right', symbol: '✧', description: '외계 행성 탐사(시선 속도 · 식 현상 · 미세 중력 렌즈) · 별의 스펙트럼 · 크기 · 탄생.', cards: astronomyJeonFinalCards, writtenQuestions: astronomyJeonFinalWritten, lab: 'stellar' },
      ] },
      { id: 'physics-chemistry', kind: 'group', name: '물리 · 화학', direction: 'right', symbol: 'F', description: '왼쪽은 물리학Ⅱ, 오른쪽은 화학이에요.', children: [
        { id: 'physics-final-group', kind: 'group', name: '물리학Ⅱ', direction: 'left', symbol: 'F', description: '공부할 선생님 파트를 골라요.', children: [
          { id: 'physics-yang-final', kind: 'deck', name: '양동비T', fullName: '물리학Ⅱ(양동비T · 기말)', direction: 'left', symbol: 'F', description: '광학 기기의 원리(렌즈 · 거울 · 렌즈 방정식 · 전반사 · 망원경 · 현미경 · 수차)와 편광(횡파 · 말뤼스 법칙 · 여러 편광판).', cards: physicsYangFinalCards, writtenQuestions: physicsYangFinalWritten, lab: ['castle', 'polarization', 'optics'] },
        ] },
        { id: 'chemistry-final', kind: 'deck', name: '화학', fullName: '화학(주민지T · 기말)', direction: 'right', symbol: '⚗', description: '탄소 화합물: 분산력 · 알케인 · 이성질 · 명명법 · 고리형 · 알켄 · 알카인 · 알코올 · 산화제 · 에스터 · 은거울 · 바나나향.', cards: chemistryFinalCards, writtenQuestions: chemistryFinalWritten, lab: ['structure', 'orbital'], figures: true },
      ] },
    ] },
    { id: 'math-final-group', kind: 'group', name: '수학', direction: 'down', symbol: '∑', description: '수학 선생님을 골라요.', children: [
      { id: 'math-hwang-final-group', kind: 'group', name: '황종철T', direction: 'left', symbol: '∑', description: '공부할 단원을 골라요.', children: [
        { id: 'math-trig-final', kind: 'deck', name: '삼각함수 각 변환', fullName: '수학(황종철T · 삼각함수 각 변환)', direction: 'up', symbol: 'θ', description: '암산으로 타다닥: 2nπ+x · −x · π±x · π/2±x · 90°×n±θ 각 변환 · 삼각함수표.', cards: mathTrigFinalCards, writtenQuestions: mathTrigFinalWritten },
      ] },
    ] },
  ],
};
