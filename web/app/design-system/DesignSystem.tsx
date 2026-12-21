"use client";

import { useEffect, useSyncExternalStore, type ComponentType, type ReactNode } from "react";
import { ArrowUpRight, Check, ChevronRight, Plug, X, type LucideIcon } from "lucide-react";
import Logo from "@/components/Logo";
import { PlugToast } from "@/components/Toasts";
import { officialPrice, 넷플릭스 } from "@/lib/fixtures";
import { stories } from "@/stories";
import type { Layout } from "@/stories/types";

type Count = [string, number][];
export type Audit = { files: number; textToken: Count; textRaw: Count; roundToken: Count; roundRaw: Count; weight: Count; hex: Count };

type Mod = { default: { title: string; component: ComponentType<Record<string, unknown>>; args?: Record<string, unknown>; parameters?: { layout?: Layout; height?: number; note?: string } } } & Record<string, unknown>;
type St = { args?: Record<string, unknown>; render?: (a: Record<string, unknown>) => ReactNode };
const MODS = stories as unknown as Mod[];
// 사이드바 이름(TDS처럼 영어 이름)과 코드 위치. 새 예시 파일을 만들면 여기도 한 줄
const INFO: Record<string, [string, string]> = {
  "기본/로고": ["Logo", "components/Logo.tsx"],
  "기본/서비스 아이콘": ["Service Mark", "components/Rug.tsx (Mark)"],
  "화면/멀티탭 + 새는 돈 영수증": ["Multitap · Receipt", "components/alt/MultitapV2.tsx"],
  "화면/쓰는 구독 고르기": ["Shelf", "components/Shelf.tsx"],
  "안내 줄/꽂았어요 · 뺐어요": ["Toast", "components/Toasts.tsx"],
  "화면/해지 시트": ["Bottom Sheet", "components/CancelSheet.tsx"],
  "화면/의견 묻기 모달": ["Modal", "components/FeedbackCard.tsx"],
  "화면/영수증 공유 카드": ["Share Card", "components/ShareReceipt.tsx"],
  "기반 부품/shadcn (구독오프 색 연결)": ["Button · Input · Badge", "components/ui/*.tsx (shadcn)"],
};
const slug = (t: string) => "c-" + t.replace(/[^\p{L}\p{N}]+/gu, "-");
const label = (k: string) => k.replaceAll("_", " ");
const sum = (a: Count) => a.reduce((n, [, c]) => n + c, 0);

const FOUNDATIONS = [["colors", "Colors"], ["typography", "Typography"], ["shape", "Radius · Spacing"], ["elevation", "Elevation"], ["icons", "Icons"]] as const;

const subscribe = (cb: () => void) => (addEventListener("hashchange", cb), () => removeEventListener("hashchange", cb));
const usePage = () => useSyncExternalStore(subscribe, () => decodeURIComponent(location.hash.slice(1)) || "intro", () => "intro");
// 값은 globals.css에서 그대로 읽어 표시(값을 이 파일에 따로 적지 않음)
const css = (name: string) => (el: HTMLElement | null) => { if (el) el.textContent = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); };

function Nav({ page, audit }: { page: string; audit: Audit }) {
  const item = (id: string, text: ReactNode, sub = false) => (
    <a key={id} href={`#${id}`} aria-current={page === id ? "page" : undefined} className={`block rounded-field px-4 py-2.5 text-body transition-colors hover:bg-chip aria-[current=page]:bg-brand-soft aria-[current=page]:font-semibold aria-[current=page]:text-brand-ink ${sub ? "ml-4 rounded-l-none border-l border-line pl-6 text-soft" : ""}`}>{text}</a>
  );
  const groups = MODS.reduce<Record<string, Mod[]>>((g, m) => ((g[m.default.title.split("/")[0]] ??= []).push(m), g), {});
  const raw = sum(audit.textRaw) + sum(audit.roundRaw);
  return (
    <nav aria-label="문서" className="space-y-1 pb-16">
      {item("intro", "소개")}
      {item("strategy", "관리 원칙")}
      {item("audit", <span className="flex items-center justify-between">파운데이션 점검 {raw > 0 && <span className="rounded-chip bg-sub px-2 text-micro font-bold text-on-sub tabular-nums">{raw}</span>}</span>)}
      <p className="px-4 pb-1 pt-5 text-caption font-semibold text-soft">파운데이션</p>
      {FOUNDATIONS.map(([id, en]) => item(id, en, true))}
      <p className="px-4 pb-1 pt-5 text-caption font-semibold text-soft">컴포넌트</p>
      {Object.entries(groups).map(([g, ms]) => (
        <div key={g}>
          <p className="ml-4 px-6 pb-1 pt-2 text-micro text-soft">{g}</p>
          {ms.map((m) => item(slug(m.default.title), INFO[m.default.title]?.[0] ?? m.default.title, true))}
        </div>
      ))}
    </nav>
  );
}

