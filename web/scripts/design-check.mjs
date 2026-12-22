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
  if (!noStoryOk.includes(name) && !stories.includes(`@/components/${name}"`)) errors.push(`${f}: web/stories/*.stories.tsx 예시 없음(만들고 stories/index.ts에 한 줄 추가)`);
}

// 3-0) shadcn 기반 부품(components/ui)도 스토리북 예시(stories/ui)가 있어야 함
const uiStories = readdirSync(join(web, "stories/ui")).map((f) => readFileSync(join(web, "stories/ui", f), "utf8")).join("\n");
for (const f of readdirSync(join(comps, "ui")).filter((f) => f.endsWith(".tsx")))
  if (!uiStories.includes(`@/components/ui/${f.replace(/\.tsx$/, "")}"`)) errors.push(`ui/${f}: web/stories/ui/*.stories.tsx 예시 없음(variant·상태마다 스토리 하나)`);

// 3-1) 예시 파일은 stories/index.ts에 등록돼야 /design-system에 나옴(스토리북은 파일만 있으면 알아서 찾음)
const index = readFileSync(join(web, "stories/index.ts"), "utf8");
for (const f of readdirSync(join(web, "stories")).filter((f) => f.endsWith(".stories.tsx")))
  if (!index.includes(`"./${f.replace(/\.tsx$/, "")}"`)) errors.push(`stories/${f}: stories/index.ts에 import와 stories 배열 한 줄 추가`);

// 4) 커밋 때만: globals.css 토큰을 바꾸면 DESIGN.md도 같이
if (process.argv.includes("--staged")) {
  const staged = execSync("git diff --cached --name-only", { encoding: "utf8" }).split("\n");
  if (staged.includes("web/app/globals.css") && !staged.includes("DESIGN.md"))
    errors.push("web/app/globals.css를 바꿨는데 DESIGN.md가 커밋에 없음 → 토큰 설명을 DESIGN.md에도 반영");
}

// 5) DESIGN.md(원본) 값과 globals.css(코드) 값이 같은지. 다르면 DESIGN.md → globals.css 순서로 맞춤
const designPath = join(web, "../DESIGN.md");
if (existsSync(designPath)) {
  const head = readFileSync(designPath, "utf8").split(/^---$/m)[1] ?? "";
  const tok = {}; let g = "", k = "";
  for (const line of head.split("\n")) {
    const m = line.match(/^( *)([\w-]+):\s*"?([^"]*)"?$/); if (!m) continue;
    if (!m[1]) g = m[2]; else if (m[1].length === 2) { k = m[2]; tok[`${g}.${k}`] = m[3]; } else tok[`${g}.${k}.${m[2]}`] = m[3];
  }
  const css = readFileSync(join(web, "app/globals.css"), "utf8");
  const vars = {}; // 같은 이름이 여러 번이면 처음(라이트) 값
  for (const m of css.matchAll(/(--[\w-]+):\s*([^;]+);/g)) vars[m[1]] ??= m[2].trim().replace(/\s*\/\*.*$/, "");
  const val = (v) => { let x = vars[v]; for (let i = 0; i < 5 && x?.startsWith("var("); i++) x = vars[x.slice(4, -1)]; return x?.toLowerCase(); };
  const px = (v) => {
    const c = v?.match(/^calc\(var\((--[\w-]+)\) \* ([\d.]+)\)$/); // shadcn 모서리: calc(var(--radius) * 1.8)
    if (c) return Math.round(px(val(c[1])) * Number(c[2]) * 100) / 100;
    return v?.endsWith("rem") ? parseFloat(v) * 16 : parseFloat(v);
  };
  const pairs = [
    ["colors.primary", "--brand"], ["colors.primary-strong", "--brand-strong"], ["colors.primary-soft", "--brand-soft"], ["colors.on-primary", "--on-brand"],
    ["colors.secondary", "--sub"], ["colors.on-secondary", "--on-sub"], ["colors.neutral", "--background"], ["colors.text", "--foreground"],
    ["colors.text-soft", "--soft"], ["colors.line", "--line"], ["colors.chip", "--chip"], ["colors.warn", "--warn"],
  ];
  for (const [d, c] of pairs) if (tok[d] && tok[d].toLowerCase() !== val(c)) errors.push(`DESIGN.md ${d}=${tok[d]} 인데 globals.css ${c}=${val(c)}`);
  const sizes = [["hero", "--text-hero"], ["sheet-title", "--text-sheet-title"], ["section", "--text-section"], ["body-strong", "--text-body-strong"], ["body-md", "--text-body"], ["label", "--text-label"], ["caption", "--text-caption"], ["micro", "--text-micro"]];
  for (const [d, c] of sizes) { const a = tok[`typography.${d}.fontSize`]; if (a && px(a) !== px(val(c))) errors.push(`DESIGN.md typography.${d}=${a} 인데 globals.css ${c}=${val(c)}`); }
  for (const [d, c] of [["sm", "--radius-sm"], ["md", "--radius-btn"], ["md", "--radius-field"], ["tile", "--radius-xl"], ["xl", "--radius-2xl"], ["sheet", "--radius-sheet"], ["full", "--radius-chip"]])
    if (tok[`rounded.${d}`] && px(tok[`rounded.${d}`]) !== px(vars[c])) errors.push(`DESIGN.md rounded.${d}=${tok[`rounded.${d}`]} 인데 globals.css ${c}=${px(vars[c])}px`);
}

