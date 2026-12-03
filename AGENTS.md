# 조하민레츠고 작업 가이드 (AI·사람 공용)

이 저장소에서 일하는 사람과 AI는 작업 전에 이 문서를 끝까지 읽는다.
문서와 실제 코드가 다르면 코드를 믿되, 이 문서도 같은 PR에서 고친다.

---

## 0. 절대 규칙 (이것만은 꼭)

1. **main에 직접 push하지 않는다.** 항상 브랜치 → PR → 검사(CI) 통과 → 합치기(merge).
2. **작업 시작 전에 최신 main을 받는다.** (`git fetch` → 최신 main에서 새 브랜치)
3. **카드 내용의 원본은 DB(Supabase)다.** 사이트는 DB 카드를 먼저 읽는다. `data/*.ts`의 카드 문장을 고쳐도 **DB에 반영되기 전까지 사이트에는 안 바뀐다.** (3장 참고)
4. **비밀 키는 절대 커밋하지 않는다.** Supabase `service_role` 키, 비밀번호, 토큰 금지. 저장소에는 공개 키(publishable key)만 있다(`lib/supabase-config.ts`).
5. **버전을 올리면 `CHANGELOG.md` 맨 위에 같은 버전을 쓴다.** 안 쓰면 테스트가 막는다. (4장)
6. **앱의 정체성을 지킨다.** 4방향 카드 넘기기, 모바일 우선, **카드 한 장만 보고 풀 수 있어야 한다**("위 자료에서", "학습지에서" 같은 말 금지).
7. 모르겠거나 되돌리기 어려운 일(DB 대량 수정, 파일 대량 삭제, 기록 지우기)은 **하기 전에 사람에게 묻는다.**

---

## 1. 프로젝트 한눈에

