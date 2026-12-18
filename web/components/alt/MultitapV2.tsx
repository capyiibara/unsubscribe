import { Mark, type PlaceProps } from "@/components/Rug";
import { won } from "@/lib/data";
import s_ from "./MultitapV2.module.css";

const PER_BOX = 3;
// 아래 상자일수록 조금씩 더 비스듬히 놓임
const TILT = [0, -1.5, 2, -2.5, 3, -3.5];
const cable = (t: number) => (t === 0 ? "M18 0 C18 42 3 38 3 68 S10 100 28 100" : `M0 2 C${36 + t * 4} 2 ${36 + t * 4} 98 0 98`);

// 알루미늄 전원 상자: 콘센트마다 앱이 꽂히고 표시등이 켜짐. 3칸이 차면 케이블로 상자가 하나 더. 첫 상자 뒤에서 영수증이 위로 솟아 총액을 보여 줌
export default function MultitapV2({ items, cut, price, onOpen }: PlaceProps) {
  const live = items.filter((s) => !cut.includes(s.service_id));
  const leak = live.reduce((a, s) => a + price(s), 0);
  const saved = items.filter((s) => cut.includes(s.service_id)).reduce((a, s) => a + price(s), 0);
  const boxes = Array.from({ length: Math.max(1, Math.ceil(items.length / PER_BOX)) }, (_, t) => items.slice(t * PER_BOX, t * PER_BOX + PER_BOX));

  return (
    <section aria-labelledby="tap-h" className="mt-5">
      {items.length > 0 && <p className="text-right text-[13px] text-soft">눌러서 해지 방법 보기</p>}

      <div className={s_.board}>
        <div className={s_.receiptWrap} aria-live="polite" aria-atomic>
          <div className={s_.receipt}>
            <p className={s_.rHead}>
              <span>새는 돈 영수증</span>
              <span id="tap-h">
                내 구독 <span className="tabular-nums text-acc">{items.length}</span>
              </span>
            </p>
            <p className={s_.total}>
              <span>한 달에 나가는 구독료</span>
              <b>{won(leak)}</b>
            </p>
            <p className={s_.line}>
              <span>1년이면</span>
              <b>{won(leak * 12)}</b>
            </p>
            {saved > 0 && (
              <p className={`${s_.line} ${s_.saved}`}>
                <span>뽑아서 아낀 돈</span>
                <b>-{won(saved)}</b>
              </p>
            )}
            {saved > 0 && <p className={s_.savedYear}>1년이면 {won(saved * 12)} 아껴요</p>}
            {items.length > 0 && <p className={s_.fine}>공식 원화 가격 기준 · 달러로 결제했다면 환율·수수료로 조금 달라져요</p>}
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
                  return (
                    <li key={s.service_id}>
                      <button
                        type="button"
                        onClick={() => onOpen(s.service_id)}
                        aria-label={`${s.name} 월 ${won(price(s))}${off ? ", 해지함" : ""}. 해지 방법 보기`}
                        className={`${s_.cell} ${off ? s_.pulled : ""}`}
                      >
                        <span className={s_.outlet}>
                          <span aria-hidden className={s_.led} />
                          <span className={s_.plug}>
                            <Mark s={s} size={42} vt />
                          </span>
                        </span>
                        <span className={s_.name}>{s.name.replace(/\+/g, "⁠+")}</span>
                        <span className={s_.price}>{off ? "해지함" : won(price(s))}</span>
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
    </section>
  );
}