function H1({ en, ko, children }: { en: string; ko?: string; children?: ReactNode }) {
  return (
    <header className="mb-10">
      <h1 className="text-[32px] font-bold leading-tight">{en}</h1>
      {ko && <p className="mt-1 text-body text-soft">{ko}</p>}
      {children && <div className="mt-5 text-[17px] leading-[1.75]">{children}</div>}
    </header>
  );
}
const H2 = ({ children }: { children: ReactNode }) => <h2 className="mb-4 mt-14 text-[24px] font-bold">{children}</h2>;
const P = ({ children }: { children: ReactNode }) => <p className="my-3 text-[17px] leading-[1.75]">{children}</p>;
const Box = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={`rounded-sheet bg-[#f9fafb] p-8 dark:bg-chip ${className}`}>{children}</div>;
const Code = ({ children }: { children: ReactNode }) => <code className="rounded-sm bg-chip px-1.5 py-0.5 font-mono text-[0.9em]">{children}</code>;
const Ul = ({ items }: { items: ReactNode[] }) => <ul className="list-disc space-y-3 pl-6 text-[17px] leading-[1.75]">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;
const Ol = ({ items }: { items: ReactNode[] }) => <ol className="list-decimal space-y-3 pl-6 text-[17px] leading-[1.75]">{items.map((x, i) => <li key={i}>{x}</li>)}</ol>;

function Frame({ layout = "padded", height, children }: { layout?: Layout; height?: number; children: ReactNode }) {
  if (layout === "phone")
    // transform이 있으면 안쪽 fixed 요소(안내 줄 등)가 이 상자 기준으로 놓임
    return <div className="relative mx-auto w-[390px] max-w-full overflow-hidden rounded-btn border border-line bg-background px-5 [transform:translateZ(0)]" style={{ minHeight: height }}>{children}</div>;
  if (layout === "sheet") return <div className="relative mx-auto w-[390px] max-w-full overflow-hidden rounded-t-sheet border border-line bg-background" style={{ height }}>{children}</div>;
  return <div className="flex justify-center">{children}</div>;
}

function Intro() {
  return (
    <>
      <div className="relative mb-10 h-60 overflow-hidden rounded-sheet bg-gradient-to-br from-brand-soft via-background to-chip">
        <div className="absolute left-8 top-8 -rotate-6"><Logo size={72} /></div>
        <div className="absolute left-40 top-10 flex -rotate-6 gap-2">
          <span className="rounded-chip bg-ink px-4 py-2 text-label font-semibold text-background">광고형 5,500원</span>
          <span className="rounded-chip border border-line bg-background px-4 py-2 text-label font-semibold">스탠다드</span>
        </div>
        <div className="absolute right-8 top-10 rotate-3 rounded-field border-[1.5px] border-brand bg-brand-soft px-4 py-2.5 text-body font-semibold">넷플릭스에서 바로 결제</div>
        <div className="absolute right-10 top-28 rotate-2 rounded-btn bg-brand px-6 py-3.5 text-body font-extrabold text-on-brand">넷플릭스 해지 화면으로 가기</div>
        <div className="absolute bottom-0 left-4 h-24 w-[390px] -rotate-3 [transform:translateZ(0)]"><PlugToast service={넷플릭스} price={officialPrice(넷플릭스)} onOpen={() => {}} /></div>
      </div>
      <H1 en="구독오프 디자인 시스템" ko="배포 중인 화면을 기준으로 만든 운영자용 문서">
        구독오프 디자인 시스템은 멀티탭·영수증·해지 시트를 만들 때 같이 쓰는 값과 부품이에요. 이 페이지의 예시는 그림이 아니라 <b>배포 코드의 실제 컴포넌트</b>라서, 코드를 고치면 여기도 같이 바뀌어요.
      </H1>
      <H2>이 시스템이 지키는 것</H2>
      <Ul items={["해지하러 온 사람이 결제한 곳의 해지 화면까지 헤매지 않게, 버튼은 도착지를 말해요.", "파랑은 행동에만, 주황은 나에 대한 숫자·칭호에만 써서 눈이 갈 곳을 하나로 둬요.", "멀티탭·영수증의 장난스러움은 그 두 곳에만 두고, 버튼·시트는 반듯하게 둬요."]} />
      <H2>어디에 무엇이 있나</H2>
      <div className="grid gap-3 sm:grid-cols-2">
        {[["값(토큰)", "DESIGN.md → web/app/globals.css"], ["부품", "web/components, web/components/ui (shadcn)"], ["예시", "web/stories/*.examples.tsx (스토리북 형식)"], ["피그마", "구독오프 디자인 시스템 파일 (같은 변수 이름)"]].map(([k, v]) => (
          <div key={k} className="rounded-sheet border border-line p-5"><p className="font-bold">{k}</p><p className="mt-1 text-caption text-soft">{v}</p></div>
        ))}
      </div>
    </>
  );
}

