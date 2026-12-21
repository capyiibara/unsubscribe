import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Input } from "@/components/ui/input";

const meta = {
  title: "기반 부품/Input",
  component: Input,
  args: { placeholder: "구독 이름 검색", "aria-label": "구독 이름 검색" },
  decorators: [(Story) => <div className="w-72"><Story /></div>],
} satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Filled: Story = { args: { defaultValue: "넷플릭스" } };
export const Hover: Story = { parameters: { pseudo: { hover: true } } };
export const FocusVisible: Story = { parameters: { pseudo: { focusVisible: true } } };
export const Invalid: Story = { args: { defaultValue: "0원", "aria-invalid": true } };
export const Disabled: Story = { args: { disabled: true, defaultValue: "바꿀 수 없음" } };
export const Number: Story = { args: { type: "number", inputMode: "numeric", placeholder: "금액(원)", "aria-label": "금액" } };
