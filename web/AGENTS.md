<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- 구독오프 -->
## 구독오프 디자인 시스템

- 값(색·글자·간격·모서리)의 원본은 레포 맨 위 `DESIGN.md` 하나다. UI를 만들거나 고치기 전에 읽는다.
- 값을 바꿀 때 순서: **DESIGN.md 수정 → lint → globals.css 반영 → Storybook 확인 → 피그마 Variables → 커밋**. 코드·피그마를 먼저 고치지 않는다. 사용자는 `/design-change 무엇을 왜`로 이 순서를 한 번에 시킨다.
- 커밋 메시지: `design: <무엇>` + `이유: <왜>` 줄. 커밋 전 훅이 이 형식을 검사한다.
- 새 부품·새 상태는 `web/stories/<이름>.stories.tsx`(+ `stories/index.ts` 한 줄, 영어 이름·코드 위치는 parameters의 en·src), shadcn 부품은 `web/stories/ui/`. /design-system과 Storybook이 같은 파일을 읽는다.
- 자동 검사 `web/scripts/design-check.mjs` (커밋 전 훅 · Vercel prebuild · GitHub Actions `design`): DESIGN.md와 globals.css 값이 다르면, 글자·모서리·hex 직접 값이 기준보다 늘면, 아이콘 strokeWidth가 2.5가 아니면, 스토리가 없으면, DESIGN.md lint가 실패하면 막는다. 직접 값을 줄였으면 `--update`로 기준을 낮춰 같이 커밋한다. 검사를 끄거나 기준을 올려서 통과시키지 않는다.
- DESIGN.md는 200줄 안팎으로 둔다. 컴포넌트 상세는 Storybook 문서로 보낸다. 토큰 이름은 역할(primary)로 짓고 색 이름(blue)으로 짓지 않는다. 규칙은 "~한다 / ~하지 않는다"로 쓴다.
- AI가 같은 실수를 두 번 하면 그 규칙을 DESIGN.md에 한 줄 추가한다. 한 번도 문제가 안 된 규칙은 지운다.
