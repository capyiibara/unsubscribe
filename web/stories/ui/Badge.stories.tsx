import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Badge } from "@/components/ui/badge";

const meta = {
  title: "기반 부품/Badge",
  component: Badge,
  args: { children: "3개 꽂음" },
  argTypes: { variant: { control: "select", options: ["default", "secondary", "destructive", "outline", "ghost", "link"] } },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Secondary: Story = { args: { variant: "secondary", children: "연간 결제" } };
export const Destructive: Story = { args: { variant: "destructive", children: "확인 60일 지남" } };
export const Outline: Story = { args: { variant: "outline", children: "앱에서만 해지" } };
export const Ghost: Story = { args: { variant: "ghost", children: "광고형" } };
export const Hover: Story = { args: { variant: "ghost" }, parameters: { pseudo: { hover: true } } };
export const AsLink: Story = { args: { variant: "link", children: "공식 안내", render: <a href="#" /> } };
