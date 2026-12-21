import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Meta, Story } from "./types";

type P = Parameters<typeof Button>[0];
const V = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const;
export default {
  title: "기반 부품/shadcn (구독오프 색 연결)",
  component: Button,
  parameters: { en: "Button · Input · Badge", src: "components/ui/*.tsx (shadcn)", note: "새 화면을 만들 때 먼저 쓰는 부품. 색은 globals.css에서 구독오프 토큰을 가리켜요(--primary → --brand)" },
} satisfies Meta<P>;
export const 버튼 = { render: () => <div className="flex flex-wrap gap-2">{V.map((v) => <Button key={v} variant={v}>{v}</Button>)}</div> } satisfies Story<P>;
export const 버튼_비활성 = { render: () => <div className="flex flex-wrap gap-2">{V.map((v) => <Button key={v} variant={v} disabled>{v}</Button>)}</div> } satisfies Story<P>;
export const 버튼_아이콘_오류 = { render: () => <div className="flex flex-wrap gap-2"><Button><Plus data-icon="inline-start" />구독 추가</Button><Button variant="outline" aria-invalid>오류 상태</Button></div> } satisfies Story<P>;
export const 입력칸 = {
  render: () => (
    <div className="grid w-72 gap-2">
      <Input placeholder="기본" aria-label="기본" />
      <Input defaultValue="넷플릭스" aria-label="값 있음" />
      <Input placeholder="disabled" disabled aria-label="비활성" />
      <Input defaultValue="잘못된 값" aria-invalid aria-label="오류" />
    </div>
  ),
} satisfies Story<P>;
export const 뱃지 = { render: () => <div className="flex flex-wrap gap-2">{V.map((v) => <Badge key={v} variant={v}>{v}</Badge>)}</div> } satisfies Story<P>;