- React 19 + Vite + TypeScript 정적 사이트. 서버 없음.
- 사이트: https://corewave101.github.io/johamin/ — main에 합쳐지면 GitHub Actions(`deploy.yml`)가 자동 배포.
- **시험 시즌(3.12.0~):** 처음 화면(`/johamin/`)은 기말고사 메뉴(`data/final-subjects.ts`, 지금은 빈 덱), `/johamin/midterm/`은 중간고사 보관함(`data/swipe-subjects.ts`의 `subjectMenu`, 예전 카드 그대로). 같은 앱이고 주소로 메뉴만 고른다(`lib/exam.ts`). 빌드가 `dist/midterm/index.html`·`dist/elice/index.html`·`dist/lotte/index.html`을 복사하고, 모든 페이지에 `<base href>`를 넣어 `figures/…` 같은 상대 경로가 두 주소에서 다 맞게 한다. `/johamin/elice/`는 정보(엘리스 수행) **코딩 연습장**(4.3.0~)이다: 카드가 없고, 엘리스 화면처럼 문제 · `main.py` 편집기 · 실행 · 제출 채점(`components/swipe/EliceStudio.tsx`, 문제는 `data/elice-problems.ts`, 문제 id `info-01`…). 5.3.0부터 3차 수행 묶음(`must3`, `info-27`~`info-32`)과 「8. 정렬」(`sort`) · 「9. 탐욕법 · 동적계획법」(`dp`) 연습이 맨 앞에 오고, 예전 6문제(`must`)는 「2차 수행평가 6문제」다. 5.3.1부터 나는야 주식왕(`info-29`) · 점프(`info-30`) · 1로 만들기(`info-31`)는 엘리스 원문이고, 전 버전은 연습 `info-39` · `info-42`로 옮겼다. 숨은 테스트를 만드는 `gen` 출력은 1MB 아래로(검사 도구가 자른다). 4.3.1부터 빈칸(`____`, 밑줄 4개) 채우기는 DFS(스택) `info-01` 하나뿐이고, 나머지는 처음 코드(`template`)에 입력 받는 줄만 있고 정답은 `solution`에 있다. 브라우저 안 파이썬(Pyodide, `public/py-worker.js`·`public/py-runner.py`, 주소는 `lib/elice.ts`의 `PYODIDE_URL`)이 숨은 테스트로 채점한다. 숨은 테스트의 정답 출력은 채점할 때 `solution`을 돌려 만들고, `tests/test_elice.cjs`가 python3로 예제를 다시 확인한다. 이 문제들은 DB에 없다(코드만 고치면 된다). 기말 · 중간고사 첫 화면 ↑는 **이동 메뉴**(↑ 기말고사 · ← 중간고사 · → 정보, 지금 페이지 자리에는 롯데, `lib/exam.ts`의 `NAV_TARGETS`·`navTargets`)라서 메뉴의 첫 화면 ↑에 과목을 두지 않는다. 정보 페이지는 목록 위 버튼으로 이동한다. 기말 처음 화면 ↓는 뒤로 갈 곳이 없어서 과목 자리(지금은 수학), 중간고사 첫 화면 ↓는 베타 실습 자리다. **기말 카드는 `*-final` 덱 id로** 넣는다(중간고사 덱 id를 다시 쓰면 중간고사 카드가 처음 화면에 섞인다). 로그인은 항상 처음 화면 주소로 돌아오고, 보관함 · 정보 · 롯데 페이지에서 눌렀으면 다시 그 페이지로 보낸다(`PAGE_URL`). `/johamin/lotte/`(4.6.0~)는 **원중이레츠고** 롯데 페이지: 메뉴는 `data/lotte-subjects.ts`의 `lotteMenu`(덱 `lotte-giants`), 상단 이름은 `BRAND`(`lib/exam.ts`)가 페이지마다 고른다. 롯데가 아닌 페이지의 **메인 화면**(과목 메뉴 첫 화면 · 정보 문제 목록, `lib/home-screen.ts`의 `useHomeScreen`이 `<html>`에 `at-home`을 붙임)에서만 오른쪽 아래 구석에 로고(`components/swipe/LottePeek.tsx`, `lotte.css`, 그림은 `public/lotte/`)가 삐쭉 나와 있고(과목 · 문제 · 이동 메뉴 안에서는 숨음), 누르면 가운데로 날아와 반짝 · 펑펑 한 뒤 롯데 페이지로 간다. 롯데 페이지는 **롯데의 가호**(4.7.0~, `lib/theme.ts`의 kind `'lotte'`)로 고정된다: 다른 가호로 바꿀 수 없고 저장도 안 해서 다른 페이지의 가호는 그대로다. 배경은 캔버스 야구장(`components/swipe/LotteStadium.tsx`), 모습은 전부 `components/swipe/lotte-theme.css`(`:root[data-theme="lotte"]`에만 건다). 플레이리스트(`LotteRadio.tsx`, `lib/lotte-music.ts`)는 사람이 고른 음악 파일을 **그 기기의 IndexedDB에만** 저장해 끝없이 이어 튼다. 4.7.1부터 가호 파일처럼 **플리 파일**(`johamin-lotte-playlist-날짜.json`, 곡이 base64로 들어 있음)로 저장 · 불러오기가 된다(`playlistToJson`·`importPlaylist`). **음원(mp3 등)은 저작권 때문에 저장소 · `public/`에 넣지 않는다**(`tests/test_lotte.cjs`가 막는다). 롯데 문제(4.8.0~)는 `data/lotte-cards.ts`(덱 `lotte-giants`, id `lotte-giants-001`…, DB에도 있음): 단원 이름이 `찐팬`으로 시작하면 찐팬 난이도, 근거는 위키백과 문서·기사 이름과 날짜. 시즌 ‘순위’는 포스트시즌을 뺀 정규시즌 기준으로만 묻는다(위키 표의 순위는 최종 순위라 1992년이 1위로 나온다). 롯데 페이지에서 정답을 맞히면 `SwipeGame`이 보내는 `johamin:answer` 신호를 `LotteNeon`이 받아 빨강·파랑 네온 문구(`lib/lotte-neon.ts`, 4.8.1~ 부산 사투리: 5연속 “축하할 일이 있어서 축하드립니다”, 틀리면 `WONJUNG_CHANCE` 30%로 원중이 갑툭튀 “뭐라노”)를 띄운다.
- **피직스 캐슬(6.0.0~):** `/johamin/physics-castle/`는 React 앱이 아닌 **따로 된 정적 페이지**(`public/physics-castle/`: `index.html` + `js/*.js` 클래식 스크립트 + Three.js r128 `three.min.js`를 저장소에 둠, CDN 안 씀). 물리 양동비T 덱의 `lab`에 `'castle'`이 있으면 학습 메뉴 맨 앞 카드가 이 주소로 보낸다(`SubjectStudy`). 약 1MB라서 `vite.config.ts`의 미리 받기 목록에서 빼고, `sw.js`는 이 경로를 앱 첫 화면(SHELL)으로 저장하지 않고 인터넷 먼저 · 사본은 나중(`castle`)으로 처리한다(안 그러면 게임 페이지가 앱 첫 화면 사본을 덮어쓴다). 게임 저장은 `johamin-castle-*` 키(설정 · 최고 기록 · 진행 `-save-v1` · 얼굴 사진 `-face`). 게임 자체는 로그인 없이 된다. **랭킹(6.1.0~)**: `js/rank.js`가 앱이 저장한 로그인 정보(`johamin-auth-v1`, 토큰이 만료되면 같은 키에 새로 받아 씀)를 읽고, 로그인 버튼은 `johamin-after-login-v1`에 게임 주소를 적어 앱 첫 화면으로 보낸다(`lib/exam.ts`의 `RETURN_URLS`에 `CASTLE_URL`, `lib/auth.ts`는 로그인 전이면 이 키를 남겨 둔다). DB는 `castle_scores`(계정 id · 별명 · 기록 3개, RLS 정책 없음)와 함수 `castle_submit`·`castle_board`·`castle_me`·`castle_forget`(`db/castle-ranking-6.1.0.sql`, 모두 `is_member()` 확인). 순위표에는 별명과 기록만 나간다. 기록은 기기에서 올리는 값이라 꾸밀 수 있어서 상한 · 10초 제한만 있다. 이상한 별명 · 기록은 대시보드에서 행을 지운다. **화면(6.3.0~)**: 옆 창 · 아래 버튼 줄 없이 `js/hud.js`(맨 마지막에 불러옴)가 ui.js의 화면 함수(`renderAll`·패널 함수·`fDown`/`fUp` 등)를 `window.이름 = …`으로 덮어써서, 버튼을 3D 물건 위 표지판(`sign`·`paintPop`, `#cards`)으로 띄운다. 새 버튼은 그 물건 위 표지판으로 붙이고 화면 가장자리에 고정 막대를 만들지 않는다. 띄운 창은 빈 곳을 누르면 닫힌다. 대장간 부서는 양쪽 가장자리 버튼(`.edgenav`, `thumbNav`, `data-dgo`, 폰은 위 한 줄)이나 옆으로 밀어서 이동(`deptGo`·`deptStep`). 연구부 · 제작부 페이지는 머리 탭(`deptTabs`)을 쓰고 가장자리 버튼을 숨긴다. 대장간 카드 · 카메라는 `edgeGap()`만큼 양옆을 비운다. 비활성 버튼(`:disabled`)은 눌리면 이유를 말한다(`whyNot`) — 새 비활성 버튼은 글자에 이유(‘먼저: ○○’, ‘골드 부족 · ○G’ 등)를 담는다. 광전 실험 전류–전압은 `village.js`의 `labFrac`(오목 금속판 + 가운데 작은 검출판, (r/R)² = `LAB_K`, 에너지 고르게 · cos 분포)이고 `tests/test_physics_castle.cjs`가 정의대로 적분한 값과 비교한다. 지도는 단계(`mapStage`: 0 성 둘레만 · 1 3층 증축 또는 4일째 · 2 `G.bossDown`)마다 안개가 걷히고 1단계부터 끌 수 있다(본 단계는 `johamin-castle-mapseen-v1`, 처음 꾸미기는 `johamin-castle-dressed-v1`). 게임 설계는 프로젝트 문서 `physics-castle-design.md`. **6.4.0 콘텐츠**: 데미지는 빛이 적의 몸(`FOES[].rb`)에 들어간 만큼(양자 효율 `ETA`), 웨이브 총 체력은 삼차식 `waveB`(`WAVE_C`)를 몬스터 몫(`unit`)으로 나눈다. 새 몬스터 첫 등장 밤은 `FOE_FROM`(5밤 간격, 10의 배수는 보스 밤이라 피함), 보스는 `bossFor`·`BOSS_ORDER`(못 잡으면 10밤 뒤 다시). 뒤에 불러오는 파일이 앞 파일 함수를 `window.이름`으로 감싼다(순서: hud → `sites.js`(지도 터: 대형 무기 공방 · 호수 · 바위산) → `dungeon.js`(적의 소굴: 챕터 = 보스 테마 `DG_CH`, 방 5개, 퍼즐 `PZ`, 난이도 `DG_BASE`, 모드는 토벌 `'sortie'`를 그대로 쓰고 `G.dgRun`이 있으면 던전) → `town.js`(내정: 마을 칸 10개 · 하루 계산 `townTick` · 전광판 LCD/OLED · 역병 현미경 · 광자 통신 무역)). 새 저장 값(`sites`·`bosses`·`dg`·`town` …)은 `SAVE_FIELDS`에 넣고 `applySave`에서 기본값을 채운다(옛 저장도 열리게). 진행 기록은 프로젝트 문서 `physics-castle-progress.md`. **6.7.0**: 웨이브는 6.3.1 곡선으로 되돌렸다가, **7.0.1**부터 사용자가 만든 곡선(`waveB`: x = n − 1, 10 + 0.1x·ln(1+x)² + 0.1x(sin x + 1), 한 마리 배율 `hpBase` = √(B/10))이다. 보스는 예산 밖 `BOSS_MUL`(0.6(1 + 0.5√m), 곡선과 따로). **7.1.0**: 50밤부터 `waveB`에 ×1.01^(n−50)(`WAVE_TAIL`), 밤 수입 `rewardMul` = hpMul·√(10/B)라서 한 밤 상금 ∝ √B(모은 돈이 체력의 합만큼 쌓여 화력이 곡선을 이기던 것을 막음), 하루 충전 `DAY_CHARGE` 5배. **부자 놀이** `rich.js`(special3d 다음, 저장 `G.rich`, 처음 열면 경고문 `warnGate`): 서쪽 항구(`port`: 특산품 `GOODS` 값은 `priceOf` = 기준값·e^(변동·z), z는 날마다 AR(1) 해시라 미리보기 · 다시 하기에서 같음, 팔 때 12% 수수료, 창고 `HOLD_CAP` · 특이 물품 `CURIOS` 하루 3개 `curioOffers`, 진열만 · 앵무새는 밤마다 한마디)와 동쪽 우주 발사장(`space`: 단마다 엔진 `ENG`(1단 해면 Isp · 위 단 진공 Isp, 빈 무게 = 연료의 5 · 10%) · 연료(로그 슬라이더) → `rocketCalc` 치올콥스키 합, 목적지 `DEST`(Δv는 위키 Delta-v budget: 저궤도 9.4 · 정지궤도 +3.9 · 달 표면 +5.9 · 화성 전이 4.3 + 대기 제동 뒤 약 1), 실패 `LAUNCH_FAIL` 3%(해시), 보험, 기지는 밤마다 `inc`). 항구 자리는 서쪽 숲 나무를 비운다(`landsSVG`). **7.2.0 3D 장면 등록**: 새 3D 장면은 `MODE3D[mode] = {scene, clear(), tick(dt, t), panel(), tabs?(), save}`(core.js)에 넣으면 ui.js frame(장면 · 배경색 · tick)과 hud.js renderAll(패널 · ← 지도)이 찾아 쓴다. 우주 장면이 바꾼 `camera.near/far/up`은 다른 장면으로 가면 frame이 되돌린다. **3D 우주 발사장** `space3d.js`(rich.js 다음, G.mode `'space'`, `enterSpace`, 지도의 발사장을 누르면 경고를 봤고 발사장이 있을 때 바로 들어옴): 부품 `SPARTS`(빈 무게 m · 연료 p · 진공 추력 F · Isp [해면, 진공]), 로켓 `G.rich.sp.stack`(위 → 아래, 분리기 `dec` 아래가 먼저 탐, `stagesOf`), 물리는 `/* PHYS-BEGIN */ … /* PHYS-END */` 순수 함수 블록(`sfsStep`: 궤도면 2D, 지구 · 달 실제 크기 중력 합, 지구는 시계 방향으로 돈다(`earthSpin`), 대기 ρ₀e^(−h/8.5 km) 항력, 질량 유량 일정 · Isp는 기압 따라, 반 걸음 속도-위치-속도, `stepSize`는 추진 · 대기 0.05초 · 빈 우주는 궤도 주기 1/600, `maxWarp`, 착지 `touchdown`(다리 8 m/s · 없으면 3 m/s · 기울기 20°), `orbitOf`, 앞길 `predict`) — 테스트가 이 블록을 떼어 치올콥스키 · 10바퀴 에너지 · 달 전이 · 미리 만든 로켓 4개의 저궤도 진입(자동 조종)을 검사한다. 그리기는 떠다니는 원점(로켓 또는 지배 천체를 0에 두고 빼서 그림), 비행 지도는 앞길 점들 + 로켓의 상자에 맞춰 잡는다(계기판 · 버튼 칸을 빼고, 준궤도 호도 크게 · 끌면 `SPX.pan` · ◎로 되돌림), 지구 구는 적도가 궤도면에 오게 돌리고 발사장 · 달 착륙 자리는 평평한 원판을 따로 깐다. 페어링 `fair`(맨 위, 아래 짐을 감쌈 · `fairingOf`가 지름 · 길이 · 질량 9 kg/m²을 계산 · 항력 `CD_FAIR` 0.3 · `fairingDrop`으로 반쪽씩 벗김 · 벗기기 전엔 배치 안 됨), 모형 마감은 `buildRocket`(인터스테이지가 윗단 엔진 감쌈 · 엔진부 스커트 · 굵기 줄어드는 곳 원뿔 어댑터 · 오자이브 `ogive`). 짐 배치 `deployInfo`(인공위성 근지점 140 km · 정지궤도 ±1,500 km · 정거장 모듈 300–500 km · 달 기지는 달 착지), 정거장 `G.rich.sp.station`, 탐사대는 `DEST`의 `exp`(mars · ceres · europa, 정거장 모듈 수 `mods`). **사치** `luxury.js`(space3d 다음, 항구 카드 「💎 사치」 탭 `luxHtml`, 저장 `G.rich.lux`): 황금 동상(`LUX_STATUE`, 주인공 모형 + 금 재질, 강 건너 왼쪽) · 금박(`LUX_GILD` 4단계, `luxParts`로 흉벽 · 탑 · 앞면 · 지붕 메시를 찾아 재질만 바꿈, 원래 재질은 `lxOrig`) · 크리스털 성벽(앞면 반투명, 밤에 빔이 켜진 탑 앞 땅에 무지개 `rainTick`) · 불꽃놀이(`FW_EL` 원소 불꽃 반응 파장, 밤을 막으면 `waveCleared`에서 한 번에 `LUX.fwNight`) · 레이저 쇼(들판에 글자) · 이름 붙인 별(관측소 필요, 밤만) · 달 얼굴(달 기지 필요, 성의 `moon`과 우주 장면 `xMoon` 텍스처). 화면에 입히기는 `luxApply`(상태 키가 바뀔 때만, `wAnimate`에서). 마지막 파일 `town3d.js`: 3D 마을(G.mode `'town'`, `enterTown`, 장면 `nScene`, 칸 모양 `nBuilding`, 지도의 회관 · 칸을 누르면 들어옴) · 성주관 걷기(`roamTick`이 `ui.js` frame에서 불림, 조이스틱은 `stickMode`에 `town`·`keep`) · 훈련소 건물(`tBld`). 대장간 부서 이동은 양쪽 가장자리 `.edgenav`(`thumbNav`). **7.0.0 광학**: 경통 구경 `d.inch`(대장간 `FORGE_INCH` 4–20″, 12″부터 연구 · 대형 무기 공방 `SIEGE_INCH` 32–80″, 없으면 4″. 7.0에서 두 배로 바꿨고 옛 저장은 `applySave`가 `inchV`를 보고 두 배로 옮긴다), 램프 반지름 `d.ls`(0.2 cm ~ 구경 반지름, 없으면 `LS_REF` 2.54 cm), 벽 `d.wall`(`black` · `mirror`). 램프는 람베르트로 빛을 내고 첫 렌즈(없으면 출구)가 sin²θ(tanθ = a/x₁)만큼 받는다(`lampOptics`, 기준 2.54 cm · 4″(`U_REF`) · 렌즈 80 cm에서 예전 `out` · `draw`. 형광등 통나무만 옛 기준 `LOG_U`. 회전 등대는 아크등 휘도 `rad` 4배). 램프 빔은 근축 광선 다각형으로 정확히 계산한다(`lampBundle`: (y₀, u₀) 평면에서 렌즈 · 출구 면마다 |y| ≤ a로 자름, 빔 반지름 `lampW` = 꼭짓점 광선 높이 최댓값, 허리 `lampWaist`, 흡수 벽은 넓이 비² = `vig`). 작업대 빛 다발은 첫 렌즈 전까지 렌즈와 무관하게 경통을 채우고 `lampReach`(램프 빛 중 z까지 남은 몫, 로그 눈금 밝기), 첫 렌즈부터 `lampSlice`(그 렌즈에 들어간 광선 중 z까지 벽에 안 닿은 것)로 그린다. 설계부 자유 설계는 그 위에 보조선(`fDrawRays`: 램프 모형 표면 세 점에서 법선 쪽 반구로 고정 방향(기울기 k·a/경통 길이, 렌즈와 무관), `traceRay`로 렌즈마다 꺾음, 수평면에 그림, 화살표는 `fFlowArrows`)을 그린다. 램프 모형은 `lampGeo`로 반지름 = 램프 반지름, 앞면 = 0 cm. 작업대 렌즈 · 편광판은 `part`의 `R`로 경통 안지름만큼. 거울 벽은 튕긴 빛을 넓게 번지는 halo로 더한다. 램프 집광 부품 `d.cond`(`CONDS`: `refl` 반사갓 · `asph` 집광 렌즈, 입구 반지름 `d.cr` → `condR`, 깊이 `condZ`): 부품 출구에서 반지름 rc · 기울기 ±uₒ 상자로 다발이 시작한다(rc·uₒ = 램프 r·sinθ, 에텐듀). 렌즈 · 편광판은 `fMinX()` 뒤에만. 배터리는 `batteryAt(l)` = 2000 + 1000l + 100l(l+1)(단계마다 +1,200 · +1,400 …, 20단계 64,000), 패널 수는 `panelsAt(l)` = 3 + l, 하루 충전 `dayCharge` = 패널 수 × 패널 하나. 발전단지 값은 `panelCost`(패널 수 × 장당 값, 장당 값은 패널 수에 일차) · `batteryCost`(이차), 둘 다 마지막 구매가 5,000G. 소굴 장은 그 보스를 잡았거나 `10·c`밤을 넘기면 열린다(`chOpen`), 지도 2단계도 10밤을 넘기면. 이상한 밤에 `lone`(외톨이 왕: `loneType` 한 마리, `spd` .6, 몸집 2.2배) · `moon`(보름달: `eventSpd` 1.5배, 상금 `pay` 1.3). 전기 부족은 밤마다 한 번만(`G.powerWarned`). **이상한 밤** `WAVE_EVENTS`(`waveEvent(n)`: 8밤부터 약 20%, 보스 · 정예 · 새 몬스터 밤 제외, 밤 번호 해시로 정함): 한 종류가 떼로(슬라임 400 등), 총 체력 = 예산 × `hp`, 간격 `spawnGap`, 한 마리 상금 `eventPay`(밤 전체 상금 약 2배), 떼거리는 그림자 끔. 마리 수 상한(`WAVE_CAP`)은 보통 밤(`baseSize`)만. 성벽 탑 모형은 경통 굵기가 구경대로, 묶기 ×N은 경통 N개. 몸에 닿는 몫은 램프면 `lampOnBody`(다각형 중 |y| ≤ rb인 넓이 비²), 거울 벽 번진 빛은 `traceD`의 `hv`(거울상이 출구 안에 보이는 정도, 경통보다 먼 적에겐 거의 0)를 곱한다. 테스트가 무작위 설계 300개로 휘도 한계(램프 빛 × (a·rb/(r·D))², 여유 (4/π)²)를 검사한다. 묶기 ×N = 경통 N개(경통마다 광원 하나). 전기는 램프 넓이에 비례. 큰 구경 포는 `siegeBig`(경통 · 렌즈 · 램프를 k배, 경통은 `SIEGE_LMAX` 600 cm까지, 램프는 `SIEGE_LAMP`). 전투 빔은 `beamProf`로 출구부터 표적까지 실제 반지름을 그리고(`setBeam`의 6번째 인자), 램프 빔 안 적은 `beamSplash`로 다 맞는다. 설계도 지우기 · 이름 바꾸기는 `designsHtml`(설계부)과 `bpTools`(제작부 카드, 「설계부에서 고치기」 `data-fedit`). 기본 설계도도 지우고 덮어쓸 수 있다. 대형 무기 공방은 3D(`siege3d.js`, town3d 다음에 불러옴, G.mode `'siege'`, 장면 `gScene`, 1 = 1 m, `gCannon`이 설계를 실제 크기로, 카드는 `siegeHtml` 그대로 · 닫으면 `data-gs="open"` 표지판). 램프는 경통 안(`lampFront`·`lampBack`, 0 cm = 램프 가운데, 경통 뒤 막힘). 특수 무기 `SPECIALS`(`log` 형광등 통나무 · `house` 회전 등대 · `rail` 빛의 레일건, 설계는 `specialDesign`, 설계에 `special`이 있으면 `world.js`가 `specialTick`으로 따로 돌림: 통나무는 `hitIso` 역제곱, 등대는 `houseDuty` 쓸기, 레일건은 `railShot` KE = 효율·전기, F = KE/s, I = F/(BL), 관통), 모형 · 전투 효과는 `special3d.js`(siege3d 다음): 실제 크기 모형 `spLog`·`spHouse`·`spRail`을 공방(`gSpecial`, 등대는 바닥에 세움)과 성벽(`towerMesh`를 감쌈, `SP_WALL` 배)에 쓰고, `specialTick`을 덮어써서 통나무 역제곱 바닥 원 · 등대 빔 4개(면 4개 `houseDuty`) · 레일건 탄(실제 속도, 지나는 적부터 맞음)을 그린다. 대형 무기는 옥상 자리마다(`siegeBlock`은 옥상만 확인). 집광 부품은 `condFits`(경통 반지름 ≥ 램프 × `COND_FIT` 1.15)일 때만 붙는다. 형광등 통나무는 굴려 보낸다(`T.roll`: 떨어짐 0.55초 → `speed`로 `roll` m, 그동안 통나무 자리에서 `hitIso`, 끝나면 `reload`초 뒤 새 통나무). 밤 시작 · 끝(`startWave`·`waveCleared`·`gameOver`·`restart`)마다 `spReset`이 날던 탄 · 통나무 · 불꽃을 치운다. 보스는 몬스터 종류마다 하나(`BOSS_ORDER` 11종, 앞 다섯만 소굴 챕터 `ch`, 나머지는 첫 격파 상금 `prize`, 특성 `dash`·`regen`은 `bossStep`). 설치 「+자동」 버튼은 `data-place`+`data-auto`라서 자동 출병 `ds.auto` 처리보다 먼저 걸리지 않게 한다. **시작(`boot`)은 모든 스크립트가 읽힌 뒤(`DOMContentLoaded`)**: 그래서 뒤 파일이 `window.X = …`로 갈아 끼운 함수의 앞 정의는 한 번도 안 쓰인다(감싸서 부르면(`const _x = window.X`) 쓰임). 갈아 끼울 때 앞 정의를 감싸지 않으면 앞 정의는 지운다. 파일을 읽는 순간(최상위)에 `G`를 만지지 않는다(아직 없음).
- **별의 일생 3D(7.3.0~):** `/johamin/stellar-life/`도 피직스 캐슬처럼 **따로 된 정적 페이지**(`public/stellar-life/`: `index.html` + `js/*.js` 클래식 스크립트 + Three.js r128 `three.min.js`, CDN 안 씀). 행성우주과학 전효진T 기말 덱(`astronomy-jeon-final`)의 `lab: 'stellar'`이면 학습 메뉴 맨 앞 카드가 이 주소로 보낸다. 미리 받기에서 빼고 `sw.js`는 `castle()`로 처리한다. 파일: `star.js`(물리 식 · 일생 단계 · 문제 `Q`), `core.js`(3D · H-R도), `react.js`(핵융합 그림), `scenes.js`(천천히 보기: 장면마다 멈추고 '다음'으로 넘김), `collect.js`(성운 고르기 · 원시별 모으기), `watch.js`(주계열 이후 지켜보기), `quizpage.js`(문제 탭, 틀린 문제는 `johamin-stellar-wrong`). 저장 키는 `johamin-stellar-` 접두사. 식은 `tests/test_stellar_life.cjs`가 확인한다. 설계는 프로젝트 문서 `stellar-3d-design.md`.
- 오프라인 앱(PWA): `public/sw.js`, `public/manifest.webmanifest`. 빌드 때 `vite.config.ts`가 캐시 목록·버전을 채운다. 배경 영상(mp4)은 미리 저장 목록에서 빠지고, 기기가 실제로 트는 크기 하나만 `Backdrop`이 워커에 저장을 부탁한다.
- **문제 화면(5.0.0~):** 정보 · 실습을 뺀 문제 화면(`SwipeGame`)은 스크롤이 잠기고(`<html>`에 `in-game`), 카드 판이 기기 화면에 다 들어가게 `--fit`으로 줄어든다(`--board-zoom = min(--card-zoom, --fit)`). 모름 · 답 가리기 버튼 · 제목 · 덱 이름 · 뒤로 버튼은 없다. 처음으로 돌아가기는 카드 반대편의 **점선 칸**(`.swipe-home-zone`)에 카드를 끌어다 놓거나 누르기, Esc. 소리 · 답 가리기 · 카드 크기 · 갑툭튀 · 롯데 로고 · 업데이트 확인은 떠 있는 **설정(≡) 버튼**(`components/swipe/SettingsDock.tsx`, 값은 `lib/settings.ts`)에 모았고, 끌어서 왼쪽 · 오른쪽 가장자리에 붙일 수 있다. 세로 폰에서만 위쪽 한 줄이 [가호][진행 막대][연속 정답 알약]이다.
- **지문 세트(5.0.0~):** 같은 `passage`를 쓰는 카드는 게임에서 한 묶음으로 섞이고 묶음 안에서는 덱 순서대로 나온다(`lib/swipe-game.ts`의 `passageUnits`, 틀린 카드는 세트 사이에만 다시 끼어든다). 덱에 `passages: true`(지금은 국어 `korean-final`)를 주면 그림 카드처럼 가로 화면에서 지문이 오른쪽 칸(`.passage-card`)에 뜨고, 세로 폰에서는 회전 안내 뒤 지문 문제가 빠진다. 지문 안 `㉠[밑줄]`처럼 대괄호가 밑줄이다. 영어 지문은 홑대괄호를 그대로 두고 **이중 대괄호 `[[밑줄]]`만** 밑줄이다(7.6.0~, `components/swipe/Passage.tsx`). `passages: true`가 없는 덱(영어 `english-final`)은 지문이 카드 위 READ & SOLVE 칸에 떠서 세로 폰에서도 빠지지 않는다. 지문 세트 카드는 단답 · 서술 연습으로 만들지 않는다.
- **파일 나누기(3.13.0~):** `app/main.tsx`는 과목 메뉴(`SubjectPicker`, 데모는 `SwipeGame`)를 `import()`로 따로 불러온다. 그래서 `data/*.ts`(카드 묶음)는 별도 파일로 빠진다. **시작 화면·로그인·가호·업데이트 기록처럼 처음 뜨는 화면에서 `data/`를 직접 import하지 않는다.** 그러면 카드 묶음이 다시 첫 파일에 섞여서 첫 화면이 느려진다.
- 카드 DB: Supabase 프로젝트 `vlmwrkalgjaduagxavhb`(서울). 표 구조는 `db/README.md`, `db/schema.sql`.
- **로그인(3.11.0~):** 학교 구글 계정으로 로그인해야 메뉴가 열린다(`components/swipe/AuthGate.tsx`, `lib/auth.ts`). 누가 통과하는지는 **코드가 아니라 DB**가 정한다: `public.member_rules`의 이메일 패턴 + `is_member()`(`db/login-3.11.0.sql`). 반을 추가할 때는 대시보드에서 `member_rules`에 행만 넣는다(예: 2반 `26102__@bsis.hs.kr`). **특정 계정 차단은 `public.member_blocks`에 이메일(소문자) 한 줄**(`db/member-blocks-3.17.0.sql`): 허용 명단에 맞아도 막히고, 앱은 거절 판정이 나면 그 기기의 카드 사본(`johamin-cards-cache-v1`)을 지운다(풀이 기록은 그대로). 편집자는 항상 통과. `user_metadata`는 사용자가 바꿀 수 있으니 권한 판단에 쓰지 않는다.
- **익명 접속 수(4.3.2~):** `public.daily_visits`(날짜 · 숫자만). 로그인이 확인된 기기가 하루 한 번 `count_visit()`을 부른다(`lib/visits.ts`, `db/visits-4.3.2.sql`). 누가 들어왔는지는 저장하지 않는다. 계정별 기록을 더하려면 먼저 사람에게 묻고 개인정보처리방침을 고친다. 보는 곳: 대시보드 Table Editor → `daily_visits`.
- 로그인 설정은 대시보드에 있다: Supabase(Authentication → URL Configuration: `https://corewave101.github.io/johamin/`, Google 제공자), Google 콘솔(리다이렉트 URI `https://vlmwrkalgjaduagxavhb.supabase.co/auth/v1/callback`, 앱 게시 상태 '프로덕션'). 개인정보처리방침은 `public/privacy.html`.

