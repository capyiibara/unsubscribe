import FeedbackCard from "@/components/FeedbackCard";
import { noop } from "@/lib/fixtures";
import type { Meta, Story } from "./types";

type P = Parameters<typeof FeedbackCard>[0];
export default {
  title: "화면/의견 묻기 모달",
  component: FeedbackCard,
  args: { where: "cancel_return", serviceId: "netflix", onClose: noop },
  parameters: { en: "Modal", src: "components/FeedbackCard.tsx", layout: "sheet", height: 520, note: "실제로는 해지 시트·공유 시트 안 가운데에 떠요" },
} satisfies Meta<P>;
export const 해지하고_돌아왔을_때 = {} satisfies Story<P>;
export const 영수증_공유_후 = { args: { where: "share_after" } } satisfies Story<P>;
