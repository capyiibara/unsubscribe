import { Mark } from "@/components/Rug";
import { 넷플릭스, 배민클럽, 카카오이모티콘, 클로드 } from "@/lib/fixtures";
import type { Meta, Story } from "./types";

type P = Parameters<typeof Mark>[0];
export default { title: "기본/서비스 아이콘", parameters: { en: "Service Mark", src: "components/Rug.tsx (Mark)" }, component: Mark, args: { s: 넷플릭스 } } satisfies Meta<P>;
export const 멀티탭_크기 = { args: { size: 52 } } satisfies Story<P>;
export const 안내줄_크기 = { args: { size: 32 } } satisfies Story<P>;
export const 단색_배경_로고 = { args: { s: 배민클럽, size: 52 } } satisfies Story<P>;
export const 긴_이름 = { args: { s: 카카오이모티콘, size: 52 } } satisfies Story<P>;
export const AI = { args: { s: 클로드, size: 52 } } satisfies Story<P>;
