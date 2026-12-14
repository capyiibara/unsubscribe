"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Service } from "@/lib/data";

type Props = {
  items: Service[];
  selected: string[];
  onIndex: (i: number) => void;
  onToggle: () => void;
};

const TICKS = Array.from({ length: 72 }, (_, i) => {
  const a = (i * 5 * Math.PI) / 180;
  const r1 = i % 9 ? 96 : 93;
  // 서버(Node)와 브라우저의 sin/cos 끝자리가 달라 하이드레이션 불일치가 나서 반올림
  const r = (v: number) => +v.toFixed(3);
  return { x1: r(100 + r1 * Math.sin(a)), y1: r(100 - r1 * Math.cos(a)), x2: r(100 + 99 * Math.sin(a)), y2: r(100 - 99 * Math.cos(a)) };
});

export default function Dial({ items, selected, onIndex, onToggle }: Props) {
  const n = items.length;
  const step = 360 / n;
  const [rot, setRot] = useState(0);
  const rotRef = useRef(0);
  const anim = useRef(0);
  const touched = useRef(false);
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ a: number; moved: number; target: Element } | null>(null);

  const cur = ((Math.round(-rot / step) % n) + n) % n;
  const s = items[cur];

  const last = useRef(cur);
  useEffect(() => {
    if (cur !== last.current && touched.current) {
      try { navigator.vibrate?.(6); } catch {}
    }
    last.current = cur;
    onIndex(cur);
  }, [cur, onIndex]);

  const set = (r: number) => { rotRef.current = r; setRot(r); };

  const spinTo = (target: number) => {
    cancelAnimationFrame(anim.current);
    const from = rotRef.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(target - from) < 0.5) return set(target);
    const t0 = performance.now();
    const f = (t: number) => {
      const p = Math.min(1, (t - t0) / 320);
      set(from + (target - from) * (1 - (1 - p) ** 3));
      if (p < 1) anim.current = requestAnimationFrame(f);
    };
    anim.current = requestAnimationFrame(f);
  };
  const snap = () => spinTo(Math.round(rotRef.current / step) * step);
  const goTo = (i: number) => {
    const delta = ((((-i * step - rotRef.current) % 360) + 540) % 360) - 180;
    spinTo(rotRef.current + delta);
  };

  const angle = (e: PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI;
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    touched.current = true;
    cancelAnimationFrame(anim.current);
    drag.current = { a: angle(e), moved: 0, target: e.target as Element };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d0 = drag.current;
    if (!d0) return;
    const a = angle(e);
    const d = ((((a - d0.a) % 360) + 540) % 360) - 180;
    d0.a = a;
    d0.moved += Math.abs(d);
    set(rotRef.current + d);
  };
  const up = () => {
    const d0 = drag.current;
    if (!d0) return;
    drag.current = null;
    if (d0.moved < 4) {
      const item = d0.target.closest<HTMLElement>("[data-i]");
      if (item) return goTo(Number(item.dataset.i));
      if (d0.target.closest("[data-center]")) { snap(); return onToggle(); }
    }
    snap();
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); goTo((cur + 1) % n); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); goTo((cur - 1 + n) % n); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(); }
  };

  return (
    <div className="relative -mx-5 mt-4 min-h-[min(86vw,360px)] flex-1 overflow-hidden">
      <div aria-hidden className="absolute left-1/2 top-0 z-10 -translate-x-1/2 border-x-[9px] border-t-[14px] border-x-transparent border-t-ink" />
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label="구독 서비스 고르기. 좌우 화살표로 돌리고 Enter로 넣거나 빼요"
        aria-valuemin={1}
        aria-valuemax={n}
        aria-valuenow={cur + 1}
        aria-valuetext={s.name}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
        // 위아래 inset으로 남은 높이에 맞추고, 정사각형은 aspect-square가 지킴
        className="absolute left-1/2 top-[18px] bottom-2 aspect-square max-h-[min(108vw,460px)] -translate-x-1/2 touch-none select-none rounded-full outline-acc focus-visible:outline-3 focus-visible:outline-offset-3"
      >
        <svg viewBox="0 0 200 200" aria-hidden className="absolute inset-0 size-full stroke-soft">
          {TICKS.map((t, i) => <line key={i} {...t} strokeWidth={2} />)}
        </svg>
        <div
          className="absolute inset-[7%] rounded-full transition-[background-color,box-shadow] duration-300"
          style={{ backgroundColor: `color-mix(in srgb, ${s.bg} 24%, var(--background))`, boxShadow: `0 18px 50px -18px ${s.bg}66` }}
        />
        {items.map((it, i) => {
          const a = ((i * step + rot) * Math.PI) / 180;
          return (
            <button
              key={it.service_id}
              type="button"
              tabIndex={-1}
              data-i={i}
              aria-label={it.name}
              style={{ left: `${(50 + 37 * Math.sin(a)).toFixed(3)}%`, top: `${(50 - 37 * Math.cos(a)).toFixed(3)}%`, background: it.bg, color: it.fg }}
              className={`absolute grid aspect-square w-[15%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-background text-[clamp(13px,3.6vw,17px)] font-black shadow-md transition-[scale] ${i === cur ? "scale-[1.18]" : ""}`}
            >
              {it.mark}
              {selected.includes(it.service_id) && (
                <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full border-2 border-background bg-acc text-white"><Check size={12} strokeWidth={3.5} aria-hidden /></span>
              )}
            </button>
          );
        })}
        <button
          type="button"
          data-center
          tabIndex={-1}
          aria-label={`${s.name} 넣기 또는 빼기`}
          style={{ background: s.bg, color: s.fg }}
          className="absolute left-1/2 top-1/2 grid aspect-square w-[34%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-background text-[clamp(28px,9vw,44px)] font-black shadow-xl transition-colors duration-300"
        >
          {s.mark}
        </button>
      </div>
    </div>
  );
}
