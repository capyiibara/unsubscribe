"use client";

import { useState } from "react";
import { Drawer } from "vaul";
import { CircleHelp, ExternalLink, X } from "lucide-react";
import { commonRoutes, type Channel, type Service } from "@/lib/data";
import { track } from "@/lib/track";

type Props = {
  service: Service | null;
  price: number;
  cancelled: boolean;
  onDone: (checked: boolean) => void;
  onClose: () => void;
};

export default function CancelSheet({ service, price, cancelled, onDone, onClose }: Props) {
  const open = !!service;
  const [chan, setChan] = useState<Channel | "unknown" | null>(null);
  const [shown, setShown] = useState(service);
  if (service && service !== shown) { setShown(service); setChan(null); } // keep content while sliding out

  const s = shown;
  const channels = s ? (Object.keys(s.channels) as Channel[]) : [];
  const route = s && chan && chan !== "unknown" ? (chan === "direct" ? s.channels.direct : s.channels[chan] ?? commonRoutes[chan]) : null;

  const pick = (c: Channel | "unknown") => {
    setChan(c);
    if (s) track("payment_channel_selected", { service_id: s.service_id, channel: c });
  };

  return (
    // Vaul: 끌어서 닫기·ESC·포커스 가두기·스크롤 잠금을 맡김
    <Drawer.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Drawer.Portal>
      <Drawer.Overlay className="fixed inset-0 z-40 bg-black/45" />
      <Drawer.Content
        aria-describedby={undefined}
        className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[88svh] w-full max-w-[430px] overflow-auto rounded-t-sheet bg-background px-5 pb-7 pt-2.5 outline-none"
      >
        <Drawer.Handle className="mb-3.5 !h-[5px] !w-10 !bg-line" />
        {s && (
          <>
            <div className="flex items-center gap-2.5">
              <span className="grid size-10 place-items-center rounded-full text-[15px] font-black" style={{ background: s.bg, color: s.fg }}>{s.mark}</span>
              <Drawer.Title className="flex-1 text-sheet-title font-black">{s.name} 해지하기</Drawer.Title>
              <Drawer.Close aria-label="닫기" className="grid size-11 place-items-center rounded-full bg-chip">
                <X size={20} strokeWidth={2.5} aria-hidden />
              </Drawer.Close>
            </div>

            {!channels.length ? (
              <p className="mt-4 rounded-2xl bg-chip p-4">아직 해지 경로를 확인하고 있어요. 확인되면 결제처별 단계와 확인일을 함께 보여 드릴게요.</p>
            ) : (
              <>
                <p className="mb-2 mt-5 font-extrabold">어디서 결제했어요?</p>
                <div className="flex flex-wrap gap-2">
                  {[...channels, "unknown" as const].map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={chan === c}
                      onClick={() => pick(c)}
                      className="min-h-11 rounded-xl border-[1.5px] border-line px-3.5 text-[15px] font-semibold aria-pressed:border-acc aria-pressed:bg-acc/10"
                    >
                      {c === "direct" ? `${s.name}에서 직접` : c === "unknown" ? <span className="flex items-center gap-1.5"><CircleHelp size={18} strokeWidth={2.25} aria-hidden />잘 모르겠어요</span> : commonRoutes[c].label}
                    </button>
                  ))}
                </div>

                {chan === "unknown" && (
                  <p className="mt-4 rounded-2xl bg-chip p-4 text-[15px]">
                    카드 명세서의 가맹점 이름을 보세요. <b>Apple</b>이면 iPhone에서, <b>Google</b>이면 구글플레이에서, 통신 요금에 붙어 나오면 통신사에서 해지해요. 그 외에는 {s.name}에서 직접 결제한 거예요.
                  </p>
                )}

                {route && (
                  <>
                    <ol className="mt-4">
                      {route.steps.map((t, i) => (
                        <li key={i} className="flex items-center gap-3 border-b border-line py-2.5 font-semibold">
                          <span className={`grid size-7 flex-none place-items-center rounded-full text-[13px] text-background ${i === route.steps.length - 1 ? "bg-warn" : "bg-ink"}`}>{i + 1}</span>
                          {t}
                        </li>
                      ))}
                    </ol>
                    <p className="mt-2.5 text-[13px] text-soft">
                      {route.source}
                      {chan === "direct" && s.verified_at ? ` · ${s.verified_at} 확인` : ""}
                    </p>
                    {route.cancel_url ? (
                      <a
                        href={route.cancel_url}
                        target="_blank"
                        rel="noopener"
                        onClick={() => track("cancel_link_clicked", { service_id: s.service_id, channel: chan, saved_monthly_krw: price })}
                        className="mt-4 flex min-h-13 items-center justify-center gap-1.5 rounded-btn bg-acc font-extrabold text-white"
                      >
                        해지 페이지로 가기
                        <ExternalLink size={18} strokeWidth={2.5} aria-hidden />
                      </a>
                    ) : (
                      <p className="mt-4 flex min-h-13 items-center justify-center rounded-btn bg-chip font-bold text-soft">
                        {chan === "direct" ? "앱에서 위 순서대로 진행해요" : "기기·통신사 앱에서 위 순서대로 진행해요"}
                      </p>
                    )}
                    <label className="mt-3 flex min-h-11 items-center gap-2.5 font-bold">
                      <input
                        type="checkbox"
                        checked={cancelled}
                        onChange={(e) => {
                          onDone(e.target.checked);
                          if (e.target.checked) track("cancel_done_checked", { service_id: s.service_id, channel: chan, saved_monthly_krw: price });
                        }}
                        className="size-5.5 accent-acc"
                      />
                      해지했어요
                    </label>
                  </>
                )}
              </>
            )}
          </>
        )}
      </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
