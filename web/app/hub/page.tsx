import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import versions from "@/data/versions.json";

export const metadata = { title: "허브 · 구독오프", robots: { index: false, follow: false } };

// 원본은 전부 레포 파일·git이라 따로 관리할 곳이 없음. 배포되는 브랜치는 multitap(Vercel이 push마다 배포)
const DEPLOY_BRANCH = "multitap";
const SITE = "https://guudok-off-multitap.vercel.app";
const ROOT = join(process.cwd(), "..");
const read = (p: string) => { try { return readFileSync(p, "utf8"); } catch { return null; } };
const list = (dir: string, ext: string) => { try { return readdirSync(dir).filter((f) => f.endsWith(ext)).sort(); } catch { return []; } };

// 배포 이력 = 배포 브랜치 커밋. git이 없거나 브랜치가 없으면 빈 목록
function deploys() {
  try {
    const out = execFileSync("git", ["log", DEPLOY_BRANCH, "-15", "--date=format:%m-%d %H:%M", "--format=%h%x09%ad%x09%s"], { cwd: ROOT, encoding: "utf8" });
    return out.trim().split("\n").filter(Boolean).map((l) => { const [hash, date, msg] = l.split("\t"); return { hash, date, msg }; });
  } catch {
    return [];
  }
}

function sections(md: string) {
  return md.split(/^## /m).slice(1).map((s) => {
    const [head, ...body] = s.split("\n");
    return { head, body: body.join("\n").trim() };
  });
}

function Section({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-8">
      <h2 className="text-sheet-title font-extrabold">{title}</h2>
      <p className="mt-1 text-caption text-soft">{hint}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Doc({ name, md }: { name: string; md: string }) {
  const parts = sections(md);
  return (
    <details className="rounded-btn border border-line">
      <summary className="cursor-pointer px-4 py-3 font-bold">{name}</summary>
      <div className="divide-y divide-line border-t border-line">
        {parts.length ? parts.map((s) => (
          <details key={s.head} className="px-4 py-3">
            <summary className="cursor-pointer font-semibold">{s.head}</summary>
            <div className="mt-2 whitespace-pre-wrap text-label leading-relaxed text-soft">{s.body}</div>
          </details>
        )) : <div className="whitespace-pre-wrap px-4 py-3 text-label text-soft">{md}</div>}
      </div>
    </details>
  );
}

export default function Hub() {
  // 운영자용: 배포(Vercel)에서는 404, 로컬 dev에서만 보임
  if (process.env.NODE_ENV === "production") notFound();
  const log = deploys();
  const docs = [
    { name: "PRD.md", md: read(join(ROOT, "PRD.md")) },
    { name: "DESIGN.md", md: read(join(ROOT, "DESIGN.md")) },
    ...list(join(ROOT, "docs"), ".md").map((f) => ({ name: `docs/${f}`, md: read(join(ROOT, "docs", f)) })),
  ].filter((d): d is { name: string; md: string } => !!d.md);
  const flows = list(join(process.cwd(), "public/flows"), ".svg");

  return (
    <main className="mx-auto min-h-svh max-w-5xl px-6 py-10">
      <h1 className="text-title font-black">허브</h1>
      <p className="mt-1 text-soft">배포 중인 화면, 배포 이력, 디자인 시스템, 기획 문서를 한 곳에서 봐요. 로컬에서만 열려요.</p>

      <Section title="지금 배포" hint={`${DEPLOY_BRANCH} 브랜치에 push하면 Vercel이 배포해요. 아래 이력은 git에서 자동으로 읽어요.`}>
        <div className="flex flex-wrap gap-2">
          <a href={SITE} target="_blank" rel="noreferrer" className={buttonVariants()}>배포 사이트 열기 <ArrowUpRight data-icon="inline-end" /></a>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>로컬 화면</Link>
        </div>
        {log.length ? (
          <ol className="mt-4 divide-y divide-line rounded-btn border border-line">
            {log.map((c, i) => (
              <li key={c.hash} className="flex items-baseline gap-3 px-4 py-2.5 text-label">
                <span className="w-24 flex-none font-mono text-caption text-soft">{c.date}</span>
                <span className="min-w-0 flex-1">{c.msg}</span>
                {i === 0 && <Badge>배포 중</Badge>}
                <span className="font-mono text-caption text-soft">{c.hash}</span>
              </li>
            ))}
          </ol>
        ) : <p className="mt-4 text-soft">{DEPLOY_BRANCH} 브랜치를 찾지 못했어요.</p>}
      </Section>

      <Section title="디자인 시스템" hint="배포 코드의 실제 컴포넌트를 예시 값으로 그려요. 컴포넌트를 고치면 같이 바뀌어요.">
        <Link href="/design-system" className={buttonVariants({ variant: "outline" })}>/design-system 열기 <ArrowUpRight data-icon="inline-end" /></Link>
      </Section>

      <Section title="UI 버전" hint="data/versions.json. 버전을 나눠 실험할 때 항목을 더해요.">
        <div className="grid gap-4 sm:grid-cols-2">
          {versions.map((v) => (
            <div key={v.version} className="rounded-btn border border-line p-4">
              <p className="flex items-center gap-2 font-bold">{v.label}<Badge variant="secondary">{v.version}</Badge><Badge variant="outline">{v.route}</Badge></p>
              <p className="mt-1 text-caption text-soft">{v.headline}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {v.screens.map((s) => <Image key={s.src} src={s.src} alt={`${v.label} ${s.caption}`} width={390} height={844} className="w-full rounded-field border border-line" />)}
              </div>
              <Link href="/versions" className={`mt-3 ${buttonVariants({ variant: "outline", size: "sm" })}`}>자세히</Link>
            </div>
          ))}
        </div>
      </Section>

      <Section title="기획 · 운영 문서" hint="레포의 PRD.md, DESIGN.md, docs/*.md를 그대로 보여 줘요. 고칠 때는 파일을 고쳐요.">
        <div className="space-y-3">{docs.map((d) => <Doc key={d.name} name={d.name} md={d.md} />)}</div>
      </Section>

      <Section title="플로우" hint="Excalidraw에서 SVG로 내보내 web/public/flows/에 넣으면 여기 나와요.">
        {flows.length ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {flows.map((f) => <Image key={f} src={`/flows/${f}`} alt={f} width={800} height={500} unoptimized className="w-full rounded-btn border border-line" />)}
          </div>
        ) : <p className="text-soft">아직 없어요.</p>}
      </Section>
    </main>
  );
}
