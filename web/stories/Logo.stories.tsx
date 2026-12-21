import Logo from "@/components/Logo";
import type { Meta, Story } from "./types";

type P = Parameters<typeof Logo>[0];
export default { title: "기본/로고", parameters: { en: "Logo", src: "components/Logo.tsx" }, component: Logo } satisfies Meta<P>;
export const 헤더 = { args: { size: 26 } } satisfies Story<P>;
export const 크게 = { args: { size: 64 } } satisfies Story<P>;
