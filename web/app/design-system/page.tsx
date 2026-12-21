import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { notFound } from "next/navigation";
import DesignSystem, { type Audit } from "./DesignSystem";

export const metadata = { title: "디자인 시스템 · 구독오프", robots: { index: false, follow: false } };

// 화면 코드가 토큰을 얼마나 지키는지 매번 새로 셈(코드가 바뀌면 숫자도 바뀜)
function audit(): Audit {
  const dir = join(process.cwd(), "components");
  const files = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx") && !f.startsWith("ui/"));
  const src = files.map((f) => readFileSync(join(dir, f), "utf8")).join("\n");
  const count = (re: RegExp) => {
    const m: Record<string, number> = {};
    for (const x of src.match(re) ?? []) m[x] = (m[x] ?? 0) + 1;
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  };
  return {
    files: files.length,
    textToken: count(/\btext-(micro|caption|label|body-strong|body|section|sheet-title|title|hero)\b/g),
    textRaw: count(/\btext-(xs|sm|base|lg|xl|2xl|3xl|4xl)\b|text-\[\d+(\.\d+)?px\]/g),
    roundToken: count(/\brounded(-t)?-(btn|sheet|chip|field)\b/g),
    roundRaw: count(/\brounded(-t)?-(sm|md|lg|xl|2xl|3xl|full|\[[^\]]+\])/g),
    weight: count(/\bfont-(light|normal|medium|semibold|bold|extrabold|black)\b/g),
    hex: count(/#[0-9a-fA-F]{6}\b/g),
  };
}

export default function Page() {
  // 운영자용: 배포(Vercel)에서는 404, 로컬 dev에서만 보임. 실제 컴포넌트를 불러와 그려서 코드가 바뀌면 같이 바뀜
  if (process.env.NODE_ENV === "production") notFound();
  return <DesignSystem audit={audit()} />;
}
