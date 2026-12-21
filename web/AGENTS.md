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
- UI를 만들거나 고치기 전에 레포 루트의 `DESIGN.md`를 읽고 따른다. 컴포넌트 예시는 `web/stories/*.examples.tsx`에 더하고 로컬 `/design-system`에서 확인한다.
- UX·디자인을 고친 뒤 체크: ① 새 색·크기·모서리를 만들었으면 DESIGN.md → globals.css 순서로 토큰 추가(화면에 값 직접 쓰기 금지) ② 새 부품·새 상태면 web/stories에 예시 추가(+ index.ts, DesignSystem.tsx의 INFO 한 줄) ③ 로컬 /design-system의 '파운데이션 점검' 숫자가 늘지 않았는지 확인 ④ 토큰 값을 바꿨으면 피그마 변수도 ⑤ 커밋 메시지는 design: 또는 기능 설명
- 자동 검사 `web/scripts/design-check.mjs`: 커밋 전(.githooks/pre-commit)과 Vercel 빌드 전(prebuild)에 돌아 어기면 막는다. 검사 항목: 글자 크기·모서리·hex 직접 값이 기준(`web/scripts/design-baseline.json`)보다 늘었는지, 아이콘 strokeWidth가 2.5가 아닌지, 컴포넌트 예시(stories)가 없는지, globals.css만 바꾸고 DESIGN.md를 안 바꿨는지. 직접 값을 줄였으면 `node web/scripts/design-check.mjs --update`로 기준을 낮춰 같이 커밋한다. 검사를 끄거나 기준을 올려서 통과시키지 말 것.
