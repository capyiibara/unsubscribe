"use client";

import { useState } from "react";
import { Drawer } from "vaul";
import { CircleHelp, ExternalLink, X } from "lucide-react";
import { commonRoutes, won, type Channel, type Service } from "@/lib/data";
import { track } from "@/lib/track";

// 확인일이 60일 넘으면 경로가 바뀌었을 수 있음(PRD 6장)
const isStale = (d?: string | null) => !!d && Date.now() - Date.parse(d) > 60 * 864e5;

// 앱 안 브라우저(스레드 등)에서 로그인된 바깥 브라우저·스토어 앱으로 넘기는 주소
// shortcut: 스레드가 이 형식을 막는지는 실제 폰에서 확인 전, 막히면 hint의 ⋯ 안내로 대신함
const escapeUrl = (url: string, ua: string) => {
  const rest = url.replace(/^https:\/\//, "");
  if (/Android/i.test(ua)) {
    const pkg = url.startsWith("https://play.google.com/") ? "com.android.vending" : "com.android.chrome";
    return `intent://${rest}#Intent;scheme=https;package=${pkg};S.browser_fallback_url=${encodeURIComponent(url)};end`;
  }
  if (/iPhone|iPad/i.test(ua)) return `x-safari-https://${rest}`; // iOS 17+
  return url;
};

// 앱 열기: 안드로이드는 앱을 바로 열고 없으면 Play 스토어, 아이폰은 App Store 화면(설치돼 있으면 '열기')
const appUrl = (app: NonNullable<Service["app"]>, ua: string) =>
  /Android/i.test(ua)
    ? `intent://#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=${app.android};S.browser_fallback_url=${encodeURIComponent(`https://play.google.com/store/apps/details?id=${app.android}`)};end`
    : app.ios;

type Props = {
  service: Service | null;
  price: number;
  plan: number;
  onPlan: (i: number) => void;
  cancelled: boolean;
  onDone: (checked: boolean) => void;
  onClose: () => void;
};

export default function CancelSheet({ service, price, plan, onPlan, cancelled, onDone, onClose }: Props) {
  const open = !!service;
  const [chan, setChan] = useState<Channel | "unknown" | null>(null);
  const [shown, setShown] = useState(service);
  if (service && service !== shown) { setShown(service); setChan(null); } // keep content while sliding out

  const s = shown;
  const channels = s ? (Object.keys(s.channels) as Channel[]) : [];
  const route = s && chan && chan !== "unknown" ? (chan === "direct" ? s.channels.direct : s.channels[chan] ?? commonRoutes[chan]) : null;

  // 기기 종류는 화면 문구에만 쓰고 저장하지 않음
  const mobile = typeof navigator !== "undefined" && /Android|iPhone|iPad/i.test(navigator.userAgent);
  // shortcut: Threads 인앱 브라우저 UA 문자열(Barcelona)은 추정, 실제 폰에서 확인 후 고정
  const inApp = typeof navigator !== "undefined" && /Barcelona|Instagram|FBAN|FBAV|KAKAOTALK|Line\//i.test(navigator.userAgent);
  const hint = !route?.where ? null
    : inApp && route.cancel_url ? "버튼을 눌러도 안 열리면 오른쪽 위 ⋯ → 외부 브라우저로 열어 주세요. 앱 안 화면은 로그인이 풀려 있어요"
    : route.where === "web" ? (mobile ? "앱에는 해지 메뉴가 없어요. 로그인된 크롬·사파리에서 열어야 바로 가요" : "앱에는 해지 메뉴가 없어요. 웹에서만 돼요")
    : route.where === "app" ? (mobile ? "웹에는 해지 메뉴가 없어요. 앱에서만 돼요" : "PC에서는 해지할 수 없어요. 순서를 기억해 두세요")
    : null;

  const checked = chan === "direct" ? s?.verified_at : chan && chan !== "unknown" ? commonRoutes[chan].verified_at : null;
  const [stale, setStale] = useState(false);

  const pick = (c: Channel | "unknown") => {
    setChan(c);
    // 시각은 렌더 중에 읽지 않고 고르는 순간에 계산
    const d = c === "direct" ? s?.verified_at : c !== "unknown" ? commonRoutes[c].verified_at : null;
    setStale(isStale(d));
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
              <div className="flex-1">
                <Drawer.Title className="text-sheet-title font-black">{s.name} 해지하기</Drawer.Title>
                <p className="text-sm text-soft tabular-nums">월 {won(price)} · 1년이면 {won(price * 12)}</p>
              </div>
              <Drawer.Close aria-label="닫기" className="grid size-11 place-items-center rounded-full bg-chip">
                <X size={20} strokeWidth={2.5} aria-hidden />
              </Drawer.Close>
            </div>

            {s.plans.length > 1 && (
              <div role="group" aria-label="요금제" className="mt-4 flex flex-wrap gap-1.5">
                {s.plans.map((p, i) => (
                  <button
                    key={p.name}
                    type="button"
                    aria-pressed={plan === i}
                    onClick={() => onPlan(i)}
                    className="min-h-10 rounded-full border border-line px-3.5 text-sm font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-background"
                  >
                    {p.name} <span className="tabular-nums opacity-70">{won(p.monthly_krw)}</span>
                  </button>
                ))}
              </div>
            )}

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
                      {checked ? ` · ${checked} 확인` : ""}
                    </p>
                    {stale && <p className="mt-1 text-[13px] font-bold text-warn">확인한 지 60일이 넘어 경로가 바뀌었을 수 있어요</p>}
                    {chan === "direct" && s.timing && <p className="mt-3 text-[14px] font-semibold">{s.timing}</p>}
                    {hint && <p className="mt-2 text-[13px] font-bold text-warn">{hint}</p>}
                    {route.cancel_url ? (
                      <a
                        href={inApp ? escapeUrl(route.cancel_url, navigator.userAgent) : route.cancel_url}
                        target={inApp ? undefined : "_blank"}
                        rel="noopener"
                        onClick={() => track("cancel_link_clicked", { service_id: s.service_id, channel: chan, where: route.where, mobile, in_app: inApp, saved_monthly_krw: price })}
                        className="mt-4 flex min-h-13 items-center justify-center gap-1.5 rounded-btn bg-acc font-extrabold text-white"
                      >
                        {inApp ? "외부 브라우저에서 해지 화면 열기" : route.where === "web" ? (mobile ? "브라우저에서 해지 화면 열기" : "웹에서 해지 화면 열기") : "해지 화면 열기"}
                        <ExternalLink size={18} strokeWidth={2.5} aria-hidden />
                      </a>
                    ) : chan === "direct" && s.app && mobile ? (
                      <a
                        href={appUrl(s.app, navigator.userAgent)}
                        onClick={() => track("cancel_link_clicked", { service_id: s.service_id, channel: chan, where: route.where, mobile, in_app: inApp, saved_monthly_krw: price, app_open: true })}
                        className="mt-4 flex min-h-13 items-center justify-center gap-1.5 rounded-btn bg-acc font-extrabold text-white"
                      >
                        {s.app.label}에서 해지하러 가기
                        <ExternalLink size={18} strokeWidth={2.5} aria-hidden />
                      </a>
                    ) : (
                      <p className="mt-4 flex min-h-13 items-center justify-center rounded-btn bg-chip font-bold text-soft">
                        {route.where === "app" && !mobile ? "휴대폰 앱에서 위 순서대로 진행해요" : chan === "direct" ? "앱에서 위 순서대로 진행해요" : "기기·통신사 앱에서 위 순서대로 진행해요"}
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