function Strategy() {
  return (
    <>
      <H1 en="관리 원칙" ko="당근 SEED · 원티드 몬타주 · 토스 TDS를 보고 정한 구독오프 방식">
        큰 회사 시스템을 통째로 가져오지 않아요. <b>지금 배포된 화면이 원본</b>이고, 값의 단계만 검증된 시스템에 맞춰 정리해요.
      </H1>
      <H2>세 시스템에서 가져온 것</H2>
      <div className="overflow-hidden rounded-sheet border border-line">
        {[
          ["당근 SEED", "오픈소스 (Apache 2.0)", "구조: 기본 색 단계 → 쓰임새 토큰 2단, 모서리 단계(12·16·24·full), 선택 칩은 어두운 중성색, 큰 버튼 52·모서리 12"],
          ["토스 TDS", "앱인토스 안에서만 사용 가능", "원칙만: 큰 금액, 아주 굵은 제목, 바텀시트, 아래 버튼 하나. 글자 단계(20·17·15·13)가 구독오프와 가장 비슷"],
          ["원티드 몬타주", "피그마·폰트 무료", "정리 방식: 쓰임새 색을 글자·바탕·선·면으로 묶기, 4의 배수 간격"],
        ].map(([n, l, v]) => (
          <div key={n} className="grid grid-cols-[130px_1fr] gap-4 border-b border-line p-5 last:border-0">
            <div><p className="font-bold">{n}</p><p className="text-micro text-soft">{l}</p></div>
            <p className="text-body leading-relaxed">{v}</p>
          </div>
        ))}
      </div>
      <H2>값을 바꾸는 순서</H2>
      <Ol items={[<><Code>DESIGN.md</Code> 값을 고치고 <Code>npx @google/design.md lint DESIGN.md</Code>로 검사</>, <><Code>globals.css</Code>에 같은 값 반영 → 이 페이지에서 확인</>, "피그마 변수 값 맞추기", <>커밋 메시지를 <Code>design:</Code>으로 시작 → 허브 배포 이력에 남음</>]} />
      <H2>새 부품을 만들 때</H2>
      <Ol items={[<>shadcn에 있으면 그걸 쓰고, 모양이 다르면 <Code>components/ui</Code>에 variant를 더해요. 화면에서 className으로 덮어쓰지 않아요.</>, "같은 모양이 화면 3곳 이상에서 반복되면 부품으로 뽑아요.", <><Code>web/stories</Code>에 예시 파일을 만들고 <Code>stories/index.ts</Code>에 한 줄 더하면 이 페이지에 나타나요.</>]} />
    </>
  );
}

