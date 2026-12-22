"use client";

import { useEffect, useRef, useState } from "react";
import { Drawer } from "vaul";
import { CircleHelp, ExternalLink, X, Unplug } from "lucide-react";
import { commonRoutes, won, type Channel, type Service } from "@/lib/data";
import { track } from "@/lib/track";
import FeedbackCard from "@/components/FeedbackCard";
import { QUICK_RETURN_SEC, shouldAsk } from "@/lib/feedback";
import { Mark } from "@/components/Rug";
import channelsJson from "@/data/channels.json";

// 통신사 결제: 가입한 통신사의 부가서비스 해지 화면(폰은 앱, PC는 웹)
const carriers = channelsJson.carrier.carriers;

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
  // null이면 공식 가격으로 되돌림
  onPay: (n: number | null) => void;
  cancelled: boolean;
  onDone: (checked: boolean) => void;
  onClose: () => void;
  // 멀티탭에 꽂힌 구독일 때만: 잘못 꽂은 걸 목록에서 빼기(해지와 다름, 아낀 돈에 안 셈)
  onRemove?: () => void;
};

// '모르겠어요': 이 기기의 스토어 중 이 서비스가 받는 곳만(PC는 둘 다)
function unknownStores(ua: string, channels: Channel[]) {
  return (["apple", "google_play"] as const).filter((c) => channels.includes(c) && (/iPhone|iPad/i.test(ua) ? c === "apple" : /Android/i.test(ua) ? c === "google_play" : true));
}

