---
description: DESIGN.md 값을 바꾼 뒤 lint → 코드 → Storybook → 피그마 → 커밋까지 한 번에
argument-hint: 무엇을 왜 바꿨는지 (예: primary #0057FF→#0047E0, 버튼 대비 올리려고)
---
DESIGN.md를 이렇게 바꿨어(또는 바꿔줘): $ARGUMENTS

순서는 DESIGN.md 수정 → lint → 코드 반영 → Storybook 확인 → 피그마 동기화 → 커밋. 다른 곳(코드·피그마)을 먼저 고치지 않는다.

1. `cd web && npx design.md lint ../DESIGN.md` 로 형식·명도 대비 확인. 경고가 늘었으면 멈추고 알려줘.
2. `git show HEAD:DESIGN.md > /tmp/before.md && npx design.md diff --format=text /tmp/before.md ../DESIGN.md` 로 바뀐 토큰 목록을 보여줘.
3. 바뀐 값을 `web/app/globals.css`에 반영(쓰임새 토큰 이름은 그대로, 기본 색 단계 값을 바꾸거나 연결을 바꿈). `node scripts/design-check.mjs` 통과까지.
4. 영향받는 컴포넌트와 스토리 목록을 알려주고, Storybook(http://localhost:6006, 꺼져 있으면 `npm run storybook`)에서 Foundations와 영향받는 스토리를 캡처해 확인.
5. 피그마 Variables도 같은 값으로: https://www.figma.com/design/z6VfFwpBsp01ZHSncgmMZp (figma-use 스킬, 변수 이름은 DESIGN.md 토큰 이름)
6. 커밋 메시지는 `design: <무엇>` + 빈 줄 + `이유: <왜>`. 배포는 내가 주소 확인하고 "응" 한 뒤에만.
