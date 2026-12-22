import { useState } from "react";
import { Check, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { categories, services, type Service } from "@/lib/data";
import { Mark } from "./Rug";

const NAMES = Object.keys(categories);
const byId = (id: string) => services.find((s) => s.service_id === id);
// 띄어쓰기·대소문자 무시하고 한글 이름이나 영문 id로 찾음 ("넷플", "netflix", "유튜브프리미엄")
const norm = (t: string) => t.toLowerCase().replace(/\s+/g, "");
// 전체: categories.json의 '전체'(많이 쓰는 순) 먼저, 나머지 서비스는 그 뒤에
const ALL = [...categories["전체"], ...services.map((s) => s.service_id).filter((id) => !categories["전체"].includes(id))];

type Props = { cat: string; onCat: (c: string) => void; selected: string[]; onToggle: (id: string) => void; onReset: () => void };

export default function Shelf({ cat, onCat, selected, onToggle, onReset }: Props) {
  const [q, setQ] = useState("");
  const query = norm(q);
  const list = query
    ? services.filter((s) => norm(s.name).includes(query) || s.service_id.includes(query))
    : (cat === "전체" ? ALL : categories[cat]).map(byId).filter((s): s is Service => !!s);

  return (
    <section aria-labelledby="shelf-h" className="mt-8">
      <div className="flex items-center justify-between">
        <h2 id="shelf-h" className="text-section font-extrabold">쓰는 구독 고르기</h2>
        {selected.length > 0 && (
          <button type="button" onClick={onReset} className="-mr-2 min-h-11 px-2 text-caption font-semibold text-soft underline underline-offset-2">
            싹 비우기
          </button>
        )}
      </div>

      <div role="search" className="relative mt-3">
        <Search aria-hidden size={18} strokeWidth={2.5} className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-soft" />
        <Input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="구독 이름으로 찾기 (넷플, 유튜브…)"
          aria-label="구독 검색"
          enterKeyHint="search"
          className="h-11 rounded-full border-white/70 bg-white/45 pl-10 pr-11 text-base shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_2px_10px_rgb(0_0_0/0.06)] backdrop-blur-xl backdrop-saturate-150 md:text-base dark:border-white/15 dark:bg-white/8 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] [&::-webkit-search-cancel-button]:hidden"
        />
        {q && (
          <button type="button" aria-label="검색어 지우기" onClick={() => setQ("")} className="absolute right-1 top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full text-soft">
            <X size={18} strokeWidth={2.5} aria-hidden />
          </button>
        )}
      </div>

      {query ? (
        <p className="mt-3 text-caption font-semibold text-soft" aria-live="polite">
          {list.length ? `'${q.trim()}' 찾은 구독 ${list.length}개` : `'${q.trim()}'에 맞는 구독이 없어요. 목록에 없는 서비스는 아직 넣을 수 없어요.`}
        </p>
      ) : (
        <div role="group" aria-label="카테고리" className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
          {NAMES.map((c) => (
            <Button
              key={c}
              variant={cat === c ? "default" : "outline"}
              aria-pressed={cat === c}
              onClick={() => onCat(c)}
              className={`h-10 flex-none rounded-full px-4 text-label font-bold backdrop-blur-xl backdrop-saturate-150 ${
                cat === c
                  ? "bg-foreground/85 shadow-[inset_0_1px_0_rgb(255_255_255/0.2)] hover:bg-foreground/75"
                  : "border-white/70 bg-white/45 shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_2px_8px_rgb(0_0_0/0.05)] dark:border-white/15 dark:bg-white/8"
              }`}
            >
              {c}
            </Button>
          ))}
        </div>
      )}

      <ul className="mt-4 grid grid-cols-4 items-start gap-x-1 gap-y-4">
        {list.map((s) => {
          const on = selected.includes(s.service_id);
          return (
            <li key={s.service_id}>
              <button
                type="button"
                aria-pressed={on}
                aria-label={s.name}
                onClick={() => onToggle(s.service_id)}
                className="group flex w-full flex-col items-center gap-1 rounded-xl py-2 outline-none focus-visible:ring-3 focus-visible:ring-brand"
              >
                {on ? (
                  // 양탄자로 올라간 자리: 빈 자국만 남김
                  <span className="grid size-[52px] place-items-center rounded-full border-2 border-dashed border-brand text-acc">
                    <Check size={22} strokeWidth={2.5} aria-hidden />
                  </span>
                ) : (
                  <span className="transition-transform group-active:scale-95"><Mark s={s} vt /></span>
                )}
                <span className={`line-clamp-2 min-h-[2lh] w-full break-keep text-center text-micro leading-tight font-semibold ${on ? "text-acc" : ""}`}>{s.short ?? s.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
