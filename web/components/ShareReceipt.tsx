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
  const [url, setUrl] = useState("");
  // 미리 만든 그림: 아이폰 사파리는 누른 직후에만 공유 창을 열어 줘서, 누른 뒤 그림을 만들면 막힘
  const made = useRef<Blob | null>(null);
  // 앱 안 브라우저 등 바로 저장이 안 될 때: 미리보기를 길게 눌러 저장하라고 알려 줌
  const [pressHint, setPressHint] = useState(false);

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
      // 미리보기는 <img>로: 길게 누르면 폰이 '사진 앱에 저장'·'이미지 다운로드'를 띄움(캔버스는 안 됨)
      c.toBlob((b) => { if (!off && b) { made.current = b; setUrl((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(b); }); } }, "image/png");
    });
    return () => {
      off = true;
    };
  }, [open, key]);

  const blob = async () => made.current ?? new Promise<Blob | null>((r) => ref.current?.toBlob(r, "image/png"));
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
      } else await save();
    } catch {
      // 사용자가 공유 창을 닫은 경우: 아무것도 안 함
    } finally {
      setBusy(false);
    }
  }
  // 안드로이드(갤럭시 등): 다운로드 폴더에 저장 → 갤러리·구글 포토의 'Download' 앨범에 보임
  function download(b: Blob) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = name;
    a.click();
    // 바로 지우면 안드로이드 크롬이 받기 전에 주소가 사라져 저장이 안 될 수 있음
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
  }
  // 이미지 저장 → 사진첩. 웹은 사진첩에 바로 못 넣어서 기기마다 사진첩으로 가는 길을 씀
  async function save() {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad/i.test(ua);
    // shortcut: 앱 안 브라우저 UA는 해지 시트와 같은 추정 목록, 실제 폰에서 확인 후 고정
    const inApp = /Barcelona|Instagram|FBAN|FBAV|KAKAOTALK|Line\//i.test(ua);
    const b = await blob();
    if (!b) return;
    let how = "download";
    if (inApp) { how = "long_press"; setPressHint(true); }
    else if (ios) {
      // 아이폰: 그림만 담아 공유 창을 열면 맨 위 '이미지 저장'이 사진 앱에 저장함(파일 앱 아님)
      const file = new File([b], name, { type: "image/png" });
      if (!navigator.canShare?.({ files: [file] })) { how = "long_press"; setPressHint(true); }
      else {
        try { await navigator.share({ files: [file] }); how = "photos_sheet"; }
        catch { return; } // 공유 창을 닫음: 저장 안 한 것
      }
    } else download(b);
    track("share_card_saved", { step: data.step, masked, how });
    if (how !== "long_press" && shouldAsk("share_after")) setAsk(true);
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
            <canvas ref={ref} width={CARD_W * SCALE} height={CARD_H * SCALE} aria-hidden className="hidden" />
            {url ? (
              // eslint-disable-next-line @next/next/no-img-element -- 방금 그린 그림(blob 주소)이라 next/image가 필요 없음
              <img src={url} alt={`구독 연말정산 카드: ${data.title}, 문어발 ${data.step}단계`} className="mx-auto block h-auto w-full max-w-[300px] rounded-lg shadow-md" />
            ) : (
              <div className="mx-auto aspect-[9/16] w-full max-w-[300px] rounded-lg bg-chip" />
            )}
            <label className="mt-4 flex min-h-11 items-center justify-center gap-2 text-label font-bold">
              <input type="checkbox" checked={masked} onChange={(e) => setMasked(e.target.checked)} className="size-5 accent-[var(--brand)]" />
              금액 가리기
            </label>
          </div>
          {/* 버튼 바로 위: 미리보기 아래에 두면 화면 밖이라 눌러도 아무 일 없는 것처럼 보임 */}
          {pressHint && <p role="status" className="flex-none border-t border-line px-5 pt-3 text-center text-caption font-bold text-warn">위 이미지를 길게 눌러 &apos;사진 앱에 저장&apos;(갤럭시는 &apos;이미지 저장&apos;)을 눌러 주세요</p>}
          <div className={`grid grid-cols-2 gap-2 px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3 ${pressHint ? "" : "border-t border-line"}`}>
            <button
              type="button"
              onClick={save}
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
