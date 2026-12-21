import { defineMain } from '@storybook/nextjs-vite/node';
import tailwindcss from '@tailwindcss/vite';

export default defineMain({
  // stories/*.stories.tsx는 /design-system(stories/index.ts)과 스토리북이 같이 씀
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs', '@storybook/addon-mcp', 'storybook-addon-pseudo-states'],
  framework: '@storybook/nextjs-vite',
  staticDirs: ['../public'],
  // 앱은 @tailwindcss/turbopack, 스토리북(Vite)은 같은 globals.css를 Vite 플러그인으로 처리
  // Foundations가 레포 루트 DESIGN.md를 읽도록 한 칸 위 폴더 허용
  viteFinal: (config) => ({
    ...config,
    plugins: [...(config.plugins ?? []), tailwindcss()],
    server: { ...config.server, fs: { ...config.server?.fs, allow: [...(config.server?.fs?.allow ?? []), '..'] } },
  }),
});
