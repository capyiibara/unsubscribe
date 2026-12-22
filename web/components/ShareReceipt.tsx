"use client";

import { useEffect, useRef, useState } from "react";
import { Drawer } from "vaul";
import { Download, Share2, X } from "lucide-react";
import type { Service } from "@/lib/data";
import { level, title } from "@/lib/persona";
import { CARD_H, CARD_W, crayon, drawCard, type CardData } from "@/lib/sketch";
import { track } from "@/lib/track";
import FeedbackCard from "@/components/FeedbackCard";
import { shouldAsk } from "@/lib/feedback";

const SCALE = 3; // 저장 이미지 1080×1920


type Props = { open: boolean; onClose: () => void; items: Service[]; cut: string[]; price: (s: Service) => number };

// 영수증 공유하기: 손그림 카드 미리보기 = 저장되는 그림 그대로
export default function ShareReceipt({ open, onClose, items, cut, price }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [masked, setMasked] = useState(false);
  const [busy, setBusy] = useState(false);

  const live = items.filter((s) => !cut.includes(s.service_id));
  const dead = items.filter((s) => cut.includes(s.service_id));
  const monthly = live.reduce((a, s) => a + price(s), 0);
  // 해지한 구독을 맨 위에, 전부 보여 줌(화면 영수증과 같은 기준)
  const ordered = [...dead, ...live];
  const data: Omit<CardData, "year"> = {
    rows: ordered.map((s) => ({ name: s.name, monthly: price(s), cut: cut.includes(s.service_id) })),
    total: monthly,
    cutCount: dead.length,
    plugs: live.slice(0, 4).map((s) => ({ ...crayon(s.bg, s.fg), mark: s.mark })),
    extra: Math.max(0, live.length - 4),
    rolled: dead[0] ? crayon(dead[0].bg, dead[0].fg).fill : null,
    step: level(monthly).step,
    title: title(live.map((s) => s.service_id), dead.length, monthly) ?? "골고루 구독러",
    masked,
  };
  const key = JSON.stringify(data);

  useEffect(() => {
    if (!open) return;
    let off = false;
    // 캔버스는 글꼴이 다 받아진 뒤에 그려야 도트·가는 글씨가 제대로 나옴
    Promise.all([document.fonts.load("11px Galmuri11"), document.fonts.load('300 21px "Pretendard Variable"')]).then(() => {
      const c = ref.current;
      if (off || !c) return;
      const ctx = c.getContext("2d")!;
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      drawCard(ctx, { ...JSON.parse(key), year: new Date().getFullYear() });
    });
    return () => {
      off = true;
    };
  }, [open, key]);

  const blob = () => new Promise<Blob | null>((r) => ref.current?.toBlob(r, "image/png"));
  const name = "구독오프-영수증.png";

  const [ask, setAsk] = useState(false);
  async function share() {
    setBusy(true);
    try {
      const b = await blob();
      if (!b) return;
      const file = new File([b], name, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `내 구독 연말정산: ${data.title}, 문어발 ${data.step}단계. 너도 뽑아봐 ${location.origin}/?utm_source=share_card` });
        track("share_card_shared", { step: data.step, masked });
        if (shouldAsk("share_after")) setAsk(true);
      } else save(b);
    } catch {
      // 사용자가 공유 창을 닫은 경우: 아무것도 안 함
    } finally {
      setBusy(false);
    }
  }
  function save(b: Blob) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
    track("share_card_saved", { step: data.step, masked });
    if (shouldAsk("share_after")) setAsk(true);
  }

  return (
    <Drawer.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-x-0 top-0 h-lvh z-40 bg-black/45" />
        <Drawer.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[94svh] w-full max-w-[430px] flex-col rounded-t-sheet bg-background pt-2.5 outline-none"
        >
          <Drawer.Handle className="mb-3 flex-none !h-[5px] !w-10 !bg-line" />
          <div className="flex items-center justify-between px-5">
            <Drawer.Title className="text-sheet-title font-black">영수증 공유하기</Drawer.Title>
            <Drawer.Close aria-label="닫기" className="grid size-11 place-items-center rounded-full bg-chip">
              <X size={20} strokeWidth={2.5} aria-hidden />
            </Drawer.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-3 pt-3">
            <canvas
              ref={ref}
              width={CARD_W * SCALE}
              height={CARD_H * SCALE}
              role="img"
              aria-label={`구독 연말정산 카드: ${data.title}, 문어발 ${data.step}단계`}
              className="mx-auto block h-auto w-full max-w-[300px] rounded-lg shadow-md"
            />
            <label className="mt-4 flex min-h-11 items-center justify-center gap-2 text-label font-bold">
              <input type="checkbox" checked={masked} onChange={(e) => setMasked(e.target.checked)} className="size-5 accent-[var(--brand)]" />
              금액 가리기
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-line px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
            <button
              type="button"
              onClick={async () => {
                const b = await blob();
                if (b) save(b);
              }}
              className="flex min-h-13 items-center justify-center gap-2 rounded-btn border border-brand bg-brand-soft text-body font-extrabold text-brand-ink active:bg-brand/20"
            >
              <Download size={18} strokeWidth={2.5} aria-hidden />
              이미지 저장
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={share}
              className="flex min-h-13 items-center justify-center gap-2 rounded-btn bg-brand text-body font-extrabold text-on-brand active:bg-brand-strong disabled:opacity-60"
            >
              <Share2 size={18} strokeWidth={2.5} aria-hidden />
              공유하기
            </button>
          </div>
          {ask && open && <FeedbackCard where="share_after" onClose={() => setAsk(false)} />}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
