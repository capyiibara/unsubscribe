// DESIGN.md 맨 위 토큰을 그대로 읽어 보여 줌 → DESIGN.md를 고치면 이 페이지도 같이 바뀜(따로 적지 않음)
import design from "../../DESIGN.md?raw";

type Tree = Record<string, Record<string, string | Record<string, string>>>;
// shortcut: DESIGN.md 머리말(들여쓰기 2단, 값은 한 줄)만 읽는 작은 파서. 여러 줄 값이 생기면 yaml 패키지로
function parse(src: string): Tree {
  const head = src.split(/^---$/m)[1] ?? "";
  const out: Tree = {};
  let g = "", k = "";
  for (const line of head.split("\n")) {
    const m = line.match(/^( *)([\w-]+):\s*(.*)$/);
    if (!m) continue;
    const [, sp, key, raw] = m;
    const v = raw.replace(/^"|"$/g, "");
    if (sp.length === 0) { g = key; out[g] = {}; }
    else if (sp.length === 2) { k = key; out[g][k] = v || {}; }
    else if (sp.length === 4 && typeof out[g][k] === "object") (out[g][k] as Record<string, string>)[key] = v;
  }
  return out;
}
const t = parse(design);

// DESIGN.md 이름 → 화면 코드에서 쓰는 Tailwind 클래스(globals.css 토큰)
const textClass: Record<string, string> = { hero: "text-hero", "sheet-title": "text-sheet-title", section: "text-section", "body-strong": "text-body-strong", "body-md": "text-body", label: "text-label", caption: "text-caption", micro: "text-micro" };
const Label = ({ name, sub }: { name: string; sub?: string }) => (
  <div className="min-w-0"><div className="text-label font-semibold">{name}</div>{sub && <div className="text-micro text-soft">{sub}</div>}</div>
);

export function Colors() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {Object.entries(t.colors ?? {}).map(([name, hex]) => (
        <div key={name} className="flex items-center gap-3">
          <span className="size-10 shrink-0 rounded-field border border-line" style={{ background: hex as string }} />
          <Label name={name} sub={hex as string} />
        </div>
      ))}
    </div>
  );
}

export function Typography() {
  return (
    <div className="divide-y divide-line">
      {Object.entries(t.typography ?? {}).map(([name, v]) => {
        const s = v as Record<string, string>;
        const cls = textClass[name];
        return (
          <div key={name} className="flex items-baseline gap-6 py-3">
            <div className="w-40 shrink-0"><Label name={name} sub={`${s.fontSize} · ${s.fontWeight}${cls ? ` · ${cls}` : ""}`} /></div>
            <div className={cls} style={{ fontFamily: s.fontFamily === "Galmuri11" ? "Galmuri11" : undefined, fontWeight: Number(s.fontWeight), ...(cls ? {} : { fontSize: s.fontSize }) }}>
              안 쓰는 구독, 스위치 끄듯 해지 12,900원
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Spacing() {
  return (
    <div className="space-y-2">
      {Object.entries(t.spacing ?? {}).map(([name, v]) => (
        <div key={name} className="flex items-center gap-4">
          <div className="w-24"><Label name={name} sub={v as string} /></div>
          <span className="h-4 rounded-sm bg-brand" style={{ width: v as string }} />
        </div>
      ))}
    </div>
  );
}

export function Radius() {
  return (
    <div className="flex flex-wrap gap-6">
      {Object.entries(t.rounded ?? {}).map(([name, v]) => (
        <div key={name} className="flex flex-col items-center gap-2">
          <span className="size-16 border-2 border-brand bg-brand-soft" style={{ borderRadius: v as string }} />
          <Label name={name} sub={v as string} />
        </div>
      ))}
    </div>
  );
}
