"use client";

import { useState } from "react";
import { Check, ChevronLeft, Plus, Search } from "lucide-react";
import { categories, services, type Service } from "@/lib/data";

type Props = { open: boolean; selected: string[]; onToggle: (id: string) => void; onClose: () => void };

const NAMES = Object.keys(categories);
const byId = (id: string) => services.find((s) => s.service_id === id)!;

export default function Picker({ open, selected, onToggle, onClose }: Props) {
  const [cat, setCat] = useState(NAMES[0]);
  const [q, setQ] = useState("");
  if (!open) return null;

  const query = q.trim().toLowerCase();
  const list: Service[] = query
    ? services.filter((s) => s.name.toLowerCase().includes(query))
    : categories[cat].map(byId);

  return (
    <div role="dialog" aria-modal aria-label="구독 서비스 추가" onKeyDown={(e) => e.key === "Escape" && onClose()} className="fixed inset-0 z-30 overflow-auto bg-background">
      <div className="mx-auto max-w-[430px] px-5 pb-10 pt-3">
        <button type="button" onClick={onClose} aria-label="뒤로" className="-ml-2 grid size-11 place-items-center">
          <ChevronLeft size={28} aria-hidden />
        </button>
        <h2 className="mt-4 text-[26px] font-black">어떤 서비스를 구독하고 계신가요?</h2>
        <label className="mt-5 flex h-13 items-center gap-2.5 rounded-btn bg-chip px-4">
          <Search size={20} className="text-soft" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="서비스명 검색" aria-label="서비스명 검색" className="flex-1 bg-transparent text-[17px] outline-none" />
        </label>

        <h3 className="mt-9 text-xl font-black">{query ? `검색 결과 ${list.length}개` : "지금 제일 핫한 구독"}</h3>
        {!query && (
          <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
            {NAMES.map((c) => (
              <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}
                className="min-h-11 flex-none rounded-full border border-line px-4 font-bold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-background">
                {c}
              </button>
            ))}
          </div>
        )}

        <ol className="mt-3 flex flex-col gap-2.5">
          {list.map((s, i) => {
            const on = selected.includes(s.service_id);
            return (
              <li key={s.service_id}>
                <button type="button" aria-pressed={on} onClick={() => onToggle(s.service_id)}
                  className="flex min-h-16 w-full items-center gap-3 rounded-2xl bg-chip/60 px-4 text-left shadow-[0_1px_3px_rgb(0_0_0/0.06)]">
                  {!query && <span className="w-5 text-center text-lg font-bold text-soft">{i + 1}</span>}
                  <span className="grid size-10 flex-none place-items-center rounded-xl text-sm font-black" style={{ background: s.bg, color: s.fg }}>{s.mark}</span>
                  <span className="flex-1 text-[17px] font-semibold">{s.name}</span>
                  {on ? <Check size={24} className="text-acc" aria-label="추가됨" /> : <Plus size={24} className="text-soft" aria-label="추가" />}
                </button>
              </li>
            );
          })}
          {query && !list.length && <p className="py-6 text-center text-soft">아직 없는 서비스예요</p>}
        </ol>
      </div>
    </div>
  );
}
