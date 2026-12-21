@AGENTS.md

- UI 작업 전에 storybook MCP로 기존 컴포넌트를 먼저 확인할 것. (스토리북이 꺼져 있으면 `cd web && npm run storybook`으로 켬, http://localhost:6006)
- 새 컴포넌트를 만들면 stories 파일도 같이 만들 것. (`web/stories/<이름>.stories.tsx` + `stories/index.ts` 한 줄, shadcn 부품은 `web/stories/ui/`)