| 폴더·파일 | 내용 |
|---|---|
| `app/` | 시작점 `main.tsx`, CSS(`swipe.css`가 대부분) |
| `components/swipe/` | 화면. `EliceStudio`·`CodeEditor`(정보 코딩 연습장), `SwipeGame`(문제 카드), `SubjectPicker`(과목 고르기), `SubjectStudy`(개념·문제 메뉴), `ParkStudy`·`ParkVocabulary`(박상영T 전용), `MenuCard`(카드형 메뉴), `CardHand`(베타 · 카드 패 메뉴), `OrderDeck`(문장 배치), `BlessingToggle`·`BlessingEditor`(가호), `ObservationLab`·`ChemistryLab`·`OpticsLab`·`PolarizationLab`·`StructureLab`(실습. 덱에 `lab: 'optics'`(빛과 렌즈, 계산은 `lib/optics-lab.ts`), `lab: 'polarization'`(4.10.0~ 양동비T 편광 가상실험실을 옮긴 것: 편광판 세기 · LCD/OLED · 광자 정보 전송, 계산은 `lib/polarization-lab.ts`. 선생님 파일의 공동 접속 서버 · 다운로드는 넣지 않는다. 실습이 둘 이상이면 `lab: ['polarization', 'optics']`처럼 배열, 읽을 때는 `lib/labs.ts`의 `labsOf`)이나 `lab: 'structure'`(주민지T 구조식 ↔ 이름, 명명 · 같은 분자 판정은 `lib/structure.ts`, PPT 화합물 이름은 `PPT_EXAMPLES`, 고난도는 `hardSpec`. 5.1.0~ 탄화수소 유도체(`CARBONYL`: 알데하이드 · 케톤 · 카복실산 · 에스터, 작용기 판정은 `functionalGroup`, 영어 이름은 `englishName`)도 범위에 있다. 5.1.1~ 유도체 이름은 영어가 기본(`render`), 한국어는 `koreanName`, 고난도는 `HardSpec.carbonyl`. 5.2.0~ 그리기의 ‘산화 생성물 그리기’는 `oxidationOf`·`makeOxidationPuzzle`(산화제는 골격을 안 건드려 CO₂까지 가지 않는다, 세기 비교는 `strengthOrder`). 명명기를 고치면 이름이 OPSIN으로 다시 구조가 되는지 확인하면 좋다)나 `lab: 'orbital'`(7.7.0~ 주민지T 오비탈 실습 `OrbitalLab`: 혼성 · σ/π와 회전 · 고리 스트레인 3D와 문제. 분자 좌표 · 혼성 · σ/π · 비틀기 · 문제 만들기는 `lib/orbital.ts`(3D 없이 `tests/test_orbital_lab.cjs`가 검사), 그림은 `OrbitalScene`. Three.js는 새로 넣지 않고 피직스 캐슬의 `public/physics-castle/three.min.js`를 `lib/three-loader.ts`가 실습을 열 때만 불러온다. 학습 메뉴에 ‘3D로 돌려 보기’ · ‘돌려 보고 맞히기’ 두 장. 실습 메뉴 ↑ ‘직접 만들기’는 탄소 그래프(`BuildGraph`: 앞 탄소 · 결합 차수 · 뒤집기)를 `buildMolecule`이 혼성대로 3D로 펼치고(수소는 저절로, 고리 없음, 탄소 8개까지), 이름은 `skeleton2D` → `lib/structure.ts`의 `nameOf`)가 있으면 학습 메뉴 맨 앞에 나온다) |
| `lib/` | 로직. `card-store.ts`(DB 읽기·캐시), `auth.ts`·`member.ts`(로그인), `swipe-game.ts`, `vocabulary.ts`, `theme.ts`, `jumpscare.ts` … |
| `data/` | 코드에 들어 있는 카드(번들). `swipe-subjects.ts`가 과목·덱 목록 |
| `db/` | DB 표 정의와 카드 사본(`cards.json`, `seed.sql`) |
| `scripts/export-cards.cjs` | `data/*.ts` → `db/cards.json`·`db/seed.sql` 생성 |
| `dev/` · `scripts/shots.py` | 개발용 미리보기(로그인 없이 화면) · 기기 크기별 스크린샷. 사이트에는 안 나간다 |
| `tests/test_*.cjs` | 테스트. 전부 통과해야 합칠 수 있다 |
| `docs/` | 기능별 설명(예: `park-vocabulary.md`) |

