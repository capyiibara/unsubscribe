"use client";
import { useState } from "react";
import PlanSheet from "@/components/PlanSheet";
import type { Service } from "@/lib/data";
import { noop, 넷플릭스, svc, 클로드 } from "@/lib/fixtures";
import type { Meta, Story } from "./types";

type P = Parameters<typeof PlanSheet>[0];
// 선반에서 서비스를 누르면(요금제가 하나여도) 뜨는 시트. 버튼으로 열어 봄. 고른 결과는 아래 글자로
function Demo({ service }: { service: Service }) {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState("");
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="rounded-btn border border-line px-4 py-2.5 text-label font-bold">
        선반에서 {service.name} 누르기
      </button>
      <p className="mt-2 text-caption text-soft">{last}</p>
      <PlanSheet
        service={open ? service : null}
        onPick={(i, pay, how) => { setOpen(false); setLast(how === "benefit" ? "혜택·무료 체험 → 0원으로 꽂힘" : how === "input" ? `${pay}원으로 꽂힘` : how.startsWith("split_") ? `${service.plans[i].name} ${how.slice(6)}명이 나눠 ${pay}원으로 꽂힘` : `${service.plans[i].name}으로 꽂힘`); }}
        onCancel={() => { setOpen(false); setLast("꽂고 해지 시트로 이동"); }}
        onClose={() => { setOpen(false); setLast("닫음 → 안 꽂힘"); }}
      />
    </>
  );
}
export default {
  title: "화면/꽂을 때 요금제 고르기",
  component: PlanSheet,
  args: { service: null, onPick: noop, onCancel: noop, onClose: noop },
  parameters: { en: "Plan Sheet", src: "components/PlanSheet.tsx", note: "모든 서비스(요금제 하나여도). 요금제·혜택·무료 체험(0원) 칩은 누르면 바로 꽂힘, 직접 입력은 칸에 적고 꽂기. 함께 쓰는 요금제가 있으면 '친구랑 나눠 내요 1/n' → 몇 명을 누르면 요금÷명으로 꽂힘. 아래 작은 링크는 해지 시트로" },
} satisfies Meta<P>;
export const 넷플릭스_요금제_넷 = { render: () => <Demo service={넷플릭스} /> } satisfies Story<P>;
export const 요금제_많음 = { render: () => <Demo service={클로드} /> } satisfies Story<P>;
// 요금제가 하나여도 뜸: 혜택(0원)·직접 입력으로 꽂을 수 있어서
export const 요금제_하나 = { render: () => <Demo service={svc("coupangplay")} /> } satisfies Story<P>;
