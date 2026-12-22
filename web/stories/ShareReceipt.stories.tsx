"use client";
import { useState } from "react";
import ShareReceipt from "@/components/ShareReceipt";
import type { Service } from "@/lib/data";
import { noop, officialPrice, pick } from "@/lib/fixtures";
import type { Meta, Story } from "./types";

type P = Parameters<typeof ShareReceipt>[0];
function Demo({ items, cut = [] }: { items: Service[]; cut?: string[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="rounded-btn border border-line px-4 py-2.5 text-label font-bold">
        공유 카드 열기 ({items.length}개{cut.length ? `, 해지 ${cut.length}` : ""})
      </button>
      <ShareReceipt open={open} onClose={() => setOpen(false)} items={items} cut={cut} price={officialPrice} />
    </>
  );
}
export default { title: "화면/영수증 공유 카드", parameters: { en: "Share Card", src: "components/ShareReceipt.tsx" }, component: ShareReceipt, args: { open: false, onClose: noop, items: [], cut: [], price: officialPrice } } satisfies Meta<P>;
export const 한_줄 = { render: () => <Demo items={pick("netflix")} /> } satisfies Story<P>;
export const 다섯_줄 = { render: () => <Demo items={pick("netflix", "youtube", "chatgpt", "spotify", "coupang")} /> } satisfies Story<P>;
export const 다섯_넘음 = { render: () => <Demo items={pick("netflix", "youtube", "chatgpt", "spotify", "coupang", "claude", "melon")} /> } satisfies Story<P>;
export const 해지_둘 = { render: () => <Demo items={pick("netflix", "youtube", "chatgpt")} cut={["netflix", "youtube"]} /> } satisfies Story<P>;
