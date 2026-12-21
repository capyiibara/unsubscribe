"use client";
import { useState } from "react";
import Shelf from "@/components/Shelf";
import { noop } from "@/lib/fixtures";
import type { Meta, Story } from "./types";

type P = Parameters<typeof Shelf>[0];
// 카테고리·선택은 화면이 들고 있는 상태라 예시 안에서 따로 들고 있음
function Demo({ selected: init = [] as string[] }) {
  const [cat, setCat] = useState("전체");
  const [sel, setSel] = useState(init);
  return <Shelf cat={cat} onCat={setCat} selected={sel} onToggle={(id) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id])} onReset={() => setSel([])} />;
}
export default { title: "화면/쓰는 구독 고르기", component: Shelf, args: { cat: "전체", selected: [], onCat: noop, onToggle: noop, onReset: noop }, parameters: { en: "Shelf", src: "components/Shelf.tsx", layout: "phone" } } satisfies Meta<P>;
export const 처음 = { render: () => <Demo /> } satisfies Story<P>;
export const 둘_고름 = { render: () => <Demo selected={["netflix", "youtube"]} /> } satisfies Story<P>;
