import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Loader2, Plug } from "lucide-react";
import { Button } from "@/components/ui/button";

// variant·size는 components/ui/button.tsx의 cva와 같은 목록
const meta = {
  title: "기반 부품/Button",
  component: Button,
  args: { children: "해지하러 가기" },
  argTypes: {
    variant: { control: "select", options: ["default", "outline", "secondary", "ghost", "destructive", "link"] },
    size: { control: "select", options: ["default", "xs", "sm", "lg", "icon", "icon-xs", "icon-sm", "icon-lg"] },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Outline: Story = { args: { variant: "outline" } };
export const Secondary: Story = { args: { variant: "secondary" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Destructive: Story = { args: { variant: "destructive", children: "멀티탭에서 빼기" } };
export const Link: Story = { args: { variant: "link", children: "해지 방법 자세히" } };

export const Hover: Story = { parameters: { pseudo: { hover: true } } };
export const FocusVisible: Story = { parameters: { pseudo: { focusVisible: true } } };
export const Pressed: Story = { parameters: { pseudo: { active: true } } };
export const Disabled: Story = { args: { disabled: true } };
// 버튼에 loading prop은 없어서, 쓰는 쪽에서 막고(disabled) 돌아가는 아이콘을 넣는 모양
export const Loading: Story = {
  args: { disabled: true, "aria-busy": true },
  render: (args) => (
    <Button {...args}>
      <Loader2 className="animate-spin" strokeWidth={2.5} data-icon="inline-start" />
      여는 중
    </Button>
  ),
};
export const WithIcon: Story = {
  render: (args) => (
    <Button {...args}>
      <Plug strokeWidth={2.5} data-icon="inline-start" />
      꽂기
    </Button>
  ),
};
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-2">
      {(["xs", "sm", "default", "lg"] as const).map((s) => <Button key={s} {...args} size={s}>{s}</Button>)}
    </div>
  ),
};
