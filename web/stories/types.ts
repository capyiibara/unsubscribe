// 스토리북 CSF(Component Story Format)와 같은 모양. 스토리북을 깔면 Meta/StoryObj를 @storybook/react에서 가져오고 이 파일은 지움
import type { ComponentType, ReactNode } from "react";

export type Layout = "padded" | "phone" | "sheet";
export type Meta<P> = { title: string; component: ComponentType<P>; args?: Partial<P>; parameters?: { en?: string; src?: string; layout?: Layout; height?: number; note?: string } };
export type Story<P> = { name?: string; args?: Partial<P>; render?: (args: P) => ReactNode };
