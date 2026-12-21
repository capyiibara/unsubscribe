"use client";

import type { ComponentType, ReactNode } from "react";
import { stories } from "@/stories";
import type { Layout } from "@/stories/types";

// DESIGN.md 쓰임새 토큰. 값은 globals.css에서 그대로 읽어 옴
const COLORS = ["brand", "brand-strong", "brand-soft", "brand-ink", "on-brand", "brand-paper", "sub", "sub-soft", "sub-ink", "on-sub", "foreground", "background", "soft", "line", "chip", "warn"];
const TYPE = [
  ["text-hero", "영수증 큰 금액", "font-num font-black"],
  ["text-sheet-title", "시트 제목", "font-extrabold"],
  ["text-section", "섹션 제목", "font-extrabold"],
  ["text-body-strong", "질문 제목", "font-bold"],
  ["text-body", "본문", ""],
  ["text-label", "칩·라벨", "font-semibold"],
  ["text-caption", "보조 설명", ""],
  ["text-micro", "멀티탭 이름·금액", ""],
] as const;
const RADIUS = [["rounded-chip", "chip 999"], ["rounded-field", "field 12"], ["rounded-btn", "btn 16"], ["rounded-sheet", "sheet 24"]] as const;
const SPACE = [4, 8, 12, 16, 20, 24, 32, 40];

type Mod = { default: { title: string; component: ComponentType<Record<string, unknown>>; args?: Record<string, unknown>; parameters?: { layout?: Layout; height?: number; note?: string } } } & Record<string, unknown>;
type St = { args?: Record<string, unknown>; render?: (a: Record<string, unknown>) => ReactNode };
const MODS = stories as unknown as Mod[];
const label = (k: string) => k.replaceAll("_", " ");
const slug = (t: string) => t.replaceAll("/", "-").replaceAll(" ", "");

function Frame({ layout = "padded", height, children }: { layout?: Layout; height?: number; children: ReactNode }) {
  if (layout === "phone")
    // transform이 있으면 안쪽 fixed 요소(안내 줄 등)가 이 상자 기준으로 놓임
    return <div className="relative w-[390px] max-w-full overflow-hidden rounded-btn border border-line bg-background px-5 [transform:translateZ(0)]" style={{ minHeight: height }}>{children}</div>;
  if (layout === "sheet") return <div className="relative w-[390px] max-w-full overflow-hidden rounded-t-sheet border border-line bg-background" style={{ height }}>{children}</div>;
  return <div className="rounded-btn border border-line bg-background p-4">{children}</div>;
}

function Tokens() {
  return (
    <>
      <section id="tokens" className="border-t border-line py-8">
        <h2 className="text-sheet-title font-extrabold">색</h2>
        <p className="mt-1 text-caption text-soft">DESIGN.md 쓰임새 토큰 · globals.css 값을 그대로 읽어요 · 다크모드는 OS 설정을 따라가요</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {COLORS.map((c) => (
            <div key={c}>
              <div className="h-14 rounded-field border border-line" style={{ background: `var(--${c})` }} />
              <p className="mt-1.5 text-label font-bold">{c}</p>
              <p className="font-mono text-micro text-soft" ref={(el) => { if (el) el.textContent = getComputedStyle(document.documentElement).getPropertyValue(`--${c}`).trim(); }} />
            </div>
          ))}
        </div>
      </section>
      <section className="border-t border-line py-8">
        <h2 className="text-sheet-title font-extrabold">글자</h2>
        <div className="mt-4 space-y-3">
          {TYPE.map(([cls, use, w]) => (
            <div key={cls} className="flex items-baseline gap-4">
              <p className="w-40 flex-none text-caption text-soft">{cls}<br />{use}</p>
              <p className={`${cls} ${w}`}>{cls === "text-hero" ? "13,500원" : "넷플릭스 해지하러 가기"}</p>
            </div>
          ))}
          <div className="flex items-baseline gap-4" style={{ fontFamily: "var(--font-receipt)" }}>
            <p className="w-40 flex-none font-sans text-caption text-soft">영수증 · 갈무리11<br />12px·24px만</p>
            <p className="text-[24px]">새는 돈 영수증</p>
            <p className="text-[12px]">넷플릭스 13,500원</p>
          </div>
        </div>
      </section>
      <section className="border-t border-line py-8">
        <h2 className="text-sheet-title font-extrabold">모서리 · 간격</h2>
        <div className="mt-4 flex flex-wrap gap-4">
          {RADIUS.map(([cls, name]) => (
            <div key={cls} className="text-center">
              <div className={`h-14 w-24 border-2 border-brand bg-brand-soft ${cls}`} />
              <p className="mt-1.5 text-caption text-soft">{name}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 space-y-2">
          {SPACE.map((n) => (
            <div key={n} className="flex items-center gap-3">
              <span className="w-8 text-caption text-soft tabular-nums">{n}</span>
              <span className="h-3 rounded-sm bg-brand" style={{ width: n }} />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export default function DesignSystem() {
  return (
    <main className="mx-auto min-h-svh max-w-6xl px-6 py-10">
      <h1 className="text-title font-black">구독오프 디자인 시스템</h1>
      <p className="mt-1 text-soft">배포 코드의 실제 컴포넌트를 예시 값으로 그려요. 예시는 web/stories/*.examples.tsx (스토리북 형식) · 이 페이지는 로컬에서만 열려요.</p>
      <nav className="mt-4 flex flex-wrap gap-2 text-caption">
        <a href="#tokens" className="rounded-chip border border-line px-3 py-1.5">토큰</a>
        {MODS.map((m) => <a key={m.default.title} href={`#${slug(m.default.title)}`} className="rounded-chip border border-line px-3 py-1.5">{m.default.title}</a>)}
      </nav>
      <Tokens />
      {MODS.map(({ default: meta, ...rest }) => {
        const Comp = meta.component;
        return (
          <section key={meta.title} id={slug(meta.title)} className="border-t border-line py-8">
            <h2 className="text-sheet-title font-extrabold">{meta.title}</h2>
            {meta.parameters?.note && <p className="mt-1 text-caption text-soft">{meta.parameters.note}</p>}
            <div className="mt-4 flex flex-wrap items-start gap-6">
              {Object.entries(rest as Record<string, St>).map(([key, s]) => {
                const args = { ...meta.args, ...s.args };
                return (
                  <div key={key}>
                    <p className="mb-2 text-caption font-semibold text-soft">{label(key)}</p>
                    <Frame layout={meta.parameters?.layout} height={meta.parameters?.height}>{s.render ? s.render(args) : <Comp {...args} />}</Frame>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </main>
  );
}