const Bar = ({ ok, bad }: { ok: number; bad: number }) => (
    <div className="flex h-3 overflow-hidden rounded-chip bg-chip"><span className="bg-brand" style={{ width: `${(ok / (ok + bad || 1)) * 100}%` }} /><span className="bg-sub" style={{ width: `${(bad / (ok + bad || 1)) * 100}%` }} /></div>
);
const Chips = ({ rows }: { rows: Count }) => <div className="mt-3 flex flex-wrap gap-2">{rows.map(([k, n]) => <span key={k} className="rounded-chip border border-line px-3 py-1 font-mono text-micro">{k} <b className="tabular-nums">{n}</b></span>)}</div>;
function AuditPage({ audit }: { audit: Audit }) {
  const rows: [string, Count, Count, string][] = [
    ["글자 크기", audit.textToken, audit.textRaw, "text-sm 같은 기본 크기와 text-[15px] 같은 직접 값은 text-label 등 토큰으로 바꿔요."],
    ["모서리", audit.roundToken, audit.roundRaw, "rounded-full은 rounded-chip, rounded-xl·2xl은 field·btn·sheet 중 하나로 모아요."],
  ];
  return (
    <>
      <H1 en="파운데이션 점검" ko={`components 폴더 ${audit.files}개 파일을 이 페이지를 열 때마다 새로 세요 (shadcn ui 폴더 제외)`}>
        파랑은 토큰을 쓴 곳, 주황은 토큰 대신 값을 직접 쓴 곳이에요. 주황이 줄어들수록 파운데이션이 단단해져요.
      </H1>
      {rows.map(([name, ok, bad, tip]) => {
        const o = sum(ok), b = sum(bad);
        return (
          <section key={name} className="mb-12">
            <div className="mb-2 flex items-baseline justify-between"><h2 className="text-[20px] font-bold">{name}</h2><p className="text-caption text-soft tabular-nums">토큰 {o} · 직접 값 {b} · 지킴 {Math.round((o / (o + b || 1)) * 100)}%</p></div>
            <Bar ok={o} bad={b} />
            <Chips rows={bad} />
            <p className="mt-2 text-caption text-soft">{tip}</p>
          </section>
        );
      })}
      <section className="mb-12">
        <h2 className="text-[20px] font-bold">글자 굵기 {audit.weight.length}가지</h2>
        <Chips rows={audit.weight} />
        <p className="mt-2 text-caption text-soft">SEED는 3가지(400·500·700), TDS는 5가지예요. 구독오프는 본문 400·600, 강조 700, 제목 800·900 다섯 가지로 줄이는 게 목표예요.</p>
      </section>
      <section>
        <h2 className="text-[20px] font-bold">직접 쓴 색 {audit.hex.length}가지</h2>
        <Chips rows={audit.hex} />
        <p className="mt-2 text-caption text-soft">안내 줄 검정과 멀티탭 은유 색은 일부러 고정한 값이에요. 그 밖의 색이 새로 생기면 토큰으로 옮겨요.</p>
      </section>
    </>
  );
}

