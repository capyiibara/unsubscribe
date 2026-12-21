import { definePreview } from '@storybook/nextjs-vite';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import storybookAddonPseudoStates from 'storybook-addon-pseudo-states';
import '../app/globals.css'; // 실제 토큰(색·글자·모서리)을 그대로 씀
import Frame from '../stories/Frame';
import type { Layout } from '../stories/types';

export default definePreview({
  addons: [addonA11y(), addonDocs(), storybookAddonPseudoStates()],
  // 예시 파일의 layout: "phone" | "sheet"는 /design-system과 같은 틀로 감쌈
  decorators: [
    (Story, { parameters }) => {
      const layout = parameters.layout as Layout | string | undefined;
      if (layout !== 'phone' && layout !== 'sheet') return <div className="font-sans text-foreground"><Story /></div>;
      return <div className="font-sans text-foreground"><Frame layout={layout} height={parameters.height as number | undefined}><Story /></Frame></div>;
    },
  ],
  parameters: {
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    a11y: { test: 'todo' },
  },
});
