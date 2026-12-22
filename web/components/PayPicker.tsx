"use client";

import { useRef, useState } from "react";
import { won, type Service } from "@/lib/data";

export type PayHow = "plan" | "benefit" | "input" | `split_${number}`;
type Sel = { k: "plan"; i: number } | { k: "split"; plan: number; n: number } | { k: "benefit" } | { k: "input" } | null;

// '얼마 내고 있어요?' 칩 묶음: 요금제 시트(꽂을 때)와 해지 시트(스위치 눌렀을 때)가 같이 씀
// 요금제·혜택·무료 체험(0원)·몇 명을 누르는 순간 onPick. 직접 입력은 칸에 적고 버튼
// 친구랑 나눠 내요 = 함께 쓰는 요금제(share 2명 이상)가 있을 때만
export default function PayPicker({ service: v, current, submitLabel, onPick, onTyping }: {
  service: Service;
  // 지금 고른 값(해지 시트). 없으면 아무것도 눌리지 않은 상태(요금제 시트)
  current?: { plan: number; pay: number | null };
  submitLabel: string;
  // pay: null이면 요금제 가격 그대로, 숫자면 그 금액(0 = 혜택)
  onPick: (plan: number, pay: number | null, how: PayHow) => void;
  onTyping?: () => void;
}) {
  const shared = v.plans.flatMap((p, i) => ((p.share ?? 0) > 1 ? [i] : []));
  // 기본: 함께 쓰는 인원이 가장 많은 요금제(같으면 비싼 쪽)
  const best = shared.length ? shared.reduce((a, b) => { const A = v.plans[a], B = v.plans[b]; return B.share! > A.share! || (B.share === A.share && B.monthly_krw > A.monthly_krw) ? b : a; }) : null;
  const splitOf = (plan: number, pay: number | null) => {
    const p = v.plans[plan];
    if (pay === null || pay === 0 || !p || (p.share ?? 0) < 2) return 0;
    for (let n = 2; n <= p.share!; n++) if (Math.round(p.monthly_krw / n) === pay) return n;
    return 0;
  };
  const curSplit = current ? splitOf(current.plan, current.pay) : 0;
  const curInput = !!current && current.pay !== null && current.pay !== 0 && !curSplit;
  // 펼친 칸: 해지 시트에서 나눠 내기·직접 입력으로 고른 값이 있으면 그 칸을 펼친 채로 시작
  const [open, setOpen] = useState<"split" | "input" | null>(curSplit ? "split" : curInput ? "input" : null);
  const [sp, setSp] = useState(curSplit ? current!.plan : best ?? 0);
  const [focus, setFocus] = useState(false); // 직접 입력을 눌렀을 때만 키보드(해지 시트가 입력 칸 펼친 채 열려도 안 뜨게)
  const [amount, setAmount] = useState(current?.pay ?? v.plans[current?.plan ?? 0].monthly_krw);
  // 눌린 칩은 여기서 기억: 부모가 넘기는 current는 금액에서 되짚은 값이라(요금제 가격과 같은 금액 등) 서비스마다 눌림이 달라 보였음
  const wait = useRef(false);
  const [sel, setSel] = useState<Sel>(!current ? null : curSplit ? { k: "split", plan: current.plan, n: curSplit } : current.pay === 0 ? { k: "benefit" } : curInput ? { k: "input" } : { k: "plan", i: current.plan });

  const chip = "min-h-10 rounded-chip border border-line px-4 text-label font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-background";
  const pick = (plan: number, pay: number | null, how: PayHow) => {
    if (how === "plan" || how === "benefit") setOpen(null);
    if (wait.current) return; // 꽂히기 전 두 번 누름 막기
    setSel(how === "plan" ? { k: "plan", i: plan } : how === "benefit" ? { k: "benefit" } : how === "input" ? { k: "input" } : { k: "split", plan, n: Number(how.slice(6)) });
    // 요금제 시트(current 없음)는 고르면 바로 닫히며 꽂힘 → 눌린 칩을 잠깐 보여 준 뒤 꽂기
    if (current) return onPick(plan, pay, how);
    wait.current = true;
    setTimeout(() => { wait.current = false; onPick(plan, pay, how); }, 250);
  };
  return (
    <>
      <div role="group" aria-label="요금제" className="flex flex-wrap gap-2">
        {v.plans.map((p, i) => (
          <button key={p.name} type="button" aria-pressed={!open && sel?.k === "plan" && sel.i === i} onClick={() => pick(i, null, "plan")} className={chip}>
            {p.name} <span className="font-num tabular-nums opacity-70">{won(p.monthly_krw)}</span>
          </button>
        ))}
        {best !== null && (
          <button type="button" aria-pressed={open === "split"} onClick={() => setOpen("split")} className={chip}>
            친구랑 나눠 내요 <span className="font-num opacity-70">1/n</span>
          </button>
        )}
        <button type="button" aria-pressed={!open && sel?.k === "benefit"} onClick={() => pick(current?.plan ?? 0, 0, "benefit")} className={chip}>
          혜택·무료 체험 <span className="font-num tabular-nums opacity-70">0원</span>
        </button>
        <button type="button" aria-pressed={open === "input"} onClick={() => { setOpen("input"); setFocus(true); onTyping?.(); }} className={chip}>
          직접 입력
        </button>
      </div>

      {open === "split" && v.plans[sp] && (
        <div className="mt-4 rounded-field border-[1.5px] border-brand p-4">
          <p className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 font-extrabold">
            <span className="whitespace-nowrap">몇 명이서 나눠 내요?</span>
            <span className="whitespace-nowrap text-micro font-medium text-soft">피클플러스 같은 공유 앱도</span>
          </p>
          {shared.length > 1 && (
            <div role="group" aria-label="나눠 쓰는 요금제" className="mt-3 flex flex-wrap gap-2">
              {shared.map((i) => (
                <button key={i} type="button" aria-pressed={sp === i} onClick={() => setSp(i)} className={chip}>
                  {v.plans[i].name} <span className="opacity-70">{v.plans[i].share}명</span>
                </button>
              ))}
            </div>
          )}
          <div role="group" aria-label="몇 명이 나눠 내요" className="mt-3 flex flex-wrap gap-2">
            {Array.from({ length: v.plans[sp].share! - 1 }, (_, k) => k + 2).map((n) => {
              const each = Math.round(v.plans[sp].monthly_krw / n);
              return (
                <button
                  key={n}
                  type="button"
                  aria-pressed={sel?.k === "split" && sel.plan === sp && sel.n === n}
                  onClick={() => pick(sp, each, `split_${n}`)}
                  className="flex min-h-12 min-w-[60px] flex-1 flex-col items-center justify-center whitespace-nowrap rounded-field border border-line py-1 text-label font-bold leading-tight aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-background"
                >
                  {n}명
                  <span className="font-num text-micro font-medium tabular-nums opacity-70">{won(each)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {open === "input" && (
        <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); pick(current?.plan ?? 0, amount, "input"); }}>
          <label className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-field border-[1.5px] border-line px-3 focus-within:border-ink">
            <input
              autoFocus={focus}
              inputMode="numeric"
              value={amount.toLocaleString("ko-KR")}
              onChange={(e) => setAmount(Number(e.target.value.replace(/[^0-9]/g, "").slice(0, 7)))}
              aria-label="내가 내는 돈(원)"
              className="min-w-0 flex-1 bg-transparent text-right text-body-strong font-black tabular-nums outline-none"
            />
            <span className="font-bold text-soft">원</span>
          </label>
          <button type="submit" className="min-h-12 flex-none rounded-btn bg-brand px-5 text-label font-bold text-white">{submitLabel}</button>
        </form>
      )}
    </>
  );
}