---

## 2. 작업 순서 (git)

### 2-1. 시작
```bash
git fetch origin
git switch -c 작업이름 origin/main      # 예: cards/korean-poetry, fix/phone-layout
npm ci                                  # 처음 한 번 또는 package-lock이 바뀌었을 때
```
- 브랜치 이름: `cards/…`(카드), `feat/…`(기능), `fix/…`(버그), `docs/…`(문서).
- **한 브랜치 = 한 가지 일.** 작게 만들고 빨리 합친다. 며칠씩 묵히면 꼬인다.

### 2-2. 작업 중
- 커밋은 자주 해도 된다(브랜치 안에서는 마음대로). 메시지는 무엇을 왜 바꿨는지 한 줄로.
- 다른 사람이 main을 바꿨으면 내 브랜치를 최신으로 맞춘다:
  ```bash
  git fetch origin
  git rebase origin/main      # 충돌 나면 고치고: git add 파일 → git rebase --continue
  ```
- 충돌이 `package.json`·`package-lock.json`의 version이나 `CHANGELOG.md`에서 나면: main 쪽 내용을 살리고, 내 변경을 그 위에 다시 얹는다(버전은 main보다 하나 높게).

### 2-3. 합치기 전 검사 (로컬)
```bash
for t in tests/test_*.cjs; do node "$t" || break; done
npm run build          # 타입 검사(tsc) + 빌드
```
- 화면을 바꿨으면 **PC 크기(1440×900)와 폰 크기(390×844) 둘 다** 직접 눌러 본다. 방향키·스와이프·탭이 모두 되는지도.
- **로그인 없이 화면 보기(개발용):** `npm run dev` 뒤 `http://127.0.0.1:5175/dev/game.html` — `?deck=덱id`(그 덱 문제 화면, 번들 카드), `?n=10`(앞 10장), `?screen=menu`(과목 메뉴). 개발 서버에서만 열리고 빌드에는 안 들어간다(`tests/test_dev_preview.cjs`). 개발용 페이지를 `public/`에 두지 않는다(사이트에 나간다).
- **스크린샷 한 번에:** `python3 scripts/shots.py`(기본: 패드 가로 · 패드 세로 · 폰) → `artifacts/shots/`. `--deck` · `--sizes pad,pc` · `--answer 4`(4장 맞힌 뒤) · `--click .swipe-exit`(누른 뒤) · `--screen menu`. 크기마다 **고정 버튼 · 칩 · 보기 · 카드끼리 겹치는 곳**과 이 사이트 파일 오류를 글로 알려 주고, 전부 모은 `sheet.png` 한 장을 만든다. AI는 낱장 대신 `sheet.png` 한 장만 열어 본다(이미지는 사용량이 크다). Python playwright가 필요하다(Claude 작업 환경에는 있다).

