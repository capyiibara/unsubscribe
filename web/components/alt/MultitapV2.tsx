import { useEffect, useState } from "react";
import { Mark, type PlaceProps } from "@/components/Rug";
import { won } from "@/lib/data";
import { track } from "@/lib/track";
import { level, title } from "@/lib/persona";
import { Share2 } from "lucide-react";
import ShareReceipt from "@/components/ShareReceipt";
import s_ from "./MultitapV2.module.css";

const PER_BOX = 3;
// 손그림 영수증 종이(위는 뜯긴 지그재그). 늘려 써도 선 굵기는 그대로
const PAPER = "M0.0 0.4 L2.0 3.2 L4.0 0.5 L6.0 3.4 L8.0 0.5 L10.0 3.3 L12.0 0.2 L14.0 3.0 L16.0 0.6 L18.0 3.1 L20.0 0.6 L22.0 2.7 L24.0 0.4 L26.0 2.8 L28.0 0.4 L30.0 3.1 L32.0 0.2 L34.0 2.8 L36.0 0.3 L38.0 3.3 L40.0 0.5 L42.0 2.7 L44.0 0.5 L46.0 2.7 L48.0 0.4 L50.0 2.7 L52.0 0.2 L54.0 3.3 L56.0 0.3 L58.0 2.8 L60.0 0.6 L62.0 3.3 L64.0 0.3 L66.0 3.4 L68.0 0.4 L70.0 3.1 L72.0 0.3 L74.0 3.4 L76.0 0.5 L78.0 3.4 L80.0 0.6 L82.0 2.8 L84.0 0.3 L86.0 2.7 L88.0 0.3 L90.0 2.7 L92.0 0.3 L94.0 3.1 L96.0 0.2 L98.0 3.1 L99.6 0.5 L99.3 8.0 L99.3 16.0 L99.6 24.0 L99.4 32.0 L99.3 40.0 L99.4 48.0 L99.5 56.0 L99.1 64.0 L99.7 72.0 L99.1 80.0 L99.6 88.0 L99.6 96.0 L0.6 100.0 L0.3 92.0 L0.8 84.0 L0.5 76.0 L0.7 68.0 L0.3 60.0 L0.3 52.0 L0.4 44.0 L0.9 36.0 L0.4 28.0 L0.8 20.0 L0.9 12.0 L0.9 4.0Z";
const TIP_SEEN = "switch_tip_seen";
// 아래 상자일수록 조금씩 더 비스듬히 놓임
const TILT = [0, -1.5, 2, -2.5, 3, -3.5];
const cable = (t: number) => (t === 0 ? "M18 0 C18 42 3 38 3 68 S10 100 28 100" : `M0 2 C${36 + t * 4} 2 ${36 + t * 4} 98 0 98`);

