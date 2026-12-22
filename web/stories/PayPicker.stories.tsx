"use client";
import { useState } from "react";
import PayPicker from "@/components/PayPicker";
import type { Service } from "@/lib/data";
import { noop, 넷플릭스, svc, 클로드 } from "@/lib/fixtures";
import type { Meta, Story } from "./types";

type P = Parameters<typeof PayPicker>[0];
// 요금제 시트·해지 시트가 같이 쓰는 '얼마 내고 있어요?' 칩. 고른 결과는 아래 글자로
function Demo({ service, cancel }: { service: Service; cancel?: boolean }) {
  const [cur, setCur] = useState({ plan: 0, pay: null as number | null });
  const [last, setLast] = useState("");
  return (
    <div className="max-w-[390px]">
      <PayPicker
        service={service}
        current={cancel ? cur : undefined}
        submitLabel={cancel ? "바꾸기" : "꽂기"}
        onPick={(plan, pay, how) => { setCur({ plan, pay }); setLast(`${service.plans[plan].name} · ${pay === null ? "요금제 가격" : `${pay}원`} · how=${how}`); }}
      />
      <p className="mt-3 text-caption text-soft">{last}</p>
    </div>
  );
}
export default {
  title: "화면/얼마 내고 있어요 칩",
  component: PayPicker,
  args: { service: 넷플릭스, submitLabel: "꽂기", onPick: noop },
  parameters: { en: "Pay Picker", src: "components/PayPicker.tsx", note: "요금제 시트(꽂을 때)와 해지 시트(스위치 눌렀을 때)가 같은 칩. 함께 쓰는 요금제가 있으면 '친구랑 나눠 내요 1/n'. 누른 칩은 모든 서비스에서 검정 채움으로 남아요(나눠 내기 인원 칸 포함). 꽂을 때(요금제 시트)는 눌린 칩을 0.25초 보여 준 뒤 꽂혀요" },
} satisfies Meta<P>;
export const 나눠_내기_있음 = { render: () => <Demo service={넷플릭스} /> } satisfies Story<P>;
export const 나눠_내기_없음 = { render: () => <Demo service={클로드} /> } satisfies Story<P>;
export const 해지_시트처럼_고른_값_표시 = { render: () => <Demo service={svc("icloud")} cancel /> } satisfies Story<P>;
// 나눠 내기에서 인원을 누르면 그 칸이 검정으로 눌려 있어야 함(요금제·혜택 칩과 같은 눌림)
export const 해지_시트_나눠_내기_인원_고르기 = { render: () => <Demo service={넷플릭스} cancel /> } satisfies Story<P>;