### 2-4. PR → 합치기
```bash
git push -u origin 작업이름
```
- GitHub에서 PR을 만든다. PR 설명에: 무엇을 바꿨는지, 화면 변화, **DB 반영이 필요한지(3장)**.
- `Check` 검사(테스트 + 빌드)가 초록불이 되면 합친다. 빨간불이면 합치지 않는다.
- 합치면 main이 자동 배포된다. 합친 브랜치는 지운다.

### 2-5. 꼬였을 때
- 내 컴퓨터 폴더가 이상하면(아직 안 올린 변경을 버려도 될 때):
  ```bash
  git fetch origin
  git reset --hard origin/main
  ```
- 잘못 합쳐진 커밋을 되돌릴 때는 기록을 지우지 말고 **되돌림 커밋**을 만든다: `git revert 커밋번호` → PR.
- **`git push --force`로 main을 덮어쓰지 않는다.**

---

## 3. 카드 작업 (가장 많이 꼬이는 곳)

### 3-1. 구조
- 카드는 두 군데 있다: **DB(`cards` 표)** 와 **코드(`data/*.ts`)**.
- 사이트는 DB를 먼저 읽는다(`lib/card-store.ts`의 `withLiveCards`). **DB에 있는 덱은 DB 카드가 그 덱 전체를 대신한다.** 그래서:
  - 이미 DB에 있는 덱에 코드로 카드를 추가하거나 고쳐도 → **DB에 올리기 전까지 사이트에 안 보인다.**
  - DB에 아직 없는 새 덱 → 코드 카드가 그대로 보인다.
  - 인터넷이 없으면 마지막으로 받은 DB 카드(기기 캐시 `johamin-cards-cache-v1`), 그것도 없으면 코드 카드.
