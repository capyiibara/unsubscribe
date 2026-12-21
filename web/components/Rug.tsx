import { Badge } from "@/components/ui/badge";
import { won, type Service } from "@/lib/data";

// 서비스 아이콘 원판. vt를 주면 양탄자↔선반 사이를 옮겨 가는 장면의 짝이 됨
export function Mark({ s, size = 52, vt }: { s: Service; size?: number; vt?: boolean }) {
  return (
    <span
      aria-hidden
      className="grid flex-none place-items-center overflow-hidden rounded-full font-black shadow-[0_0_0_1px_rgb(255_255_255/0.22),0_2px_6px_rgb(0_0_0/0.18)]"
      style={{ background: s.logo_bg ?? s.bg, color: s.fg, width: size, height: size, fontSize: size * (s.mark.length > 1 ? 0.3 : 0.38), viewTransitionName: vt ? `svc-${s.service_id}` : undefined }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- 128px로 미리 줄인 아이콘·SVG라 최적화 불필요 */}
      {s.logo ? <img src={s.logo} alt="" width={size} height={size} loading="lazy" className={!s.logo_bg ? "size-full object-cover" : s.logo_white ? "object-contain brightness-0 invert" : "object-contain"} style={s.logo_bg ? { width: `${s.logo_size ?? 55}%`, height: `${s.logo_size ?? 55}%` } : undefined} /> : s.mark}
    </span>
  );
}

// active: 지금 해지 시트가 열린 구독(스위치를 "반쯤 누른" 상태로 보여 줌)
export type PlaceProps = { items: Service[]; cut: string[]; price: (s: Service) => number; onOpen: (id: string) => void; active?: string | null; quiet?: boolean };

export default function Rug({ items, cut, price, onOpen }: PlaceProps) {
  return (
    <section aria-labelledby="rug-h" className="mt-5">
      <div className="flex items-baseline justify-between">
        <h2 id="rug-h" className="font-extrabold">
          내 구독 <span className="tabular-nums text-acc">{items.length}</span>
        </h2>
        {items.length > 0 && <p className="text-[13px] text-soft">눌러서 요금 확인 · 해지하러 가기</p>}
      </div>

      <div className="rug mt-2.5">
        <div className="rug-field">
          {items.length === 0 ? (
            <p className="px-6 py-9 text-center text-[15px] font-semibold text-rug-ink">
              아래에서 쓰는 구독을 누르면
              <br />
              여기 양탄자 위에 올라가요
            </p>
          ) : (
            <ul className="grid grid-cols-4 items-start gap-x-0.5 gap-y-3 px-1.5 py-4">
              {items.map((s) => {
                const off = cut.includes(s.service_id);
                return (
                  <li key={s.service_id}>
                    <button
                      type="button"
                      onClick={() => onOpen(s.service_id)}
                      aria-label={`${s.name} 월 ${won(price(s))}${off ? ", 해지함" : ""}. 요금 확인·해지하러 가기`}
                      className="group flex w-full flex-col items-center gap-1 rounded-xl py-1 outline-none focus-visible:ring-3 focus-visible:ring-brand"
                    >
                      <span className={`relative transition-transform group-active:scale-95 ${off ? "opacity-40 grayscale" : ""}`}>
                        <Mark s={s} vt />
                      </span>
                      <span className={`line-clamp-2 w-full break-keep text-center text-[11.5px] leading-tight font-bold text-rug-ink ${off ? "line-through opacity-60" : ""}`}>{s.name}</span>
                      {off ? (
                        <Badge variant="secondary" className="h-4.5 px-1.5 text-[11px]">해지함</Badge>
                      ) : (
                        <span className="text-[11px] font-semibold tabular-nums text-rug-soft">{won(price(s))}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
