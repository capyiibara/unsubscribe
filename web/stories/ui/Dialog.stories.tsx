import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const meta = {
  title: "기반 부품/Dialog",
  component: Dialog,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Dialog>;
export default meta;
type Story = StoryObj<typeof meta>;

const Body = () => (
  <DialogContent>
    <DialogHeader>
      <DialogTitle>멀티탭에서 뺄까요?</DialogTitle>
      <DialogDescription>넷플릭스를 빼면 한 달 합계에서 5,500원이 줄어요.</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose render={<Button variant="outline" />}>그대로 두기</DialogClose>
      <Button>빼기</Button>
    </DialogFooter>
  </DialogContent>
);

export const Closed: Story = {
  render: (args) => (
    <Dialog {...args}>
      <DialogTrigger render={<Button variant="outline" />}>열기</DialogTrigger>
      <Body />
    </Dialog>
  ),
};
export const Open: Story = { args: { defaultOpen: true }, render: (args) => <Dialog {...args}><Body /></Dialog> };