export default function CancelSheet({ service, price, plan, onPlan, onPay, cancelled, onDone, onClose, onRemove }: Props) {
  const open = !!service;
  const [chan, setChan] = useState<Channel | "unknown" | null>(null);
  const [editing, setEditing] = useState(false);
  const [shown, setShown] = useState(service);
  const [ask, setAsk] = useState(false);
  // 해지하러 가기를 누른 시각: 탭으로 돌아오면 의견을 물음
  const leftAt = useRef(0);
  if (service && service !== shown) { setShown(service); setChan(null); setEditing(false); setAsk(false); } // keep content while sliding out
  useEffect(() => {
    if (!open) return;
    // shortcut: 같은 탭에서 이동해 페이지가 새로 로드되면 못 잡음(새 탭·앱 전환·뒤로가기 캐시만), 놓치는 게 많으면 sessionStorage로 이어받기
    const back = () => {
      if (document.visibilityState !== "visible" || !leftAt.current) return;
      const sec = (Date.now() - leftAt.current) / 1000;
      leftAt.current = 0;
      if (sec >= QUICK_RETURN_SEC && shouldAsk("cancel_return")) setAsk(true);
    };
    document.addEventListener("visibilitychange", back);
    window.addEventListener("pageshow", back);
    return () => {
      document.removeEventListener("visibilitychange", back);
      window.removeEventListener("pageshow", back);
    };
  }, [open]);

  const s = shown;
  const cur = s?.plans[plan];
  const full = cur?.monthly_krw ?? 0;
  // 직접 입력하기를 눌렀거나 고친 금액이 있으면 입력 칸을 보여 줌
  // 닫히는 동안엔 price가 0으로 들어오므로 열려 있을 때만 판단
  // 0원 = 혜택·무료 체험(무료 기간, 통신사 요금제, 다른 구독에 포함). 입력 칸 대신 칩으로 보여 줌
  const benefit = open && !editing && price === 0;
  const custom = open && (editing || (price !== full && !benefit));
  const shares = cur?.share ? Array.from({ length: cur.share }, (_, i) => i + 1) : [];
  const setAmount = (n: number, how: string) => {
    onPay(n === full ? null : n);
    if (s) track("my_payment_set", { service_id: s.service_id, how, amount: n, full });
  };
  const channels = s ? (Object.keys(s.channels) as Channel[]) : [];
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  // 기기 스토어로 결제할 수 없는 서비스(안드로이드의 넷플릭스)에서 '모르겠어요'면 서비스에서 바로 결제한 것으로 봄
  const via = chan === "unknown" && !unknownStores(ua, channels).length && channels.includes("direct") ? "direct" : chan;
  const route = s && via && via !== "unknown" ? (via === "direct" ? s.channels.direct : s.channels[via] ?? commonRoutes[via]) : null;

  // 기기 종류는 화면 문구에만 쓰고 저장하지 않음
  const mobile = typeof navigator !== "undefined" && /Android|iPhone|iPad/i.test(navigator.userAgent);
  // shortcut: Threads 인앱 브라우저 UA 문자열(Barcelona)은 추정, 실제 폰에서 확인 후 고정
  const inApp = typeof navigator !== "undefined" && /Barcelona|Instagram|FBAN|FBAV|KAKAOTALK|Line\//i.test(navigator.userAgent);
  const hint = !route?.where ? null
    : inApp && route.cancel_url ? "버튼을 눌러도 안 열리면 오른쪽 위 ⋯ → 외부 브라우저로 열어 주세요. 앱 안 화면은 로그인이 풀려 있어요"
    : route.where === "web" ? (mobile ? "앱에는 해지 메뉴가 없어요. 로그인된 크롬·사파리에서 열어야 바로 가요" : "앱에는 해지 메뉴가 없어요. 웹에서만 돼요")
    : route.where === "app" ? (mobile ? "웹에는 해지 메뉴가 없어요. 앱에서만 돼요" : "PC에서는 해지할 수 없어요. 순서를 기억해 두세요")
    : null;

  const web = (url: string) => ({ href: inApp ? escapeUrl(url, ua) : url, blank: !inApp });
  // 서비스 경로에 주소가 없으면 결제처 공통 주소를 씀
  const url = route?.cancel_url ?? (via && via !== "unknown" && via !== "direct" ? commonRoutes[via].cancel_url : null);
  // 앱에서만 해지되는 서비스: 해지 화면 직행 링크가 없어 앱만 열어 주고 순서는 사람이 따라감
  const viaApp = !!(s?.app && route && via === "direct" && (mobile || route.where === "app"));
  const guide = via === "direct" && !!route?.guide && !viaApp;
  // 어느 결제처를 골라도 누를 버튼이 하나는 있게 함
  const acts: { href: string; blank: boolean; label: string; extra?: Record<string, unknown> }[] =
    !s ? []
    // shortcut: 공식 해지 안내 주소가 없는 서비스는 검색으로 보냄, services.json에 cancel_url이 채워지면 아래 분기로 바뀜
    : !channels.length || (via === "direct" && !url && !(s.app && mobile))
      ? [{ ...web(`https://www.google.com/search?q=${encodeURIComponent(`${s.name} 구독 해지 방법`)}`), label: `${s.name} 해지 방법 찾아보기`, extra: { search: true } }]
    : via === "unknown"
      ? unknownStores(ua, channels).map((c) => ({
          ...web(commonRoutes[c].cancel_url!),
          label: c === "apple" ? "iPhone 구독 목록에서 해지하기" : "구글플레이 정기 결제에서 해지하기",
          extra: { target: c },
        }))
    : !route ? []
    // 앱에서만 해지되는 서비스는 약관·안내 글 대신 앱으로 보냄(PC는 앱 스토어 화면)
    : viaApp && s.app
      ? [{ href: appUrl(s.app, ua), blank: false, label: `${s.app.label} 앱 열기`, extra: { app_open: true } }]
    : url ? [{ ...web(url), label: inApp ? "바깥 브라우저에서 해지 화면 열기" : guide ? `${s.name} 해지 방법 보기` : via === "direct" ? `${s.name} 해지 화면으로 가기` : `${commonRoutes[via as Exclude<Channel, "direct">].label} 해지 화면으로 가기` }]
    : via === "carrier"
      ? carriers.map((k) => (mobile
          ? { href: appUrl(k.app, ua), blank: false, label: k.label, extra: { carrier: k.label, app_open: true } }
          : { ...web(k.url), label: k.label, extra: { carrier: k.label } }))
    : [];
  const caption = via === "unknown" ? "앱 스토어 구독 목록에 있는지 먼저 확인해 보세요"
    : via === "carrier" && !url ? (mobile ? "가입한 통신사 앱을 열어요" : "가입한 통신사의 부가서비스 화면을 열어요")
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
      {/* iOS 26 사파리: 아래 붙은 고정 배경은 툴바 밑을 못 덮어 뒤 화면이 비침 → 위에 붙이고 큰 화면 높이(lvh)로 */}
      <Drawer.Overlay className="fixed inset-x-0 top-0 h-lvh z-40 bg-black/45" />
      <Drawer.Content
        aria-describedby={undefined}
        className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88svh] w-full max-w-[430px] flex-col rounded-t-sheet bg-background pt-2.5 outline-none"
      >
        <Drawer.Handle className="mb-4 flex-none !h-[5px] !w-10 !bg-line" />
        {s && (
          <>
          {/* 내용만 스크롤하고 버튼 줄은 시트 아래에 붙여 둠 */}
          <div className={`min-h-0 overflow-y-auto px-5 ${acts.length ? "pb-4" : "pb-8"}`}>
            <div className="flex items-center gap-3">
              <Mark s={s} size={40} />
              <div className="flex-1">
                <Drawer.Title className="text-sheet-title font-black">{s.name}</Drawer.Title>
                <p className="text-sm text-soft tabular-nums">월 <span className="font-num">{won(price)}</span> · 1년이면 <span className="font-num">{won(price * 12)}</span></p>
              </div>
              <Drawer.Close aria-label="닫기" className="grid size-11 place-items-center rounded-full bg-chip">
                <X size={20} strokeWidth={2.5} aria-hidden />
              </Drawer.Close>
            </div>

            <p className="mb-3 mt-6 text-body-strong font-bold">얼마 내고 있어요?</p>
            <div role="group" aria-label="요금제" className="flex flex-wrap gap-2">
              {s.plans.map((p, i) => (
                <button
                  key={p.name}
                  type="button"
                  aria-pressed={plan === i && !custom && !benefit}
                  onClick={() => { setEditing(false); onPlan(i); }}
                  className="min-h-10 rounded-full border border-line px-4 text-sm font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-background"
                >
                  {p.name} <span className="font-num tabular-nums opacity-70">{won(p.monthly_krw)}</span>
                </button>
              ))}
              <button
                type="button"
                aria-pressed={benefit}
                onClick={() => { setEditing(false); setAmount(0, "benefit"); }}
                className="min-h-10 rounded-chip border border-line px-4 text-label font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-background"
              >
                혜택·무료 체험 <span className="font-num tabular-nums opacity-70">0원</span>
              </button>
              <button
                type="button"
                aria-pressed={custom}
                onClick={() => { setEditing(true); if (s) track("my_payment_opened", { service_id: s.service_id }); }}
                className="min-h-10 rounded-full border border-line px-4 text-sm font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-background"
              >
                직접 입력
              </button>
            </div>

            {custom && (
              <div className="mt-4 rounded-2xl border-[1.5px] border-brand p-4">
                <p className="mb-2 flex items-baseline justify-between font-extrabold">
                  내가 내는 돈
                  <span className="text-xs font-medium text-soft tabular-nums">{cur?.name} {won(full)}{shares.length ? ` · 최대 ${cur?.share}명` : ""}</span>
                </p>
                {shares.length > 0 && (
                  <div role="group" aria-label="몇 명이 나눠 내요" className="mb-3 flex flex-wrap gap-2">
                    {shares.map((n) => {
                      const v = Math.round(full / n);
                      return (
                        <button
                          key={n}
                          type="button"
                          aria-pressed={price === v}
                          onClick={() => setAmount(v, `split_${n}`)}
                          className="flex min-h-11 flex-col items-center justify-center rounded-field border border-line px-3 py-1 text-sm font-bold leading-tight aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-background"
                        >
                          {n === 1 ? "혼자" : `${n}명`}
                          <span className="font-num text-xs font-medium opacity-70 tabular-nums">{won(v)}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                <label className="flex min-h-12 items-center gap-2 rounded-field border-[1.5px] border-line bg-background px-3 focus-within:border-ink">
                  <span className="flex-none text-caption text-soft">직접 입력</span>
                  <input
                    inputMode="numeric"
                    value={price.toLocaleString("ko-KR")}
                    onChange={(e) => {
                      const n = Number(e.target.value.replace(/[^0-9]/g, "").slice(0, 7));
                      onPay(n === full ? null : n);
                    }}
                    onBlur={() => setAmount(price, "input")}
                    aria-label="내가 내는 돈(원)"
                    className="min-w-0 flex-1 bg-transparent text-right text-lg font-black tabular-nums outline-none"
                  />
                  <span className="font-bold text-soft">원</span>
                </label>
              </div>
            )}

            {!channels.length ? (
              <p className="mt-4 rounded-2xl bg-chip p-4">아직 해지 경로를 확인하고 있어요. 확인되면 결제처별 단계와 확인일을 함께 보여 드릴게요.</p>
            ) : (
              <>
                <div className="mt-8 border-t border-line pt-6">
                  <p className="text-section font-extrabold">해지하러 가기</p>
                  <p className="mb-3 mt-1 text-caption text-soft">결제한 곳을 고르면 그곳의 해지 화면으로 바로 보내 드려요</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {/* 결제처가 하나뿐이면 고를 게 없어 '모르겠어요'를 두지 않음 */}
                  {[...channels, ...(channels.length > 1 ? (["unknown"] as const) : [])].map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={chan === c}
                      onClick={() => pick(c)}
                      className="min-h-11 rounded-field border-[1.5px] border-line px-4 text-body font-semibold aria-pressed:border-brand aria-pressed:bg-brand-soft"
                    >
                      {c === "direct" ? `${s.name}에서 바로 결제` : c === "unknown" ? <span className="flex items-center gap-2"><CircleHelp size={18} strokeWidth={2.5} aria-hidden />어디서 했는지 모르겠어요</span> : commonRoutes[c].label}
                    </button>
                  ))}
                </div>

                {chan === "unknown" && (
                  <p className="mt-4 rounded-2xl bg-chip p-4 text-body">
                    카드 명세서의 가맹점 이름을 보세요. <b>Apple</b>이면 iPhone에서, <b>Google</b>이면 구글플레이에서, 통신 요금에 붙어 나오면 통신사에서 해지해요. 그 외에는 {s.name}에서 직접 결제한 거예요.
                  </p>
                )}

                {route && (
                  <>
                    {(viaApp || guide) && <p className="mt-4 text-label font-bold">해지 화면으로 바로 가는 링크는 없어요. {viaApp ? "앱을 열고" : "로그인하고"} 아래 순서대로 눌러요</p>}
                    <ol className={viaApp || guide ? "mt-2" : "mt-4"}>
                      {route.steps.map((t, i) => (
                        <li key={i} className="flex items-center gap-3 border-b border-line py-3 font-semibold">
                          <span className={`grid size-8 flex-none place-items-center rounded-full border-[1.5px] font-receipt text-caption font-normal ${i === route.steps.length - 1 ? "border-warn text-warn" : "border-ink text-ink"}`}>#{i + 1}</span>
                          {t}
                        </li>
                      ))}
                    </ol>
                    <p className="mt-3 text-caption text-soft">
                      {route.source}
                      {checked ? ` · ${checked} 확인` : ""}
                    </p>
                    {stale && <p className="mt-1 text-caption font-bold text-warn">확인한 지 60일이 넘어 경로가 바뀌었을 수 있어요</p>}
                    {chan === "direct" && s.timing && <p className="mt-3 text-label font-semibold">{s.timing}</p>}
                    {hint && <p className="mt-2 text-caption font-bold text-warn">{hint}</p>}
                  </>
                )}
              </>
            )}
            {onRemove && (
              <div className="mt-8 mb-2 border-t border-line pt-5">
                <p className="text-caption text-soft">{cancelled ? "목록에서 지우면 아낀 돈 기록도 같이 지워져요" : "안 쓰는 구독을 잘못 꽂았다면"}</p>
                <button
                  type="button"
                  onClick={onRemove}
                  className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-btn border border-line bg-chip text-label font-bold text-ink active:bg-line"
                >
                  <Unplug size={18} strokeWidth={2.5} aria-hidden />
                  멀티탭에서 빼기
                </button>
              </div>
            )}
          </div>
          {channels.length > 0 && !chan && (
            <div className="flex-none border-t border-line px-5 pb-8 pt-3">
              <p className="flex min-h-13 items-center justify-center rounded-btn bg-chip px-3 text-center text-body font-bold text-soft">결제한 곳을 고르면 해지 화면으로 연결돼요</p>
            </div>
          )}
          {acts.length > 0 && (
            <div className="flex-none border-t border-line px-5 pb-8 pt-3">
              {caption && <p className="mb-2 text-caption font-bold text-soft">{caption}</p>}
              {/* 0원 = 이유별로 해지할 곳이 다름(해지 버튼은 숨기지 않음), 0원보다 크고 정가보다 적으면 = 나눠 내기 */}
              {price < full && (
                <p className="mb-3 rounded-xl bg-brand-soft px-3 py-3 text-caption leading-snug">
                  {price === 0
                    ? <><b>0원으로 쓰고 있다면</b> 이유에 따라 해지할 곳이 달라요<br />· <b>무료 체험</b>: 끝나기 전에 해지해야 돈이 안 나가요<br />· <b>통신사 요금제</b>: 통신사에서 부가서비스를 해지해요<br />· <b>다른 구독에 포함</b>(쿠팡 와우 등): 그 구독을 해지해야 끊겨요</>
                    : <><b>나눠 내고 있다면</b> 결제한 사람이 해지해야 끊겨요. 내가 결제한 게 아니면 결제한 사람이나 공유 앱(피클플러스 등)에서 빠지면 돼요.</>}
                </p>
              )}
              {/* 버튼이 하나면 주 버튼. 여럿이면 "내 것 하나 고르기"라 모두 같은 무게(통신사처럼 짧으면 한 줄, 길면 세로로) */}
              <div className={acts.length === 1 ? "" : acts.every((a) => a.label.length <= 6) ? "grid grid-cols-3 gap-2" : "flex flex-col gap-2"}>
                {acts.map((a) => (
                  <a
                    key={a.href}
                    href={a.href}
                    target={a.blank ? "_blank" : undefined}
                    rel="noopener"
                    onClick={() => (leftAt.current = Date.now(), track("cancel_link_clicked", { service_id: s.service_id, channel: chan, where: route?.where, mobile, in_app: inApp, saved_monthly_krw: price, ...a.extra }))}
                    className={`flex min-h-13 items-center justify-center gap-2 rounded-btn px-4 text-center text-body font-extrabold ${acts.length === 1 ? "bg-brand text-on-brand active:bg-brand-strong" : "border border-brand bg-brand-soft text-brand-ink active:bg-brand/20"}`}
                  >
                    {a.label}
                    <ExternalLink size={18} strokeWidth={2.5} aria-hidden className="flex-none" />
                  </a>
                ))}
              </div>
              {/* 해지하러 가는 버튼이 있으면 결제처를 몰라도(모르겠어요·검색) 늘 체크 */}
              <label className="mt-3 flex min-h-11 items-center gap-3 font-bold">
                <input
                  type="checkbox"
                  checked={cancelled}
                  onChange={(e) => {
                    onDone(e.target.checked);
                    if (e.target.checked) track("cancel_done_checked", { service_id: s.service_id, channel: chan, saved_monthly_krw: price });
                  }}
                  className="peer sr-only"
                />
                {/* 체크 = 플러그 뽑기: 빈 네모 → 주황 칠 위로 플러그가 튀어 오름 */}
                <span aria-hidden className="grid size-5.5 flex-none place-items-center rounded-[5px] border-[1.5px] border-soft bg-background peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-checked:border-sub peer-checked:bg-sub">
                  {cancelled && <Unplug size={15} strokeWidth={2.5} className="animate-[unplug_.45s_cubic-bezier(.3,1.6,.5,1)] text-on-sub" />}
                </span>
                {cancelled ? "뽑았어요!" : "해지 끝냈어요"}{" "}
                <span className="text-sm font-medium text-soft">{cancelled ? (price ? `월 ${won(price)} 아꼈어요` : "영수증에서 뺐어요") : price === 0 ? "영수증에 혜택, 0원이라고 표시돼요" : "영수증에서 빠져요"}</span>
              </label>
            </div>
          )}
          </>
        )}
        {ask && open && s && <FeedbackCard where="cancel_return" serviceId={s.service_id} onClose={() => setAsk(false)} />}
      </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
