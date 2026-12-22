"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { Drawer } from "vaul";
import { won, type Service } from "@/lib/data";
import { Mark } from "./Rug";

// 꽂을 때 요금제를 한 번 고르는 작은 시트. 칩을 누르는 순간 그 요금으로 꽂힘(다음 버튼 없음)
// 혜택·무료 체험 = 0원(무료 기간, 통신사 요금제, 다른 구독에 포함). 닫으면(바깥·✕·끌어내림) 안 꽂힘
// 친구랑 나눠 내요 = 함께 쓰는 요금제(share 2명 이상)가 있을 때만. 몇 명을 누르면 요금÷명으로 바로 꽂힘
export default function PlanSheet({ service: s, onPick, onCancel, onClose }: {
  service: Service | null;
  // pay: null이면 요금제 가격 그대로, 숫자면 그 금액(0 = 혜택)
  onPick: (plan: number, pay: number | null, how: "plan" | "benefit" | "input" | `split_${number}`) => void;
  onCancel: () => void;
  onClose: () => void;
}) {
  const [shown, setShown] = useState(s);
  const [typing, setTyping] = useState(false);
  const [amount, setAmount] = useState(0);
  const [sp, setSp] = useState<number | null>(null); // 나눠 내기로 고른 요금제(null = 안 펼침)
  if (s && s !== shown) { setShown(s); setTyping(false); setSp(null); setAmount(s.plans[0].monthly_krw); }
  const chip = "min-h-10 rounded-chip border border-line px-4 text-label font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-background";
  const v = shown;
  const shared = v ? v.plans.flatMap((p, i) => ((p.share ?? 0) > 1 ? [i] : [])) : [];
  // 기본: 함께 쓰는 인원이 가장 많은 요금제(같으면 비싼 쪽)
  const best = v && shared.length ? shared.reduce((a, b) => { const A = v.plans[a], B = v.plans[b]; return B.share! > A.share! || (B.share === A.share && B.monthly_krw > A.monthly_krw) ? b : a; }) : null;
  return (
    // repositionInputs 끔: 키보드가 뜨면 사파리가 이미 화면을 올리는데 vaul도 키보드 높이만큼 시트를 또 올려 제목이 잘리고 빈 공간이 생김
    <Drawer.Root open={!!s} onOpenChange={(o) => !o && onClose()} repositionInputs={false}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-x-0 top-0 h-lvh z-40 bg-black/45" />
        <Drawer.Content aria-describedby={undefined} className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-[430px] rounded-t-sheet bg-background px-5 pb-8 pt-2.5 outline-none">
          <Drawer.Handle className="mb-4 !h-[5px] !w-10 !bg-line" />
          {v && (
            <>
              <div className="flex items-center gap-3">
                <Mark s={v} size={40} />
                <div className="flex-1">
                  <Drawer.Title className="text-sheet-title font-black">{v.name}</Drawer.Title>
                  <p className="text-caption text-soft">요금제를 누르면 바로 꽂혀요</p>
                </div>
                <Drawer.Close aria-label="닫기" className="grid size-11 place-items-center rounded-chip bg-chip">
                  <X size={20} strokeWidth={2.5} aria-hidden />
                </Drawer.Close>
              </div>
              <p className="mb-3 mt-6 text-body-strong font-bold">얼마 내고 있어요?</p>
              <div role="group" aria-label="요금제" className="flex flex-wrap gap-2">
                {v.plans.map((p, i) => (
                  <button key={p.name} type="button" onClick={() => onPick(i, null, "plan")} className={chip}>
                    {p.name} <span className="font-num tabular-nums opacity-70">{won(p.monthly_krw)}</span>
                  </button>
                ))}
                {best !== null && (
                  <button type="button" aria-pressed={sp !== null} onClick={() => { setTyping(false); setSp(best); }} className={chip}>
                    친구랑 나눠 내요 <span className="font-num opacity-70">1/n</span>
                  </button>
                )}
                <button type="button" onClick={() => onPick(0, 0, "benefit")} className={chip}>
                  혜택·무료 체험 <span className="font-num tabular-nums opacity-70">0원</span>
                </button>
                <button type="button" aria-pressed={typing} onClick={() => { setSp(null); setTyping(true); }} className={chip}>
                  직접 입력
                </button>
              </div>
              {sp !== null && v.plans[sp] && (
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
                          onClick={() => onPick(sp, each, `split_${n}`)}
                          className="flex min-h-12 min-w-[60px] flex-1 flex-col whitespace-nowrap items-center justify-center rounded-field border border-line py-1 text-label font-bold leading-tight active:border-ink active:bg-ink active:text-background"
                        >
                          {n}명
                          <span className="font-num text-micro font-medium tabular-nums opacity-70">{won(each)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              {typing && (
                <form
                  className="mt-4 flex gap-2"
                  onSubmit={(e) => { e.preventDefault(); onPick(0, amount, "input"); }}
                >
                  <label className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-field border-[1.5px] border-line px-3 focus-within:border-ink">
                    <input
                      autoFocus
                      inputMode="numeric"
                      value={amount.toLocaleString("ko-KR")}
                      onChange={(e) => setAmount(Number(e.target.value.replace(/[^0-9]/g, "").slice(0, 7)))}
                      aria-label="내가 내는 돈(원)"
                      className="min-w-0 flex-1 bg-transparent text-right text-body-strong font-black tabular-nums outline-none"
                    />
                    <span className="font-bold text-soft">원</span>
                  </label>
                  <button type="submit" className="min-h-12 flex-none rounded-btn bg-brand px-5 text-label font-bold text-white">꽂기</button>
                </form>
              )}
              {/* 해지 길은 막지 않음: 이유만 미리 알리고 링크는 항상 통과 */}
              <p className="mt-6 text-center text-caption text-soft">요금제를 누르면 영수증에 정확한 금액이 남아요</p>
              <button type="button" onClick={onCancel} className="mx-auto mt-1 block min-h-11 px-3 text-label font-semibold text-soft underline underline-offset-4">
                바로 해지하러 가기 →
              </button>
            </>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
