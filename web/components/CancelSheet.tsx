"use client";

import { useState } from "react";
import { Drawer } from "vaul";
import { CircleHelp, ExternalLink, X } from "lucide-react";
import { commonRoutes, won, type Channel, type Service } from "@/lib/data";
import { track } from "@/lib/track";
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

// 나눠 내는 구독을 공유 서비스로 낼 때 파티를 나가는 곳
// shortcut: 앱 안 메뉴 이름은 확인 전이라 단계는 일반 문구, 확인되면 앱별 단계로 바꿈
const parties = [
  { label: "피클플러스", web: "https://pickle.plus", app: { label: "피클플러스", ios: "https://apps.apple.com/kr/app/id6474522879", android: "com.picklepluswebview" } },
  { label: "링키드", web: "https://apps.apple.com/kr/app/id1553412232", app: { label: "링키드", ios: "https://apps.apple.com/kr/app/id1553412232", android: "com.peachgrove.linkid" } },
] as const;
type Payer = "me" | "other" | "party";

type Props = {
  service: Service | null;
  price: number;
  plan: number;
  onPlan: (i: number) => void;
  people: number;
  onPeople: (n: number) => void;
  cancelled: boolean;
  onDone: (checked: boolean) => void;
  onClose: () => void;
};

export default function CancelSheet({ service, price, plan, onPlan, people, onPeople, cancelled, onDone, onClose }: Props) {
  const open = !!service;
  const [chan, setChan] = useState<Channel | "unknown" | null>(null);
  const [payer, setPayer] = useState<Payer | null>(null);
  const [party, setParty] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [shown, setShown] = useState(service);
  if (service && service !== shown) { setShown(service); setChan(null); setPayer(null); setParty(null); setCopied(false); } // keep content while sliding out

  const s = shown;
  const split = people > 1;
  // 나눠 내면 결제한 사람이 누군지 골라야 다음 단계가 보임
  const who: Payer | null = split ? payer : "me";
  const full = s ? s.plans[plan]?.monthly_krw ?? 0 : 0;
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

  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const web = (url: string) => ({ href: inApp ? escapeUrl(url, ua) : url, blank: !inApp });
  // 서비스 경로에 주소가 없으면 결제처 공통 주소를 씀
  const url = route?.cancel_url ?? (chan && chan !== "unknown" && chan !== "direct" ? commonRoutes[chan].cancel_url : null);
  // 어느 결제처를 골라도 누를 버튼이 하나는 있게 함
  const pty = party === null ? null : parties[party] ?? null;
  const acts: { href: string; blank: boolean; label: string; extra?: Record<string, unknown> }[] =
    !s || !who || who === "other" ? []
    : who === "party"
      ? party === null ? []
        : pty ? [{ ...(mobile ? { href: appUrl(pty.app, ua), blank: false } : web(pty.web)), label: `${pty.label}에서 파티 나가러 가기`, extra: { party: pty.label, app_open: mobile } }]
        : [{ ...web(`https://www.google.com/search?q=${encodeURIComponent(`${s.name} 공유 파티 나가기`)}`), label: "파티 나가는 방법 찾아보기", extra: { party: "기타", search: true } }]
    // shortcut: 공식 해지 안내 주소가 없는 서비스는 검색으로 보냄, services.json에 cancel_url이 채워지면 아래 분기로 바뀜
    : !channels.length || (chan === "direct" && !url && !(s.app && mobile))
      ? [{ ...web(`https://www.google.com/search?q=${encodeURIComponent(`${s.name} 구독 해지 방법`)}`), label: `${s.name} 해지 방법 찾아보기`, extra: { search: true } }]
    : chan === "unknown"
      ? (/iPhone|iPad/i.test(ua) ? (["apple"] as const) : /Android/i.test(ua) ? (["google_play"] as const) : (["apple", "google_play"] as const)).map((c) => ({
          ...web(commonRoutes[c].cancel_url!),
          label: c === "apple" ? "Apple 구독 목록 열기" : "구글플레이 정기 결제 열기",
          extra: { target: c },
        }))
    : !route ? []
    // 앱에서만 해지되는 서비스는 폰에서 안내 글보다 앱 열기가 먼저
    : chan === "direct" && s.app && mobile
      ? [{ href: appUrl(s.app, ua), blank: false, label: `${s.app.label}에서 해지하러 가기`, extra: { app_open: true } }]
    : url ? [{ ...web(url), label: inApp ? "외부 브라우저에서 해지 화면 열기" : route.where === "web" ? (mobile ? "브라우저에서 해지 화면 열기" : "웹에서 해지 화면 열기") : "해지 화면 열기" }]
    : chan === "carrier"
      ? carriers.map((k) => (mobile
          ? { href: appUrl(k.app, ua), blank: false, label: k.label, extra: { carrier: k.label, app_open: true } }
          : { ...web(k.url), label: k.label, extra: { carrier: k.label } }))
    : [];
  const caption = chan === "unknown" ? "앱 스토어 구독 목록에 있는지 먼저 확인해 보세요"
    : chan === "carrier" && !url ? (mobile ? "가입한 통신사 앱을 열어요" : "가입한 통신사의 부가서비스 화면을 열어요")
    : null;

  // 같이 쓰는 사람에게 보낼 말. 폰은 공유 창(카카오톡 등), PC는 복사
  const msg = !s ? "" : who === "other"
    ? `${s.name} 이번 결제까지만 쓸게! 다음 결제부터는 나 빼고 정산해 줘 🙏`
    : `${s.name} 이번 결제일까지만 유지하고 해지할게. 그 뒤로는 따로 가입해 줘!`;
  const send = async () => {
    if (!s) return;
    track("share_message_sent", { service_id: s.service_id, payer: who, native: !!navigator.share });
    if (navigator.share) {
      try { await navigator.share({ text: msg }); } catch { /* 공유 창을 닫음 */ }
      return;
    }
    await navigator.clipboard?.writeText(msg);
    setCopied(true);
  };
  const doneLabel = who === "other" ? "알렸어요" : who === "party" ? "파티 나갔어요" : "해지했어요";
  const showDone = (who === "me" && route) || who === "other" || (who === "party" && party !== null);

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
        className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88svh] w-full max-w-[430px] flex-col rounded-t-sheet bg-background pt-2.5 outline-none"
      >
        <Drawer.Handle className="mb-3.5 flex-none !h-[5px] !w-10 !bg-line" />
        {s && (
          <>
          {/* 내용만 스크롤하고 버튼 줄은 시트 아래에 붙여 둠 */}
          <div className={`min-h-0 overflow-y-auto px-5 ${acts.length || who !== "me" ? "pb-4" : "pb-7"}`}>
            <div className="flex items-center gap-2.5">
              <Mark s={s} size={40} />
              <div className="flex-1">
                <Drawer.Title className="text-sheet-title font-black">{s.name}{who === "other" ? "에서 빠지기" : who === "party" ? " 파티 나가기" : " 해지하기"}</Drawer.Title>
                <p className="text-sm text-soft tabular-nums">
                  {split ? <>내 몫 <b className="text-ink">월 {won(price)}</b> · {who === "party" ? "수수료 별도" : `${people}명이 나눠요`}</> : <>월 {won(price)} · 1년이면 {won(price * 12)}</>}
                </p>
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

            {s.share_max && (
              <>
                <p className="mb-2 mt-5 font-extrabold">몇 명이 내요?</p>
                <div role="group" aria-label="나눠 내는 인원" className="flex flex-wrap gap-1.5">
                  {Array.from({ length: s.share_max }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={people === n}
                      onClick={() => onPeople(n)}
                      className="min-h-10 rounded-full border border-line px-3.5 text-sm font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-background"
                    >
                      {n === 1 ? "나 혼자" : `${n}명`}
                    </button>
                  ))}
                </div>
                {split && (
                  <div className="mt-3 flex items-center justify-between rounded-2xl bg-chip px-4 py-3">
                    <span className="text-[13px] text-soft tabular-nums">{won(full)} ÷ {people}명</span>
                    <span className="text-right">
                      <b className="block text-xl font-black tabular-nums">{won(price)}</b>
                      <span className="text-xs text-soft">영수증에 이 금액만 들어가요</span>
                    </span>
                  </div>
                )}
                {split && (
                  <>
                    <p className="mb-2 mt-5 font-extrabold">결제는 누가 해요?</p>
                    <div role="group" aria-label="결제하는 사람" className="flex flex-wrap gap-2">
                      {(["me", "other", "party"] as const).map((p) => (
                        <button
                          key={p}
                          type="button"
                          aria-pressed={payer === p}
                          onClick={() => { setPayer(p); setCopied(false); track("share_payer_selected", { service_id: s.service_id, payer: p }); }}
                          className="min-h-11 rounded-xl border-[1.5px] border-line px-3.5 text-[15px] font-semibold aria-pressed:border-acc aria-pressed:bg-acc/10"
                        >
                          {p === "me" ? "내가 결제해요" : p === "other" ? "다른 사람이 결제해요" : "피클플러스 같은 공유 서비스"}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}

            {who === "other" && (
              <>
                <p className="mt-4 rounded-2xl bg-acc/10 p-4 text-[15px]">
                  계정 주인이 아니라서 {s.name}에는 해지 화면이 없어요. <b>결제하는 사람에게 빠진다고 말하고 송금을 멈추면 끝</b>이에요.
                </p>
                <p className="mb-2 mt-5 font-extrabold">이렇게 보내 드려요</p>
                <p className="w-[88%] rounded-[4px_16px_16px_16px] bg-[#fee500] px-3.5 py-2.5 text-[14px] text-[#2a2200]">{msg}</p>
                <ol className="mt-4">
                  {["결제하는 사람에게 메시지 보내기", "자동이체·정기 송금 끄기"].map((t, i) => (
                    <li key={i} className="flex items-center gap-3 border-b border-line py-2.5 font-semibold">
                      <span className={`grid size-7 flex-none place-items-center rounded-full text-[13px] text-background ${i === 1 ? "bg-warn" : "bg-ink"}`}>{i + 1}</span>
                      {t}
                    </li>
                  ))}
                </ol>
              </>
            )}

            {who === "party" && (
              <>
                <p className="mb-2 mt-5 font-extrabold">어떤 서비스예요?</p>
                <div className="flex flex-wrap gap-2">
                  {[...parties.map((x) => x.label), "기타"].map((l, i) => (
                    <button
                      key={l}
                      type="button"
                      aria-pressed={party === i}
                      onClick={() => setParty(i)}
                      className="min-h-11 rounded-xl border-[1.5px] border-line px-3.5 text-[15px] font-semibold aria-pressed:border-acc aria-pressed:bg-acc/10"
                    >
                      {l}
                    </button>
                  ))}
                </div>
                {party !== null && (
                  <>
                    <p className="mt-4 rounded-2xl bg-acc/10 p-4 text-[15px]">
                      {s.name} 말고 <b>{pty?.label ?? "이용 중인 공유 서비스"}에서 파티를 나가야</b> 다음 달 돈이 안 나가요.
                    </p>
                    <ol className="mt-4">
                      {[`${pty?.label ?? "공유 서비스"} 앱 열기`, `내 파티에서 ${s.name} 찾기`, "파티 나가기"].map((t, i) => (
                        <li key={i} className="flex items-center gap-3 border-b border-line py-2.5 font-semibold">
                          <span className={`grid size-7 flex-none place-items-center rounded-full text-[13px] text-background ${i === 2 ? "bg-warn" : "bg-ink"}`}>{i + 1}</span>
                          {t}
                        </li>
                      ))}
                    </ol>
                    <p className="mt-2.5 text-[13px] text-soft">메뉴 이름은 앱마다 조금 달라요</p>
                  </>
                )}
              </>
            )}

            {who !== "me" ? null : !channels.length ? (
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

                {route && split && (
                  <p className="mt-4 rounded-2xl bg-[#fff4e5] p-4 text-[15px] text-[#7a4300]">
                    <b>해지하면 같이 쓰는 {people - 1}명도 못 봐요.</b> 끊기 전에 먼저 알려 주세요. 다음 결제일까지는 다 같이 볼 수 있어요.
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
                  </>
                )}
              </>
            )}
          </div>
          {split && !who && (
            <div className="flex-none border-t border-line px-5 pb-7 pt-3">
              <p className="flex min-h-13 items-center justify-center rounded-btn bg-chip font-extrabold text-soft">결제하는 사람을 골라 주세요</p>
            </div>
          )}
          {(acts.length > 0 || who === "other") && (
            <div className="flex-none border-t border-line px-5 pb-7 pt-3">
              {caption && <p className="mb-2 text-[13px] font-bold text-soft">{caption}</p>}
              {(who === "other" || (who === "me" && split && route)) && (
                <button
                  type="button"
                  onClick={send}
                  className={`flex min-h-13 w-full items-center justify-center rounded-btn px-2 font-extrabold ${who === "other" ? "bg-acc text-white" : "mb-2 bg-chip text-ink"}`}
                >
                  {copied ? "복사했어요. 붙여 넣어 보내세요" : who === "other" ? "카카오톡 등으로 빠진다고 알리기" : "같이 쓰는 사람에게 보낼 말 보내기"}
                </button>
              )}
              <div className={acts.length === 1 ? "" : acts.length === 2 ? "grid grid-cols-2 gap-2" : "grid grid-cols-3 gap-2"}>
                {acts.map((a) => (
                  <a
                    key={a.href}
                    href={a.href}
                    target={a.blank ? "_blank" : undefined}
                    rel="noopener"
                    onClick={() => track("cancel_link_clicked", { service_id: s.service_id, channel: chan, where: route?.where, mobile, in_app: inApp, saved_monthly_krw: price, ...a.extra })}
                    className="flex min-h-13 items-center justify-center gap-1.5 rounded-btn bg-acc px-2 text-center font-extrabold text-white"
                  >
                    {a.label}
                    <ExternalLink size={18} strokeWidth={2.5} aria-hidden className="flex-none" />
                  </a>
                ))}
              </div>
              {showDone && (
                <label className="mt-3 flex min-h-11 items-center gap-2.5 font-bold">
                  <input
                    type="checkbox"
                    checked={cancelled}
                    onChange={(e) => {
                      onDone(e.target.checked);
                      if (e.target.checked) track("cancel_done_checked", { service_id: s.service_id, channel: chan, payer: who, people, saved_monthly_krw: price });
                    }}
                    className="size-5.5 accent-acc"
                  />
                  {doneLabel}
                </label>
              )}
            </div>
          )}
          </>
        )}
      </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