- 그래서 **DB와 코드는 항상 같아야 한다.** 다르면 다음에 누가 내보내기(export)를 할 때 고친 게 사라진다.

### 3-2. 누가 무엇을 하나
- **DB 수정 권한:** 저장소 주인과 공동 작업자(Supabase 조직 팀 멤버, Developer 역할). 둘 다 Supabase 대시보드(Table Editor)나, 각자 로그인한 AI의 Supabase 연결로 DB를 고칠 수 있다. `service_role` 키는 어디에도 붙여 넣지 않는다.
- **카드를 고치는 작업은 DB와 코드를 같은 작업에서 둘 다 고친다.** 한쪽만 고치면 다음 export 때 사라지거나 사이트에 안 보인다.
- 순서:
  1. 최신 main에서 브랜치를 만들고 `data/*.ts`의 카드를 쓰거나 고친다(아래 3-3 규격, 3-4 품질 기준).
  1-1. **초안 → 저장소 주인 검수 → 반영.** 새 카드는 바로 올리지 않는다. 초안을 검토 페이지(문제 · 보기 · 정답 · 해설 · 근거를 한눈에, 단원별로 걸러 보기)로 먼저 보여 주고, 주인이 고칠 카드를 짚으면 반영한 뒤 다음 단계로 간다. 학습지 하나(에디션 하나)씩 끊어서 보여 준다. 커밋 메시지는 "○○ 초안", "○○ 검토 반영: 012 · 022 …"처럼 남긴다. 테스트(길이 · 중복)를 통과했다고 품질이 확인된 게 아니다.
  2. `node scripts/export-cards.cjs` 실행 → `db/cards.json`·`db/seed.sql` 갱신(이 파일들도 커밋). 테스트를 돌린다.
  3. PR을 만든다. 설명에 **바뀐 카드 id(또는 덱)** 와 **DB 반영 여부**를 적는다.
  4. 검사가 초록불이면, 합치기 직전에 **같은 내용을 DB에 반영**한다(대시보드에서 고치거나 AI가 `db/cards.json`의 해당 카드로 UPDATE/INSERT). 반영 후 PR에 "DB 반영 완료"를 남기고 합친다.
