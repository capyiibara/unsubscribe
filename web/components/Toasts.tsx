import { won, type Service } from "@/lib/data";
import { Mark } from "./Rug";

const WRAP =
  "fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[430px] px-4 pb-[max(16px,env(safe-area-inset-bottom))] animate-in fade-in slide-in-from-bottom-4 duration-200";
const CARD = "flex items-center gap-3 rounded-2xl bg-[#15171c] p-3 pl-4 text-white shadow-[0_8px_24px_rgb(0_0_0/0.25)] ring-1 ring-white/10";

// 구독을 꽂은 직후 화면 아래에 뜨는 안내 줄
export function PlugToast({ service, price, onOpen, onHold }: { service: Service; price: number; onOpen: () => void; onHold?: (on: boolean) => void }) {
  const on = () => onHold?.(true);
  const off = () => onHold?.(false);
  return (
    <div
      role="status"
      className={WRAP}
      onPointerEnter={on}
      onPointerDown={on}
      onPointerLeave={off}
      onPointerCancel={off}
      onFocus={on}
      onBlur={off}
    >
      <div className={CARD}>
        <Mark s={service} size={32} />
        <p className="min-w-0 flex-1 text-caption leading-snug">
          <b className="block truncate text-label">{service.name} 꽂았어요</b>
          <span className="font-num text-white/70">월 {won(price)}</span>
        </p>
        <button
          type="button"
          onClick={onOpen}
          className="flex-none rounded-chip bg-[var(--blue-100)] px-4 py-2.5 text-label font-bold text-[var(--blue-800)] active:bg-[var(--blue-300)]"
        >
          해지하러 가기 →
        </button>
      </div>
    </div>
  );
}

// 멀티탭에서 뺀 직후 되돌릴 기회를 주는 안내 줄
export function UndoToast({ service, onUndo }: { service: Service; onUndo: () => void }) {
  return (
    <div role="status" className={WRAP}>
      <div className={CARD}>
        <Mark s={service} size={32} />
        <p className="min-w-0 flex-1 truncate text-label font-bold">{service.name} 뺐어요</p>
        <button
          type="button"
          onClick={onUndo}
          className="flex-none rounded-chip px-4 py-2.5 text-label font-bold text-[var(--blue-300)] underline underline-offset-4"
        >
          되돌리기
        </button>
      </div>
    </div>
  );
}
