"use client";

import Logo from "@/components/Logo";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { flushSync } from "react-dom";
import { categories, services as S, won, type Service } from "@/lib/data";
import { track } from "@/lib/track";
import CancelSheet from "./CancelSheet";
import PlanSheet from "./PlanSheet";
import Rug, { type PlaceProps } from "./Rug";
import Shelf from "./Shelf";
import { PlugToast, UndoToast } from "./Toasts";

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

// 아이콘이 선반에서 양탄자로 옮겨 가는 장면. 지원 안 하는 브라우저·모션 줄이기에선 바로 바뀜
function moving(update: () => void) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return update();
  document.startViewTransition(() => flushSync(update));
}

const SAVE_KEY = "guudok-record-v1";
const IDS = new Set(S.map((s) => s.service_id));
// 저장값은 사용자가 고칠 수 있는 값이라 아는 서비스 id와 숫자만 받아들임
function readSaved() {
  try {
    const r = JSON.parse(localStorage.getItem(SAVE_KEY) ?? "null");
    if (!r) return null;
    const ids = (v: unknown) => (Array.isArray(v) ? v.filter((x) => IDS.has(x)) : []);
    const nums = (v: unknown) => Object.fromEntries(Object.entries(v && typeof v === "object" ? v : {}).filter(([k, n]) => IDS.has(k) && Number.isFinite(n) && (n as number) >= 0)) as Record<string, number>;
    const sel = ids(r.sel);
    return { sel, cut: ids(r.cut).filter((x) => sel.includes(x)), plan: nums(r.plan), pay: nums(r.pay) };
  } catch {
    return null;
  }
}