- 대시보드에서 먼저 급하게 고쳤다면: 같은 날 `data/*.ts`에도 똑같이 고치고 export를 다시 돌려 PR로 올린다.
- **같은 덱을 동시에 고치지 않게** 시작 전에 서로 말한다(어느 덱·어느 카드).
- 카드 여러 장을 한꺼번에 지우거나 덮어쓰는 DB 작업은 하기 전에 상대에게 묻는다.
- DB가 바뀐 기록은 `card_history` 표에 자동으로 남는다(누가·언제·무엇을). 잘못 고친 건 거기서 되살린다.
- 확인 방법: DB 카드와 `db/cards.json`이 같은지 비교한다(주인의 AI에게 "DB랑 코드 비교해 줘"라고 하면 된다).

### 3-4. 카드 품질 기준 (3-3보다 먼저 본다)
- **최소 기준은 그 학습지에 실린 문제 수준.** 학습지 문제처럼 지문 · 상황 · 자료를 주고 개념을 적용하거나 판단하게 한다. 필기 한 줄을 그대로 뒤집은 "○○의 갈래는?" 같은 카드만으로 채우지 않는다.
- **오답은 같은 단원 안에서 진짜 헷갈리는 것만.** 다른 범주의 말(안빈낙도, 임금에 대한 충성 …)이나 우스운 보기, 정답을 거꾸로 뒤집은 보기(4.68 → 2.32 / 2.32 → 4.68)는 쓰지 않는다.
- **숫자 · 연도 · 이름을 그대로 외우게 하지 않는다.** 숫자는 문제에 주고 추세 · 비교 · 원인을 묻는다(예: "합계 출산율 4.31명인 대륙 A, 1.48명인 대륙 B는?"). 시험에 그 숫자 자체가 나오는 경우만 예외.
- **같은 틀 반복 금지.** 보기 네 개를 돌려 쓰는 카드 여러 장은 한 장으로 합치거나 A–B 짝 문제로 바꾼다.
- **개수 목표보다 품질.** "에디션당 ○장"을 채우려고 약한 카드를 넣지 않는다.
- 정답이 기계로 확인되는 카드(계산 · 코드)는 테스트로 답을 다시 계산한다. 그 밖의 카드는 위 1-1의 사람 검수가 품질 확인이다.

### 3-3. 카드 규격
객관식(`SwipeCard`, `data/swipe-cards.ts`):
```ts
{
  id: 'social-210',               // 덱이름-번호. 한번 정하면 바꾸지 않는다(풀이 기록이 id로 저장됨)
  topic: '사회 불평등',            // 단원. 개념 파트·단원 고르기와 연결
  subject: '부·권력·명예',         // 카드 위 큰 줄(선택)
  question: '…현상 X. X가 심해지면?',
  answers: { up: '…', left: '…', right: '…', down: '…' },
  correct: 'right',               // 정답 방향. 덱 안에서 정답 방향이 한쪽에 몰리지 않게 섞는다
  explanation: '…',               // 해설(필수)
  sourceNote: '성신제T 학습지 212 · 2쪽',  // 근거
}
```
그림 카드: 객관식 카드에 `figure: { src: 'figures/…/이름.webp', alt: '그림 설명' }`를 붙이고, 덱에 `figures: true`를 준다(지금은 `biology-jo-bulk`, 6.6.0~ `chemistry-final`: 구조식 · 장치 그림을 직접 그려 `public/figures/chemistry/`에 둠, 7.4.0~ `biology-jo-final`, 7.5.0~ `biology-park-final`: DNA 복제 그림을 직접 그려 `public/figures/park-final/`에 둠).
- 그림은 `public/figures/`에 둔다. 답이 되는 이름표는 (가)(나)로 가린 깨끗한 원본 그림을 쓴다. 질문은 "그림의 (가)…"처럼 그림을 가리킨다.
- 가로 화면에서만 오른쪽 그림 칸에 나온다. 세로 폰에서는 회전 안내가 뜨고, 세로로 계속하면 그림 카드는 빠진다.
- 그림 카드 id는 같은 에디션 글 카드 뒤 번호로 붙인다(기존 id를 밀지 않는다). 단답·서술 연습으로 바꾸지 않는다.
- DB에는 `figure_src`·`figure_alt` 열로 들어간다(`db/figures-3.8.0.sql`).

