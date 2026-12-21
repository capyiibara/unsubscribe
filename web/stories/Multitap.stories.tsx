import MultitapV2 from "@/components/alt/MultitapV2";
import type { PlaceProps } from "@/components/Rug";
import { noop, officialPrice, pick } from "@/lib/fixtures";
import type { Meta, Story } from "./types";

export default {
  title: "화면/멀티탭 + 새는 돈 영수증",
  component: MultitapV2,
  args: { items: [], cut: [], price: officialPrice, onOpen: noop },
  parameters: { en: "Multitap · Receipt", src: "components/alt/MultitapV2.tsx", layout: "phone" },
} satisfies Meta<PlaceProps>;
export const 비었을_때 = {} satisfies Story<PlaceProps>;
export const 하나 = { args: { items: pick("netflix") } } satisfies Story<PlaceProps>;
export const 셋_꽉참 = { args: { items: pick("netflix", "youtube", "chatgpt") } } satisfies Story<PlaceProps>;
export const 다섯_넘침 = { args: { items: pick("netflix", "youtube", "chatgpt", "spotify", "coupang") } } satisfies Story<PlaceProps>;
export const 하나_해지함 = { args: { items: pick("netflix", "youtube", "chatgpt"), cut: ["youtube"] } } satisfies Story<PlaceProps>;
