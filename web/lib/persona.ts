import categoriesJson from "@/data/categories.json";

// 문어발 단계: 한 달 구독료 기준. 영수증 도장·공유 카드 불꽃 수에 씀
export const LEVELS = [
  { max: 20000, name: "절약형", say: "멀티탭이 시원해요" },
  { max: 50000, name: "보통", say: "멀티탭이 미지근해요" },
  { max: 100000, name: "문어발 주의", say: "멀티탭이 좀 뜨거워요" },
  { max: Infinity, name: "과부하 경보", say: "멀티탭에서 연기 나요" },
] as const;

export function level(monthly: number) {
  const i = LEVELS.findIndex((l) => monthly < l.max);
  return { step: i + 1, ...LEVELS[i] };
}

// 서비스 → 종류(첫 번째로 든 칸). "전체"는 인기 모음이라 뺌
const kindOf: Record<string, string> = {};
for (const [k, ids] of Object.entries(categoriesJson as Record<string, string[]>)) {
  if (k === "전체") continue;
  for (const id of ids) kindOf[id] ??= k;
}

type Ctx = { n: number; monthly: number; cut: number; k: Record<string, number>; top: string | null };

// 위에서부터 처음 맞는 칭호 하나. 특이한 조합을 먼저, 흔한 경우를 뒤에 둠
export const TITLES: { title: string; when: (c: Ctx) => boolean }[] = [
  { title: "구독 다이어트 성공", when: (c) => c.n === 0 && c.cut > 0 },
  { title: "인간 멀티탭", when: (c) => c.n >= 8 },
  { title: "구독계의 큰손", when: (c) => c.monthly >= 150000 },
  { title: "AI 다 써봐야 직성 풀림", when: (c) => c.k["AI"] >= 3 },
  { title: "OTT 수집가", when: (c) => c.k["영상"] >= 3 },
  { title: "귀가 두 개라 음악 앱도 두 개", when: (c) => c.k["음악"] >= 2 },
  { title: "AI 크리에이터", when: (c) => c.k["AI"] >= 1 && c.k["크리에이티브"] >= 1 },
  { title: "덕질 풀코스", when: (c) => c.k["영상"] >= 1 && c.k["음악"] >= 1 && c.k["취미/게임"] >= 1 },
  { title: "패스는 못 참지", when: (c) => c.k["취미/게임"] >= 2 },
  { title: "자기계발 장인", when: (c) => c.k["도서/교육"] >= 2 },
  { title: "멤버십 VIP", when: (c) => c.k["멤버십"] >= 3 },
  { title: "툴 부자 디자이너", when: (c) => c.k["크리에이티브"] >= 2 },
  { title: "갓생 구독러", when: (c) => c.k["생활/편의"] >= 2 },
  { title: "해지 장인", when: (c) => c.cut >= 2 },
  { title: "미니멀 구독러", when: (c) => c.n <= 2 },
  { title: "AI 얼리어답터 과금러", when: (c) => c.top === "AI" },
  { title: "정주행 전문가", when: (c) => c.top === "영상" },
  { title: "음악은 못 끊는 사람", when: (c) => c.top === "음악" },
  { title: "출퇴근 독서가", when: (c) => c.top === "도서/교육" },
  { title: "골고루 구독러", when: () => true },
];

// live: 아직 켜 둔 구독 id, cut: 해지한 수. 아무것도 안 꽂았으면 null
export function title(live: string[], cut: number, monthly: number) {
  if (live.length === 0 && cut === 0) return null;
  const k: Record<string, number> = {};
  for (const id of live) {
    const kind = kindOf[id];
    if (kind) k[kind] = (k[kind] ?? 0) + 1;
  }
  const top = Object.entries(k).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const c: Ctx = { n: live.length, monthly, cut, k: new Proxy(k, { get: (o, p: string) => o[p] ?? 0 }), top };
  return TITLES.find((t) => t.when(c))!.title;
}
