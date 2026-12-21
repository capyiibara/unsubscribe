import { PlugToast, UndoToast } from "@/components/Toasts";
import { noop, officialPrice, 넷플릭스, 카카오이모티콘, 클로드 } from "@/lib/fixtures";
import type { Meta, Story } from "./types";

type P = Parameters<typeof PlugToast>[0];
export default {
  title: "안내 줄/꽂았어요 · 뺐어요",
  component: PlugToast,
  args: { service: 넷플릭스, price: officialPrice(넷플릭스), onOpen: noop },
  parameters: { en: "Toast", src: "components/Toasts.tsx", layout: "phone", height: 96, note: "실제로는 화면 아래에 붙어 떠요(fixed)" },
} satisfies Meta<P>;
export const 꽂았어요 = {} satisfies Story<P>;
export const 금액이_클_때 = { args: { service: 클로드, price: 199000 } } satisfies Story<P>;
export const 이름이_길_때 = { args: { service: 카카오이모티콘, price: officialPrice(카카오이모티콘) } } satisfies Story<P>;
export const 뺐어요_되돌리기 = { render: () => <UndoToast service={넷플릭스} onUndo={noop} /> } satisfies Story<P>;
