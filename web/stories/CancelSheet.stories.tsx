"use client";
import { useState } from "react";
import CancelSheet from "@/components/CancelSheet";
import type { Service } from "@/lib/data";
import { noop, 넷플릭스, 배민클럽, 클로드 } from "@/lib/fixtures";
import type { Meta, Story } from "./types";

type P = Parameters<typeof CancelSheet>[0];
// 시트는 화면 위에 뜨는 창이라 버튼으로 열어 봄. 요금제·직접 입력·해지함 체크는 실제처럼 동작
function Demo({ service, cancelled: c0 = false, onMultitap = true }: { service: Service; cancelled?: boolean; onMultitap?: boolean }) {
  const [open, setOpen] = useState(false);
  const [plan, setPlan] = useState(0);
  const [pay, setPay] = useState<number | null>(null);
  const [cut, setCut] = useState(c0);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="rounded-btn border border-line px-4 py-2.5 text-label font-bold">
        {service.name} 시트 열기
      </button>
      <CancelSheet
        service={open ? service : null}
        price={pay ?? service.plans[plan].monthly_krw}
        plan={plan}
        onPlan={(i) => { setPlan(i); setPay(null); }}
        onPay={setPay}
        cancelled={cut}
        onDone={setCut}
        onClose={() => setOpen(false)}
        onRemove={onMultitap ? () => setOpen(false) : undefined}
      />
    </>
  );
}
export default {
  title: "화면/해지 시트",
  component: CancelSheet,
  args: { service: null, price: 0, plan: 0, onPlan: noop, onPay: noop, cancelled: false, onDone: noop, onClose: noop },
  parameters: { en: "Bottom Sheet", src: "components/CancelSheet.tsx", note: "요금제 칩(값 고르기) · 결제처 칩(다음 행동) · 주 버튼 · 비활성 바 · 멀티탭에서 빼기가 모두 이 안에 있어요" },
} satisfies Meta<P>;
export const 웹_결제처_여럿 = { render: () => <Demo service={넷플릭스} /> } satisfies Story<P>;
export const 앱에서만_해지 = { render: () => <Demo service={배민클럽} /> } satisfies Story<P>;
export const 요금제_많음 = { render: () => <Demo service={클로드} /> } satisfies Story<P>;
export const 해지함 = { render: () => <Demo service={넷플릭스} cancelled /> } satisfies Story<P>;
export const 선반에서_바로_열기 = { render: () => <Demo service={넷플릭스} onMultitap={false} /> } satisfies Story<P>;
