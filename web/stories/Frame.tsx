// 예시를 실제 쓰이는 자리 모양(폰 화면·시트)에 담는 틀. /design-system과 스토리북이 같이 씀
import type { ReactNode } from "react";
import type { Layout } from "./types";

export default function Frame({ layout = "padded", height, children }: { layout?: Layout; height?: number; children: ReactNode }) {
  if (layout === "phone")
    // transform이 있으면 안쪽 fixed 요소(안내 줄 등)가 이 상자 기준으로 놓임
    return <div className="relative mx-auto w-[390px] max-w-full overflow-hidden rounded-btn border border-line bg-background px-5 [transform:translateZ(0)]" style={{ minHeight: height }}>{children}</div>;
  if (layout === "sheet") return <div className="relative mx-auto w-[390px] max-w-full overflow-hidden rounded-t-sheet border border-line bg-background" style={{ height }}>{children}</div>;
  return <div className="flex justify-center">{children}</div>;
}
