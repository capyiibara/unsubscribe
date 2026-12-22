"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { Drawer } from "vaul";
import type { Service } from "@/lib/data";
import PayPicker, { type PayHow } from "./PayPicker";
import { Mark } from "./Rug";

// 꽂을 때 요금제를 한 번 고르는 작은 시트. 칩 묶음은 해지 시트와 같은 PayPicker. 닫으면(바깥·✕·끌어내림) 안 꽂힘
export default function PlanSheet({ service: s, onPick, onCancel, onClose }: {
  service: Service | null;
  // pay: null이면 요금제 가격 그대로, 숫자면 그 금액(0 = 혜택)
  onPick: (plan: number, pay: number | null, how: PayHow) => void;
  onCancel: () => void;
  onClose: () => void;
}) {
  const [shown, setShown] = useState(s);
  if (s && s !== shown) setShown(s);
  const v = shown;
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
              <PayPicker key={v.service_id} service={v} submitLabel="꽂기" onPick={onPick} />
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