// 알루미늄 전원 상자: 콘센트마다 앱이 꽂히고 표시등이 켜짐. 3칸이 차면 케이블로 상자가 하나 더. 첫 상자 뒤에서 영수증이 위로 솟아 총액을 보여 줌
export default function MultitapV2({ items, cut, price, onOpen, active, quiet }: PlaceProps) {
  // 스위치가 반쯤 눌리는 걸 먼저 보여 주고 시트를 엶(바로 열면 시트에 가려 안 보임)
  const [press, setPress] = useState<string | null>(null);
  // 처음 꽂았을 때 스위치 위 말풍선. 스위치를 한 번 누르면 다시 안 띄움
  const [tip, setTip] = useState(false);
  const [sharing, setSharing] = useState(false);
  const any = items.length > 0;
  useEffect(() => {
    if (!any || localStorage.getItem(TIP_SEEN)) return;
    // 시간으로 끄지 않음: 스위치를 처음 누를 때까지(=배울 때까지) 계속 띄움
    const show = setTimeout(() => setTip(true), 600);
    return () => {
      clearTimeout(show);
      setTip(false);
    };
  }, [any]);
  const live = items.filter((s) => !cut.includes(s.service_id));
  const leak = live.reduce((a, s) => a + price(s), 0);
  const lv = level(leak);
  const who = title(live.map((s) => s.service_id), items.length - live.length, leak);
  const boxes = Array.from({ length: Math.max(1, Math.ceil(items.length / PER_BOX)) }, (_, t) => items.slice(t * PER_BOX, t * PER_BOX + PER_BOX));

  return (
    <section aria-labelledby="tap-h" className="mt-5">

      <div className={s_.board}>
        <div className={s_.receiptWrap} aria-live="polite" aria-atomic>
          <div className={s_.receipt}>
            <svg aria-hidden className={s_.paper} viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <filter id="rc-pencil">
                  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
                  <feDisplacementMap in="SourceGraphic" in2="n" scale="0.45" />
                </filter>
                {/* 멀티탭 연필 덧선: 낮은 주파수로 선이 손으로 그은 듯 일렁임 */}
                <filter id="rc-sketch">
                  <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="n" />
                  <feDisplacementMap in="SourceGraphic" in2="n" scale="3" />
                </filter>
                <filter id="rc-crayon">
                  <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" result="n" />
                  <feDisplacementMap in="SourceGraphic" in2="n" scale="2.5" />
                </filter>
              </defs>
              <path d={PAPER} className={s_.paperFill} />
              <path d={PAPER} className={s_.paperLine} />
              <path d={PAPER} className={`${s_.paperLine} ${s_.paperLine2}`} />
            </svg>
            <p className={s_.rTitle}>
              <span>새는 돈 영수증</span>
              <span id="tap-h">
                내 구독 <span className={s_.count}>{items.length}</span>
              </span>
            </p>
            {who && <Who title={who} step={live.length > 0 ? lv.step : null} />}
            {/* 해지한 구독을 맨 위에 파랑 "-금액"으로, 전부 보여 줌(공유 카드와 같은 기준) */}
            {[...items.filter((s) => cut.includes(s.service_id)), ...live].map((s) => {
              const off = cut.includes(s.service_id);
              return (
                <p key={s.service_id} className={s_.row} data-cut={off || undefined}>
                  <span>{s.name}</span>
                  <span>{off && "-"}{!off && price(s) === 0 ? "혜택, 0원" : won(price(s))}</span>
                </p>
              );
            })}
            {items.length > 0 && <hr className={s_.dash} />}
            <p className={s_.sum}>
              <span>한 달 합계</span>
              <b>{won(leak)}</b>
            </p>
            <p className={s_.row}>
              <span>1년이면</span>
              <span>{won(leak * 12)}</span>
            </p>
            {items.length > 0 && <p className={s_.fine}>공식 원화 가격 기준 · 달러 결제는 환율로 조금 달라요</p>}
            {items.length === 0 && <p className={s_.hint}>쓰는 구독을 누르면 멀티탭에 하나씩 꽂혀요</p>}
            {items.length > 0 && live.length === 0 && <p className={s_.hint}>다 뽑았어요. 이제 새는 돈이 없어요</p>}
          </div>
        </div>

        {boxes.map((row, t) => (
          <div key={t} className={s_.unit} style={{ rotate: `${TILT[t % TILT.length]}deg` }}>
            <svg aria-hidden className={t === 0 ? s_.wallCable : `${s_.link} ${t % 2 ? s_.linkR : s_.linkL}`} viewBox="0 0 28 100" preserveAspectRatio="none">
              <path d={cable(t)} className={s_.cableOut} />
              <path d={cable(t)} className={s_.cableIn} />
            </svg>
            {t === 0 && (
              <span aria-hidden className={s_.plate}>
                <span className={s_.wallPlug} />
              </span>
            )}

            <span aria-hidden className={s_.side} />
            <div className={s_.box}>
              <span aria-hidden className={s_.screws} />
              <p aria-hidden className={s_.model}>
                TAP-{t + 1}
                <small>3 OUTLETS · {live.filter((s) => row.includes(s)).length} ON</small>
              </p>
              <ul className={s_.grid}>
                {row.map((s) => {
                  const off = cut.includes(s.service_id);
                  // 켜짐(구독 중) → 반쯤(해지하러 가는 중) → 꺼짐(해지 끝냈어요). 그냥 닫으면 다시 켜짐으로 튕김
                  const sw = off ? "off" : active === s.service_id || press === s.service_id ? "mid" : "on";
                  return (
                    <li key={s.service_id}>
                      <button
                        type="button"
                        onClick={() => {
                          if (off) return onOpen(s.service_id);
                          navigator.vibrate?.(12); // 지원하는 폰(안드로이드)만 "딸깍"
                          localStorage.setItem(TIP_SEEN, "1");
                          setTip(false);
                          setPress(s.service_id);
                          setTimeout(() => {
                            onOpen(s.service_id);
                            setPress(null);
                          }, 280);
                        }}
                        aria-label={`${s.name} 월 ${won(price(s))}${off ? ", 해지함" : ""}. 요금 확인·해지하러 가기`}
                        className={`${s_.cell} ${off ? s_.pulled : ""}`}
                      >
                        <span className={s_.pair}>
                        <span className={s_.outlet}>
                          <span aria-hidden className={s_.led} />
                          <span className={s_.plug}>
                            <Mark s={s} size={42} vt />
                          </span>
                        </span>
                        {/* 안내 줄이 떠 있는 동안은 숨김: 한 번에 해지 안내는 하나 */}
                        {tip && !quiet && t === 0 && row[0] === s && (
                          <span aria-hidden className={s_.tip}>
                            누르면 해지하러 가요
                          </span>
                        )}
                        <span aria-hidden className={s_.rocker} data-sw={sw}>
                          <span className={s_.paddle}>
                            <span>I</span>
                            <span>O</span>
                          </span>
                        </span>
                        </span>
                        <span className={s_.name}>{s.name.replace(/\+/g, "⁠+")}</span>
                        <span className={s_.price}>{off ? "해지함" : price(s) === 0 ? "혜택, 0원" : won(price(s))}</span>
                      </button>
                    </li>
                  );
                })}
                {Array.from({ length: PER_BOX - row.length }, (_, i) => (
                  <li key={`spare-${i}`} aria-hidden className={s_.cell}>
                    <span className={s_.outlet}>
                      <span className={s_.led} data-off />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {items.length > 0 && (
        <button
          type="button"
          onClick={() => {
            setSharing(true);
            track("share_card_opened", { step: lv.step });
          }}
          className="mx-auto mt-5 flex min-h-11 items-center gap-2 rounded-chip border border-line px-4 text-label font-bold text-ink active:bg-chip"
        >
          <Share2 size={16} strokeWidth={2.5} aria-hidden />
          내 구독 영수증 공유하기
        </button>
      )}
      <ShareReceipt open={sharing} onClose={() => setSharing(false)} items={items} cut={cut} price={price} />
    </section>
  );
}

// 영수증 칭호 줄: 칭호(형광펜) + 문어발 N단계. 켜 둔 구독이 없으면(구독 다이어트 성공) 단계 없음
export function Who({ title, step }: { title: string; step: number | null }) {
  return (
    <p className={s_.who}>
      <b>{title}</b>
      {step !== null && <span>문어발 {step}단계</span>}
    </p>
  );
}
