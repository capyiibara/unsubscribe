import type { CSSProperties } from "react";
import { Who } from "@/components/alt/MultitapV2";
import { TITLES } from "@/lib/persona";
import type { Meta, Story } from "./types";

type P = Parameters<typeof Who>[0];
// 영수증 안 칭호 줄을 실제 폭으로: 좁은 폰(320) 영수증 글 폭 180px, 보통 폰(393) 213px(실측)
const paper = (w: number): CSSProperties => ({ width: w + 16, fontFamily: "var(--font-receipt)", ["--engrave" as string]: "#555a61" });
function All() {
  return (
    <table className="text-caption">
      <thead><tr className="text-left text-soft"><th className="pr-4 font-semibold">#</th><th className="pr-6 font-semibold">좁은 폰 320</th><th className="font-semibold">보통 폰 393</th></tr></thead>
      <tbody>
        {TITLES.map((t, i) => (
          <tr key={t.title} className="border-t border-line align-top">
            <td className="py-2 pr-4 text-soft">{i + 1}</td>
            {[180, 213].map((w) => (
              <td key={w} className="py-2 pr-6"><div className="rounded-field bg-white px-2 pb-2" style={paper(w)}><Who title={t.title} step={i === 0 ? null : 2} /></div></td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
export default {
  title: "화면/영수증 칭호",
  component: Who,
  args: { title: "귀가 두 개라 음악 앱도 두 개", step: 2 },
  parameters: { en: "Receipt Title", src: "components/alt/MultitapV2.tsx", note: "칭호는 lib/persona.ts TITLES 위에서부터 처음 맞는 하나. 자리가 모자라면 띄어쓰기에서만 고르게 두 줄(형광펜은 줄마다), 문어발 N단계도 단어 중간에서 안 끊김. 1번(구독 다이어트 성공)은 켜 둔 구독이 없어 단계 없음" },
} satisfies Meta<P>;
export const 칭호_20개_폭별 = { render: () => <All /> } satisfies Story<P>;
export const 두_줄로_꺾임 = { render: () => <div className="rounded-field bg-white px-2 pb-2" style={paper(180)}><Who title="귀가 두 개라 음악 앱도 두 개" step={2} /></div> } satisfies Story<P>;