const COLOR_GROUPS: [string, string, [string, string][]][] = [
  ["브랜드", "행동에만 써요: 주 버튼, 고른 결제처, 포커스", [["brand", "주 색"], ["brand-strong", "누르는 순간"], ["brand-soft", "연한 바탕"], ["brand-ink", "파랑 글자"], ["on-brand", "파랑 위 글자"], ["brand-paper", "영수증 파랑 (모드 고정)"]]],
  ["보조", "나에 대한 숫자·칭호를 칠할 때만 써요", [["sub", "LED 주황"], ["on-sub", "주황 위 글자"]]],
  ["바탕 · 글자 · 선", "화면의 기본", [["background", "바탕"], ["foreground", "글자 (text-ink)"], ["soft", "보조 글"], ["line", "테두리·구분선"], ["chip", "비활성 바·닫기"]]],
  ["상태", "주의가 필요할 때", [["warn", "주의 글·마지막 단계"]]],
];
function Colors() {
  return (
    <>
      <H1 en="Colors" ko="색">구독오프 색은 <b>기본 색 단계</b>(blue-50~800, amber-50~900)를 <b>쓰임새 이름</b>이 가리키는 2단 구조예요(당근 SEED와 같은 방식). 화면 코드는 쓰임새 이름만 써요. 오른쪽 값은 globals.css에서 그대로 읽어 와요.</H1>
      {COLOR_GROUPS.map(([g, d, cs]) => (
        <section key={g}>
          <H2>{g}</H2>
          <p className="-mt-2 mb-4 text-body text-soft">{d}</p>
          <div className="overflow-hidden rounded-sheet border border-line">
            {cs.map(([c, use]) => (
              <div key={c} className="flex items-center gap-4 border-b border-line px-5 py-3 last:border-0">
                <span className="size-10 flex-none rounded-field border border-line" style={{ background: `var(--${c})` }} />
                <div className="flex-1"><p className="font-mono text-label font-semibold">--{c}</p><p className="text-caption text-soft">{use}</p></div>
                <span className="font-mono text-caption text-soft" ref={css(`--${c}`)} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

const TYPE: [string, string, string, string][] = [
  ["hero", "font-num font-black", "영수증 큰 금액", "TDS 없음 (최대 30)"],
  ["sheet-title", "font-black", "시트 제목", "TDS sub 5 · 24"],
  ["section", "font-extrabold", "섹션 제목", "TDS Typography 4 · 20"],
  ["body-strong", "font-bold", "질문 제목", "TDS Typography 5 · 17"],
  ["body", "font-semibold", "본문 · 버튼", "TDS Typography 6 · 15"],
  ["label", "font-semibold", "칩 · 라벨", "TDS sub 11 · 14"],
  ["caption", "", "보조 설명", "TDS Typography 7 · 13"],
  ["micro", "", "멀티탭 이름 · 금액", "TDS sub 12 · 12"],
];
function Typography() {
  return (
    <>
      <H1 en="Typography" ko="글자">Pretendard 하나로 써요. 크기는 <Code>text-micro</Code>부터 <Code>text-hero</Code>까지 8단계예요. 토스 TDS의 단계(20·17·15·13)와 거의 같아서 새로 만들지 않고 그대로 정리했어요.</H1>
      <div className="overflow-hidden rounded-sheet border border-line">
        {TYPE.map(([n, w, use, tds]) => (
          <div key={n} className="grid grid-cols-[150px_1fr_140px] items-center gap-4 border-b border-line px-5 py-4 last:border-0">
            <div><p className="font-mono text-label font-semibold">text-{n}</p><p className="text-micro text-soft">{use} · <span ref={css(`--text-${n}`)} /></p></div>
            <p className={`text-${n} ${w} truncate`}>{n === "hero" ? "13,500원" : "넷플릭스 해지하러 가기"}</p>
            <p className="text-right text-micro text-soft">{tds}</p>
          </div>
        ))}
      </div>
      <H2>영수증 글자</H2>
      <Box><div style={{ fontFamily: "var(--font-receipt)" }}><p className="text-[24px]">새는 돈 영수증</p><p className="mt-2 text-[12px]">넷플릭스 ............ 13,500원</p></div></Box>
      <P>영수증 안 글자는 전부 갈무리11 도트 글꼴이고, 12px·24px로만 써야 또렷해요.</P>
      <H2>숫자</H2>
      <P>금액은 항상 <Code>tabular-nums</Code>로 자릿수를 맞추고, 위계는 크기보다 굵기로 줘요. 큰 금액은 화면에 하나만 둬요.</P>
    </>
  );
}

function Shape() {
  return (
    <>
      <H1 en="Radius · Spacing" ko="모서리 · 간격">모서리 이름은 쓰임새로 지었고, 값은 당근 SEED 단계(r3 12, r6 24, full)에 맞췄어요.</H1>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[["rounded-chip", "chip", "값 고르기 칩", "--radius-chip"], ["rounded-field", "field", "입력칸", "--radius-field"], ["rounded-btn", "btn", "버튼", "--radius-btn"], ["rounded-sheet", "sheet", "바텀시트", "--radius-sheet"]].map(([c, n, u, v]) => (
          <div key={c}><div className={`h-20 border-2 border-brand bg-brand-soft ${c}`} /><p className="mt-2 font-mono text-label font-semibold">{n} · <span ref={css(v)} /></p><p className="text-caption text-soft">{u}</p></div>
        ))}
      </div>
      <H2>간격</H2>
      <P>4의 배수만 써요. 화면 좌우 20, 섹션 사이 32, 제목과 내용 사이 12, 칩 사이 8.</P>
      <div className="space-y-2">
        {[4, 8, 12, 16, 20, 24, 32, 40].map((n) => (
          <div key={n} className="flex items-center gap-3"><span className="w-8 text-caption text-soft tabular-nums">{n}</span><span className="h-4 rounded-sm bg-brand" style={{ width: n * 4 }} /></div>
        ))}
      </div>
    </>
  );
}

function Elevation() {
  return (
    <>
      <H1 en="Elevation" ko="그림자">그림자는 화면 위에 떠 있는 것에만 써요. 화면 안의 카드·칩은 그림자 대신 <Code>line</Code> 테두리로 나눠요.</H1>
      <Box className="grid gap-8 sm:grid-cols-3">
        {[["안내 줄", "0 8px 24px · 25%", "shadow-[0_8px_24px_rgb(0_0_0/0.25)]"], ["모달", "0 12px 32px · 35%", "shadow-[0_12px_32px_rgb(0_0_0/0.35)]"], ["카드", "그림자 없음 · line", "border border-line"]].map(([n, v, c]) => (
          <div key={n}><div className={`h-24 rounded-sheet bg-background ${c}`} /><p className="mt-3 font-semibold">{n}</p><p className="font-mono text-micro text-soft">{v}</p></div>
        ))}
      </Box>
      <P>바텀시트는 그림자 대신 뒤를 검정 45% 막으로 덮어요. 멀티탭·플러그의 실물 느낌 그림자는 MultitapV2.module.css 안에서만 써요.</P>
    </>
  );
}

const ICONS: [LucideIcon, string][] = [[X, "닫기"], [ArrowUpRight, "밖으로"], [Plug, "꽂기"], [Check, "고름"], [ChevronRight, "다음"]];
function Icons() {
  return (
    <>
      <H1 en="Icons" ko="아이콘">Lucide 하나만 쓰고, 선 굵기는 <b>2.5</b>로 통일해요. 크기는 버튼 안 18, 닫기 20, 칩 안 체크 22.</H1>
      <Box className="flex flex-wrap gap-10">
        {ICONS.map(([Icon, n]) => <div key={n} className="text-center"><Icon size={28} strokeWidth={2.5} className="mx-auto" /><p className="mt-2 text-caption text-soft">{n}</p></div>)}
      </Box>
    </>
  );
}

function ComponentPage({ mod }: { mod: Mod }) {
  const { default: meta, ...rest } = mod;
  const Comp = meta.component;
  const [en, src] = INFO[meta.title] ?? [meta.title, ""];
  const ko = meta.title.split("/").pop();
  return (
    <>
      <H1 en={en} ko={ko}>{meta.parameters?.note ?? `${ko} 컴포넌트예요.`}</H1>
      <H2>사용 예제</H2>
      {Object.entries(rest as Record<string, St>).map(([key, s]) => {
        const args = { ...meta.args, ...s.args };
        return (
          <section key={key} className="mb-10">
            <h3 className="mb-3 text-[19px] font-bold">{label(key)}</h3>
            <Box><Frame layout={meta.parameters?.layout} height={meta.parameters?.height}>{s.render ? s.render(args) : <Comp {...args} />}</Frame></Box>
          </section>
        );
      })}
      {src && (
        <>
          <H2>코드 위치</H2>
          <P><Code>web/{src}</Code> · 예시는 <Code>web/stories</Code>에 있어요.</P>
        </>
      )}
    </>
  );
}

const PAGES: Record<string, (a: Audit) => ReactNode> = {
  strategy: () => <Strategy />, audit: (a) => <AuditPage audit={a} />, colors: () => <Colors />, typography: () => <Typography />, shape: () => <Shape />, elevation: () => <Elevation />, icons: () => <Icons />,
};

export default function DesignSystem({ audit }: { audit: Audit }) {
  const page = usePage();
  useEffect(() => { window.scrollTo(0, 0); }, [page]);
  const mod = MODS.find((m) => slug(m.default.title) === page);
  const body = PAGES[page]?.(audit) ?? (mod ? <ComponentPage key={page} mod={mod} /> : <Intro />);
  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-background/90 px-8 backdrop-blur">
        <a href="#intro" className="text-[22px] font-bold text-brand">구독오프 DS</a>
        <div className="flex items-center gap-5 text-caption text-soft">
          <a href="/hub" className="hover:text-ink">허브</a>
          <a href="https://guudok-off-multitap.vercel.app/" target="_blank" rel="noreferrer" className="hover:text-ink">배포 사이트 ↗</a>
        </div>
      </header>
      <div className="mx-auto flex max-w-[1280px]">
        <aside className="sticky top-16 h-[calc(100svh-4rem)] w-[280px] flex-none overflow-y-auto px-5 pt-6"><Nav page={page} audit={audit} /></aside>
        <main className="min-w-0 flex-1 px-12 pb-32 pt-10"><div className="max-w-[760px]">{body}</div></main>
      </div>
    </div>
  );
}
