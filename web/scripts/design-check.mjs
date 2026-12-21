// 디자인 시스템 규칙 검사. 커밋 전(.githooks/pre-commit, --staged)과 Vercel 빌드 전(prebuild)에 돌고, 어기면 막음.
// 기준값을 낮췄을 때(규칙 밖 값을 줄였을 때): node web/scripts/design-check.mjs --update
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const web = join(dirname(fileURLToPath(import.meta.url)), "..");
const basePath = join(web, "scripts/design-baseline.json");
const comps = join(web, "components");
const files = readdirSync(comps, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx") && !f.startsWith("ui/"));
const src = files.map((f) => readFileSync(join(comps, f), "utf8")).join("\n");
const n = (re) => (src.match(re) ?? []).length;

// /design-system 파운데이션 점검과 같은 정규식
const counts = {
  "글자 크기 직접 값(text-sm, text-[15px] 등)": n(/\btext-(xs|sm|base|lg|xl|2xl|3xl|4xl)\b|text-\[\d+(\.\d+)?px\]/g),
  "모서리 직접 값(rounded-xl, rounded-[12px] 등)": n(/\brounded(-t)?-(sm|md|lg|xl|2xl|3xl|full|\[[^\]]+\])/g),
  "색 hex 직접 값(#0057FF 등)": n(/#[0-9a-fA-F]{6}\b/g),
};
const errors = [];

if (process.argv.includes("--update")) {
  writeFileSync(basePath, JSON.stringify(counts, null, 2) + "\n");
  console.log("디자인 기준값 갱신:", counts);
  process.exit(0);
}

// 1) 규칙 밖 값은 늘면 안 됨(줄이는 건 OK)
const base = existsSync(basePath) ? JSON.parse(readFileSync(basePath, "utf8")) : {};
for (const [k, v] of Object.entries(counts)) {
  if (base[k] !== undefined && v > base[k]) errors.push(`${k}: ${base[k]} → ${v}. DESIGN.md 토큰(text-body, rounded-btn, bg-brand 등)을 쓰거나, 새 토큰이면 DESIGN.md·globals.css에 먼저 추가`);
  else if (base[k] !== undefined && v < base[k]) console.log(`👍 ${k} ${base[k]} → ${v}. 기준을 낮추려면 --update`);
}

// 2) 아이콘 선 굵기는 2.5만
for (const f of files) {
  for (const m of readFileSync(join(comps, f), "utf8").matchAll(/strokeWidth=\{([\d.]+)\}/g))
    if (m[1] !== "2.5") errors.push(`${f}: 아이콘 strokeWidth={${m[1]}} → 2.5로`);
}

// 3) 화면 컴포넌트는 web/stories 예시가 있어야 /design-system에 보임
const stories = readdirSync(join(web, "stories")).filter((f) => f.endsWith(".tsx")).map((f) => readFileSync(join(web, "stories", f), "utf8")).join("\n");
const noStoryOk = base.__예시없어도되는컴포넌트 ?? [];
for (const f of files) {
  const name = f.replace(/\.tsx$/, "");
  if (!noStoryOk.includes(name) && !stories.includes(`@/components/${name}"`)) errors.push(`${f}: web/stories/*.examples.tsx 예시 없음(만들고 stories/index.ts에 한 줄 추가)`);
}

// 4) 커밋 때만: globals.css 토큰을 바꾸면 DESIGN.md도 같이
if (process.argv.includes("--staged")) {
  const staged = execSync("git diff --cached --name-only", { encoding: "utf8" }).split("\n");
  if (staged.includes("web/app/globals.css") && !staged.includes("DESIGN.md"))
    errors.push("web/app/globals.css를 바꿨는데 DESIGN.md가 커밋에 없음 → 토큰 설명을 DESIGN.md에도 반영");
}

if (errors.length) {
  console.error("\n✋ 디자인 시스템 규칙 위반 (web/AGENTS.md 체크리스트):\n- " + errors.join("\n- ") + "\n");
  process.exit(1);
}
console.log("✅ 디자인 시스템 규칙 통과");
