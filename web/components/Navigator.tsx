"use client";

import { Plus } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { services as S, won, type Service } from "@/lib/data";
import { track } from "@/lib/track";
import Dial from "./Dial";
import CancelSheet from "./CancelSheet";
import Picker from "./Picker";

// 원판은 15칸 넘으면 겹쳐서 처음 8개만 돌리고, 나머지는 + 추가 화면에서 고름
const D = S.slice(0, 8);

function useCountUp(to: number) {
  const [v, setV] = useState(to);
  const from = useRef(to);
  useEffect(() => {
    const start = from.current;
    const dur = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450;
    const t0 = performance.now();
    let raf = 0;
    const f = (t: number) => {
      const p = dur ? Math.min(1, (t - t0) / dur) : 1;
      const x = Math.round(start + (to - start) * (1 - (1 - p) ** 3));
      from.current = x;
      setV(x);
      if (p < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return v;
}

export default function Navigator() {
  const [cur, setCur] = useState(0);
  const [sel, setSel] = useState<string[]>([]);
  const [cut, setCut] = useState<string[]>([]);
  const [plan, setPlan] = useState<Record<string, number>>({});
  const [sheet, setSheet] = useState<string | null>(null);
  const [picker, setPicker] = useState(false);

  // ?s=서비스id 로 들어오면 그 해지 시트를 바로 열고, utm_source는 유입 경로로 기록
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    track("landing_viewed", { utm_source: q.get("utm_source"), service_id: q.get("s") });
    const id = q.get("s");
    // URL은 마운트 뒤에만 읽을 수 있어 effect에서 엶(서버 렌더와 어긋나지 않게)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (id && S.some((x) => x.service_id === id)) setSheet(id);
  }, []);

  const price = (s: Service) => s.plans[plan[s.service_id] ?? 0].monthly_krw;
  const sumOf = (ids: string[], skip: string[]) => S.filter((s) => ids.includes(s.service_id) && !skip.includes(s.service_id)).reduce((a, s) => a + price(s), 0);
  const total = sumOf(sel, cut);
  const saved = S.filter((s) => cut.includes(s.service_id)).reduce((a, s) => a + price(s), 0);
  const shown = useCountUp(total);

  const s = D[cur];
  const on = sel.includes(s.service_id);

  const toggle = (id = s.service_id) => {
    const on = sel.includes(id);
    const next = on ? sel.filter((x) => x !== id) : [...sel, id];
    const nextCut = on ? cut.filter((x) => x !== id) : cut;
    setSel(next);
    setCut(nextCut);
    track("subscription_toggled", { service_id: id, total_monthly_krw: sumOf(next, nextCut) });
  };

  const openSheet = (id: string) => {
    setSheet(id);
    track("cancel_guide_opened", { service_id: id });
  };
  const closeSheet = useCallback(() => setSheet(null), []);
  const sheetService = S.find((x) => x.service_id === sheet) ?? null;

  return (
    <main className="mx-auto flex min-h-svh max-w-[430px] flex-col overflow-hidden px-5 pt-4">
      <header className="flex items-center justify-between">
        <b className="text-xl font-extrabold">구독 정리</b>
        <button type="button" onClick={() => setPicker(true)} className="flex min-h-10 items-center gap-1 rounded-full bg-chip px-3.5 text-sm font-bold">
          <Plus size={16} strokeWidth={3} aria-hidden />구독 추가 · {sel.length}개
        </button>
      </header>

      <section className="mt-5" aria-live="polite">
        <p className="text-sm text-soft">한 달에 나가는 구독료</p>
        <p className="text-hero font-black tracking-tight tabular-nums">{won(shown)}</p>
        <p className="mt-1 text-soft">1년이면 <b className="text-ink">{won(total * 12)}</b></p>
        <p className="min-h-[21px] text-sm font-bold text-warn">{saved ? `해지로 한 달 ${won(saved)}, 1년 ${won(saved * 12)} 아꼈어요` : ""}</p>
      </section>

      <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {sel.length === 0 && <p className="py-2 text-sm text-soft">원판을 돌리거나 + 구독 추가로 넣어 보세요</p>}
        {S.filter((x) => sel.includes(x.service_id)).map((x) => (
          <button
            key={x.service_id}
            type="button"
            onClick={() => openSheet(x.service_id)}
            className={`flex min-h-10 flex-none items-center gap-1.5 rounded-full border border-line py-1.5 pl-1.5 pr-3 text-sm font-semibold ${cut.includes(x.service_id) ? "line-through opacity-45" : ""}`}
          >
            <span className="grid size-7 place-items-center rounded-full text-xs font-black" style={{ background: x.bg, color: x.fg }}>{x.mark}</span>
            {x.name}
          </button>
        ))}
      </div>

      <section className="mt-5 text-center">
        <h1 key={s.service_id} className="h-[46px] overflow-hidden text-title font-black" aria-live="polite">
          {[...s.name].map((c, k) => (
            <span key={k} className="roll" style={{ animationDelay: `${k * 22}ms` }}>{c === " " ? " " : c}</span>
          ))}
        </h1>
        <p className="mt-0.5 text-[15px] text-soft">월 {won(price(s))} · 1년이면 {won(price(s) * 12)}</p>
        {s.plans.length > 1 && (
          <div className="mt-2 flex justify-center gap-1.5">
            {s.plans.map((p, i) => (
              <button
                key={p.name}
                type="button"
                aria-pressed={(plan[s.service_id] ?? 0) === i}
                onClick={() => setPlan({ ...plan, [s.service_id]: i })}
                className="min-h-9 rounded-full border border-line px-3 text-[13px] font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-background"
              >
                {p.name}
              </button>
            ))}
          </div>
        )}
        <div className="mt-3.5 flex justify-center gap-2">
          <button type="button" onClick={() => toggle()} className={`min-h-11 rounded-full px-5 font-bold ${on ? "bg-chip" : "bg-ink text-background"}`}>
            {on ? "내 구독에서 빼기" : "내 구독에 넣기"}
          </button>
          <button type="button" onClick={() => openSheet(s.service_id)} className="min-h-11 rounded-full bg-chip px-5 font-bold">
            해지 방법
          </button>
        </div>
      </section>

      <Dial items={D} selected={sel} onIndex={setCur} onToggle={toggle} />

      <Picker open={picker} selected={sel} onToggle={toggle} onClose={() => setPicker(false)} />

      <p className="relative z-[2] bg-background pb-2.5 pt-1.5 text-center text-xs text-soft">
        가격은 더미값이에요. 해지 경로는 2026-12-12 공식 도움말·기사 기준이고, 결제처 공통 경로는 확인 전이에요.
      </p>

      <CancelSheet
        service={sheetService}
        price={sheetService ? price(sheetService) : 0}
        cancelled={!!sheet && cut.includes(sheet)}
        onDone={(c) => {
          if (!sheet) return;
          setCut(c ? [...cut, sheet] : cut.filter((x) => x !== sheet));
          if (c && !sel.includes(sheet)) setSel([...sel, sheet]);
        }}
        onClose={closeSheet}
      />
    </main>
  );
}