// Place: 고른 구독이 모이는 가운데 영역. 기본은 양탄자, /alt/* 에서 다른 은유로 바꿔 봄
export default function Navigator({ Place = Rug }: { Place?: ComponentType<PlaceProps> }) {
  const [sel, setSel] = useState<string[]>([]);
  const [cut, setCut] = useState<string[]>([]);
  const [plan, setPlan] = useState<Record<string, number>>({});
  // 내가 실제로 내는 돈(나눠 내기·할인). 없으면 요금제 공식 가격
  const [pay, setPay] = useState<Record<string, number>>({});
  const [sheet, setSheet] = useState<string | null>(null);
  // 꽂기 전 요금제 고르는 작은 시트(요금제가 2개 이상인 서비스만)
  const [picking, setPicking] = useState<string | null>(null);
  const [cat, setCat] = useState(Object.keys(categories)[0]);
  // 방금 꽂은 구독: 아래에 "해지하러 가기" 바를 잠깐 띄워 다음 행동을 바로 보여 줌
  const [just, setJust] = useState<string | null>(null);
  // 안내 줄을 누르고 있거나 포커스가 있는 동안은 타이머를 멈춤(당근 SEED 방식)
  const [hold, setHold] = useState(false);
  // 방금 뺀 구독: 4초 동안 "되돌리기" 바
  const [undo, setUndo] = useState<{ id: string; sel: string[]; cut: string[] } | null>(null);
  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 4000);
    return () => clearTimeout(t);
  }, [undo]);
  useEffect(() => {
    if (!just || hold) return;
    // 5초: 토스 TDS의 버튼 있는 토스트 기본값
    const t = setTimeout(() => setJust(null), 5000);
    return () => clearTimeout(t);
  }, [just, hold]);

  // ?s=서비스id 로 들어오면 그 해지 시트를 바로 열고, utm_source는 유입 경로로 기록
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    track("landing_viewed", { utm_source: q.get("utm_source"), service_id: q.get("s") });
    const id = q.get("s");
    // URL은 마운트 뒤에만 읽을 수 있어 effect에서 엶(서버 렌더와 어긋나지 않게)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (id && S.some((x) => x.service_id === id)) setSheet(id);
  }, []);

  // 내 기록은 이 기기에만 저장(서버 X). 불러온 뒤부터 저장해야 빈 값으로 덮어쓰지 않음
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const r = readSaved();
    // localStorage는 마운트 뒤에만 읽을 수 있어 effect에서 채움
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (r) { setSel(r.sel); setCut(r.cut); setPlan(r.plan); setPay(r.pay); }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(SAVE_KEY, JSON.stringify({ sel, cut, plan, pay }));
  }, [loaded, sel, cut, plan, pay]);
  const restart = () => {
    if (!confirm("고른 구독을 모두 비우고 처음부터 다시 고를까요?")) return;
    track("selection_reset", { selected_count: sel.length, cancelled_count: cut.length });
    setSel([]); setCut([]); setPlan({}); setPay({});
  };

  const price = (s: Service, pl = plan, pa = pay) => pa[s.service_id] ?? s.plans[pl[s.service_id] ?? 0].monthly_krw;
  const sumOf = (ids: string[], skip: string[], pl = plan, pa = pay) => S.filter((s) => ids.includes(s.service_id) && !skip.includes(s.service_id)).reduce((a, s) => a + price(s, pl, pa), 0);
  const total = sumOf(sel, cut);
  const saved = S.filter((s) => cut.includes(s.service_id)).reduce((a, s) => a + price(s), 0);
  const shown = useCountUp(total);

  const toggle = (id: string, pl = plan, pa = pay) => {
    const on = sel.includes(id);
    const next = on ? sel.filter((x) => x !== id) : [...sel, id];
    const nextCut = on ? cut.filter((x) => x !== id) : cut;
    moving(() => {
      setSel(next);
      setCut(nextCut);
    });
    setJust(on ? (just === id ? null : just) : id);
    setHold(false); // 새 안내 줄은 타이머를 처음부터
    track("subscription_toggled", { service_id: id, on: !on, total_monthly_krw: sumOf(next, nextCut, pl, pa) });
  };
  // 선반에서 누름: 이미 꽂혀 있으면 뽑기, 요금제가 여럿이면 먼저 고르기, 하나면 바로 꽂기
  const tap = (id: string) => {
    const s = S.find((x) => x.service_id === id);
    if (sel.includes(id) || !s || s.plans.length < 2) return toggle(id);
    setPicking(id);
    track("plan_sheet_opened", { service_id: id });
  };
  const pick = (id: string, i: number, amount: number | null, how: string) => {
    const pl = { ...plan, [id]: i };
    const rest = Object.fromEntries(Object.entries(pay).filter(([k]) => k !== id));
    const pa = amount === null ? rest : { ...rest, [id]: amount };
    setPlan(pl);
    setPay(pa);
    setPicking(null);
    track("plan_picked", { service_id: id, plan_index: i, how, amount: price(S.find((x) => x.service_id === id)!, pl, pa) });
    toggle(id, pl, pa);
  };

  const openSheet = (id: string, from = "place") => {
    setSheet(id);
    setJust(null);
    track("cancel_guide_opened", { service_id: id, from });
  };
  const closeSheet = useCallback(() => setSheet(null), []);
  // 빼기 = 플러그 뽑기(목록 정정). 해지(스위치 끄기)와 달리 아낀 돈에 안 셈
  const remove = (id: string) => {
    setSheet(null);
    setJust(null);
    setUndo({ id, sel, cut });
    moving(() => {
      setSel(sel.filter((x) => x !== id));
      setCut(cut.filter((x) => x !== id));
    });
    track("subscription_removed", { service_id: id, was_cancelled: cut.includes(id) });
  };
  const undoService = S.find((x) => x.service_id === undo?.id) ?? null;
  const sheetService = S.find((x) => x.service_id === sheet) ?? null;
  const justService = S.find((x) => x.service_id === just) ?? null;
  const onRug = sel.map((id) => S.find((x) => x.service_id === id)!).filter(Boolean);

  return (
    <main className="mx-auto flex min-h-svh max-w-[430px] flex-col px-5 pt-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-1.5 text-section font-extrabold">
            <Logo size={26} />
            구독오프
          </h1>
          <p className="text-caption text-soft">안 쓰는 구독, 스위치 끄듯 해지 화면으로 바로</p>
        </div>
      </header>

      <section className="mt-5" aria-live="polite" aria-atomic>
        <p className="text-sm font-semibold text-soft">한 달에 나가는 구독료</p>
        <p className="font-num text-hero font-black tracking-tight tabular-nums">{won(shown)}</p>
        <p className="mt-1 text-soft">
          1년이면 <b className="font-num font-bold text-ink tabular-nums">{won(total * 12)}</b>
        </p>
        <p className="min-h-5 text-sm font-bold text-warn">{saved ? `해지로 한 달 ${won(saved)}, 1년 ${won(saved * 12)} 아꼈어요` : ""}</p>
      </section>

      <Place items={onRug} cut={cut} price={price} onOpen={openSheet} active={sheet} quiet={!!justService && !sheet && !undo} />

      <Shelf cat={cat} onCat={setCat} selected={sel} onToggle={tap} onReset={restart} />

      {undo && undoService && !sheet && (
        <UndoToast
          key={`undo-${undo.id}`}
          service={undoService}
          onUndo={() => {
            moving(() => {
              setSel(undo.sel);
              setCut(undo.cut);
            });
            setUndo(null);
          }}
        />
      )}

      {justService && !sheet && !undo && (
        <PlugToast key={justService.service_id} service={justService} price={price(justService)} onOpen={() => { setHold(false); openSheet(justService.service_id, "toast"); }} onHold={setHold} />
      )}

      <PlanSheet
        service={S.find((x) => x.service_id === picking) ?? null}
        onPick={(i, amount, how) => picking && pick(picking, i, amount, how)}
        onCancel={() => {
          if (!picking) return;
          const id = picking;
          setPicking(null);
          toggle(id); // 요금제는 해지 시트에서 고를 수 있게 기본값으로 꽂고 바로 해지 시트
          openSheet(id, "plan_sheet");
        }}
        onClose={() => {
          if (picking) track("plan_sheet_dismissed", { service_id: picking });
          setPicking(null);
        }}
      />

      <CancelSheet
        service={sheetService}
        price={sheetService ? price(sheetService) : 0}
        plan={sheet ? plan[sheet] ?? 0 : 0}
        onPlan={(i) => {
          if (!sheet) return;
          setPlan({ ...plan, [sheet]: i });
          // 요금제를 바꾸면 직접 고친 금액은 버리고 새 공식 가격부터
          setPay(Object.fromEntries(Object.entries(pay).filter(([k]) => k !== sheet)));
        }}
        onPay={(n) => {
          if (!sheet) return;
          setPay(n === null ? Object.fromEntries(Object.entries(pay).filter(([k]) => k !== sheet)) : { ...pay, [sheet]: n });
        }}
        cancelled={!!sheet && cut.includes(sheet)}
        onDone={(c) => {
          if (!sheet) return;
          setCut(c ? [...cut, sheet] : cut.filter((x) => x !== sheet));
          if (c && !sel.includes(sheet)) setSel([...sel, sheet]);
        }}
        onClose={closeSheet}
        onRemove={sheet && sel.includes(sheet) ? () => remove(sheet) : undefined}
      />
    </main>
  );
}
