import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

const meta = {
  title: "기반 부품/Card",
  component: Card,
  decorators: [(Story) => <div className="w-80"><Story /></div>],
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Card {...args}>
      <CardHeader>
        <CardTitle>넷플릭스</CardTitle>
        <CardDescription>광고형 스탠다드 · 매달 5,500원</CardDescription>
      </CardHeader>
      <CardContent className="text-body">앱 스토어에서 결제했어요.</CardContent>
      <CardFooter><Button className="w-full">해지하러 가기</Button></CardFooter>
    </Card>
  ),
};
export const WithAction: Story = {
  render: (args) => (
    <Card {...args}>
      <CardHeader>
        <CardTitle>유튜브 프리미엄</CardTitle>
        <CardDescription>매달 14,900원</CardDescription>
        <CardAction><Button variant="ghost" size="sm">빼기</Button></CardAction>
      </CardHeader>
    </Card>
  ),
};
export const HeaderOnly: Story = {
  render: (args) => (
    <Card {...args}>
      <CardHeader><CardTitle>꽂은 구독이 없어요</CardTitle></CardHeader>
    </Card>
  ),
};