서술형(`WrittenQuestion`, `data/biology-written.ts`): `id, topic, question, modelAnswer, criteria(채점 기준 1개 이상), sourceNote`.

DB와 테스트가 검사하는 것(어기면 저장·합치기가 막힌다):
- 오답은 정확히 3개, 보기 4개가 모두 서로 다름. 보기는 **100자 이하**(7.5.0~, DB `choice_shape` · `db/long-answers-7.5.0.sql`. 그 전엔 40자). 짧을수록 읽기 좋고, 덱 테스트가 더 짧게 제한하기도 한다(예: 사회 26자, 예전 덱은 40자). 검수받은 보기를 길이 때문에 줄이지 않는다: 화면이 길이에 맞춰 글자를 줄이고(`SwipeGame`의 `answerLength` → `data-length` medium 27자~ · long 57자~), 위 · 아래 보기는 양옆 칸까지 넓게 쓴다. 질문은 200자 이하이고, 카드가 길이에 맞춰 글자를 줄인다(`LaminatedCard`의 `lengthClass`: long 39자~ · xlong 91자~ · xxlong 141자~).
- 게임이 보기 방향을 섞으므로 **해설에 보기 번호(①~④)를 쓰지 않는다.** 틀린 보기는 내용으로 가리킨다("무거운 띠와 가벼운 띠가 따로 생기는 건 …").
- 해설 필수(대략 16자 이상). 질문 길이 제한은 덱 테스트(`tests/test_*cards*.cjs`, `test_study_content.cjs`)를 따른다.
- id는 덱 안에서 고유.

내용 원칙:
- **카드 한 장만 보고 풀 수 있게.** "위 그림", "학습지에서", "앞 문제" 금지. 필요한 조건은 질문에 다 넣는다.
- 오답도 그럴듯하게(뻔한 오답 금지). 정답만 혼자 길거나 튀지 않게.
- 근거(`sourceNote`)는 실제 자료 이름과 쪽. 자료에 없는 내용을 지어내지 않는다.
- 문장은 자연스러운 한국어. 해설은 "~다"체.
- 박상영T 원문 단어장(`data/park-vocabulary.ts`)의 정의는 **교사용 정답지 문구 그대로**. 핵심어(`keywords`)와 조각(`pieces`)을 바꾸면 테스트가 정의와 맞는지 검사한다.

---

## 4. 버전과 업데이트 기록

- 버전은 `package.json`의 `version`(화면 오른쪽 아래에 표시). `주.부.수` — 큰 기능 묶음은 부 버전, 작은 수정은 수 버전.
- 버전을 올리는 PR에서 `package.json`과 `package-lock.json`(맨 위 두 곳)을 같이 바꾸고, `CHANGELOG.md` 맨 위에 추가한다:
  ```md
  ## 3.2.2 — 2026-10-09

  - 사용자가 알아볼 수 있는 말로 바뀐 점 한 줄씩
    - 필요하면 들여쓴 하위 항목
  ```
- 화면 오른쪽 아래 버전을 누르면 이 기록이 그대로 보인다. **사용자가 읽는 글**이니 쉬운 한국어로, 코드 이름 대신 화면에 보이는 이름으로 쓴다.
- `tests/test_changelog.cjs`가 "CHANGELOG 맨 위 버전 = package.json 버전"을 검사한다.
- 문서·테스트만 바꾼 PR은 버전을 안 올려도 된다.
- 베타 버전은 `3.3.0-beta.1`처럼 쓴다(화면에는 "3.3.0 베타.1"). 정식으로 낼 때 `3.3.0`으로.
- 베타 기능은 `lib/beta.ts`의 스위치로 감싼다(업데이트 기록 맨 아래 v0.0.-1에서 켜고 끔). 꺼져 있을 때 화면은 그대로여야 한다.

---

## 5. 코드 규칙

- 기존 스타일을 따른다. 새 라이브러리는 꼭 필요할 때만(추가하면 PR에 이유).
- **입력 방식 통일:** 메뉴·문제는 방향키 = 카드 밀기 = 버튼 누르기가 같은 동작. ↓는 메뉴에서 "뒤로", Esc도 뒤로. 새 메뉴는 `MenuCard`를 쓴다. 마우스로만 되는 기능을 새로 만들지 않는다.
- 모바일 우선. 폰(390px)에서 글자가 잘리거나 버튼이 겹치지 않는지 확인. 다만 지금 사용자들의 **주 기기는 패드**다: 패드 가로 · 세로(1180×820 · 820×1180)에서도 꼭 눌러 본다. 카드 크기 기본값은 110%(7.5.0~, `lib/card-size.ts`의 `DEFAULT_CARD_SIZE`)이고, 문제 화면 글자는 그만큼 조금 작게 잡았다.
- 화면 문구는 존댓말 "~요"체, 짧게.
- 색은 하드코딩 대신 가호 색 변수(`--theme-base`, `--theme-soft`, `--theme-ink` …)를 쓴다. 가호(하민/없음/다른 가호) 세 가지에서 다 보기 좋은지 확인.
- 기기에 저장하는 값(`localStorage`)은 키 이름에 `johamin-` 접두사, 구조를 바꾸면 키에 버전(`-v2`)을 올린다. 사용자의 기록을 지우는 변경은 금지.
- 내려받기 파일 이름은 영어(ASCII). 한글 이름은 일부 크롬에서 "download"로 바뀐다.
- 갑툭튀(하민의 가호)·가호 기능은 앱의 개성이다. 함부로 없애지 않는다.

---

## 6. 하지 말 것

- main에 직접 push, `--force` push
- 비밀 키 커밋, `.env`에 비밀 값 넣고 커밋
- 코드 카드만 고치고 DB는 그대로 두기, 또는 DB만 고치고 코드는 그대로 두기(3장)
- 카드 id 바꾸기·재사용하기
- 원문 정의·근거 자료 내용을 지어내기
- 테스트를 통과시키려고 테스트를 지우거나 느슨하게 고치기(정말 규칙이 바뀐 거면 PR에 이유를 쓴다)
- 남이 작업 중인 파일을 통째로 다시 쓰기(부분만 고치기)

---

## 7. 자주 쓰는 명령

```bash
npm ci                                   # 의존성 설치
npm run dev                              # 로컬 실행 (http://127.0.0.1:5175)
python3 scripts/shots.py                 # 화면 스크린샷(패드 가로 · 세로 · 폰) + 겹침 검사 → artifacts/shots/
for t in tests/test_*.cjs; do node "$t" || break; done   # 테스트 전부
npm run build                            # 타입 검사 + 빌드
node scripts/export-cards.cjs            # 카드 → db/cards.json, db/seed.sql
```