// 6) 커밋 때 DESIGN.md를 바꿨으면 형식·명도 대비 검사(@google/design.md lint)와 바뀐 토큰 목록(diff)
if (process.argv.includes("--staged") && existsSync(designPath)) {
  const staged = execSync("git diff --cached --name-only", { encoding: "utf8" }).split("\n");
  if (staged.includes("DESIGN.md")) {
    const bin = join(web, "node_modules/.bin/design.md");
    try { execSync(`"${bin}" lint "${designPath}"`, { stdio: "pipe" }); console.log("✅ DESIGN.md lint 통과"); }
    catch (e) { errors.push("DESIGN.md lint 실패:\n" + (e.stdout?.toString() || e.message)); }
    try {
      const before = join(web, "node_modules/.cache-design-before.md");
      writeFileSync(before, execSync("git show HEAD:DESIGN.md", { encoding: "utf8" }));
      console.log("바뀐 토큰(직전 커밋 대비):\n" + execSync(`"${bin}" diff --format=text "${before}" "${designPath}"`, { encoding: "utf8" }));
    } catch { /* 첫 커밋이거나 diff 실패면 목록만 생략 */ }
  }
}

// 7) 커밋 메시지(commit-msg 훅): DESIGN.md·globals.css를 바꾼 커밋은 "design:"으로 시작하고 "이유:" 줄을 둠
const msgArg = process.argv.indexOf("--commit-msg");
if (msgArg > 0) {
  errors.length = 0; // 메시지 검사만
  const staged = execSync("git diff --cached --name-only", { encoding: "utf8" }).split("\n");
  if (staged.includes("DESIGN.md") || staged.includes("web/app/globals.css")) {
    const msg = readFileSync(process.argv[msgArg + 1], "utf8");
    if (!/^design:/.test(msg)) errors.push('디자인 값을 바꾼 커밋은 메시지를 "design: "으로 시작');
    if (!/^이유:/m.test(msg)) errors.push('커밋 메시지에 "이유: …" 줄 추가 (석 달 뒤 "이 값 왜 바꿨지?"에 답하려고)');
  }
}

if (errors.length) {
  console.error("\n✋ 디자인 시스템 규칙 위반 (web/AGENTS.md 체크리스트):\n- " + errors.join("\n- ") + "\n");
  process.exit(1);
}
console.log("✅ 디자인 시스템 규칙 통과");
