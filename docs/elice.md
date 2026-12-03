# 정보 코딩 연습장(`/johamin/elice/`) — 코드 안내

> AGENTS.md에서 옮겨 온 상세 설명이다(내용 그대로). 이 기능을 고칠 때 끝까지 읽고, 코드가 바뀌면 이 문서도 같은 PR에서 고친다.

`/johamin/elice/`는 정보(엘리스 수행)

**코딩 연습장**(4.3.0~)이다: 카드가 없고, 엘리스 화면처럼 문제 · `main.py` 편집기 · 실행 · 제출 채점(`components/swipe/EliceStudio.tsx`, 문제는 `data/elice-problems.ts`, 문제 id `info-01`…). 5.3.0부터 3차 수행 묶음(`must3`, `info-27`~`info-32`)과 「8. 정렬」(`sort`) · 「9. 탐욕법 · 동적계획법」(`dp`) 연습이 맨 앞에 오고, 예전 6문제(`must`)는 「2차 수행평가 6문제」다. 5.3.1부터 나는야 주식왕(`info-29`) · 점프(`info-30`) · 1로 만들기(`info-31`)는 엘리스 원문이고, 전 버전은 연습 `info-39` · `info-42`로 옮겼다. 숨은 테스트를 만드는 `gen` 출력은 1MB 아래로(검사 도구가 자른다). 4.3.1부터 빈칸(`____`, 밑줄 4개) 채우기는 DFS(스택) `info-01` 하나뿐이고, 나머지는 처음 코드(`template`)에 입력 받는 줄만 있고 정답은 `solution`에 있다. 브라우저 안 파이썬(Pyodide, `public/py-worker.js`·`public/py-runner.py`, 주소는 `lib/elice.ts`의 `PYODIDE_URL`)이 숨은 테스트로 채점한다. 숨은 테스트의 정답 출력은 채점할 때 `solution`을 돌려 만들고, `tests/test_elice.cjs`가 python3로 예제를 다시 확인한다. 이 문제들은 DB에 없다(코드만 고치면 된다).
