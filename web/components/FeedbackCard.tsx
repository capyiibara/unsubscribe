"use client";

import { useEffect, useState } from "react";
import { SendHorizontal, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { markAsked, type FeedbackWhere } from "@/lib/feedback";
import { track } from "@/lib/track";

const COPY: Record<FeedbackWhere, { q: string; down: string }> = {
  cancel_return: { q: "해지 안내가 도움됐나요?", down: "어디서 막혔나요?" },
  share_after: { q: "내 영수증, 마음에 들어요?", down: "어떤 점이 아쉬웠나요?" },
};

// 시트 가운데 뜨는 한 줄 질문: 👍/👎 한 번이면 답이 기록되고, 글은 선택
export default function FeedbackCard({ where, serviceId, onClose }: { where: FeedbackWhere; serviceId?: string; onClose: () => void }) {
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const base = { where, service_id: serviceId };

  useEffect(() => {
    markAsked(where);
    track("feedback_shown", { where, service_id: serviceId });
  }, [where, serviceId]);
  useEffect(() => {
    if (!sent) return;
    const t = setTimeout(onClose, 1200);
    return () => clearTimeout(t);
  }, [sent, onClose]);

  const pick = (v: "up" | "down") => {
    setVote(v);
    track("feedback_answered", { ...base, answer: v });
  };
  const send = () => {
    const t = text.trim();
    if (vote && t) track("feedback_answered", { ...base, answer: vote, text: t.slice(0, 500) });
    setSent(true);
  };
  const close = () => {
    if (!vote) track("feedback_dismissed", base);
    onClose();
  };

  return (
    // 바텀시트로 띄우면 키보드가 올라올 때 화면이 같이 밀려서 가운데 모달로 띄움
    <div className="absolute inset-0 z-10 flex items-center justify-center px-4">
    {/* 뒤 시트를 덮어 "지금 묻는 중"을 분명히: 시트 열 때 덮개와 같은 45% */}
    <div aria-hidden onClick={close} className="absolute inset-0 rounded-t-sheet bg-black/45" />
    <div role="dialog" aria-modal aria-label="의견 남기기" data-vaul-no-drag className="relative w-full max-w-sm animate-[feedback-pop_.25s_cubic-bezier(.2,.9,.25,1)] rounded-sheet border border-line bg-background px-5 pb-5 pt-4 shadow-[0_12px_32px_rgb(0_0_0/0.35)]">
      {sent ? (
        <p className="py-6 text-center text-body font-bold">고마워요! 더 좋게 고칠게요</p>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sheet-title font-black">{COPY[where].q}</p>
            <button type="button" aria-label="닫기" onClick={close} className="grid size-11 place-items-center rounded-full">
              <X size={20} strokeWidth={2.5} aria-hidden />
            </button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(["up", "down"] as const).map((v) => {
              const on = vote === v;
              const Icon = v === "up" ? ThumbsUp : ThumbsDown;
              return (
                <button
                  key={v}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pick(v)}
                  className={`flex min-h-15 items-center justify-center gap-2 rounded-btn border-[1.5px] text-body font-bold ${on ? (v === "up" ? "border-brand bg-brand-soft text-brand-ink" : "border-warn bg-chip text-warn") : vote ? "border-transparent bg-chip opacity-50" : "border-transparent bg-chip active:bg-line"}`}
                >
                  <Icon size={22} strokeWidth={2.5} aria-hidden fill="var(--sub)" />
                  {v === "up" ? "도움됐어요" : "아쉬워요"}
                </button>
              );
            })}
          </div>
          {vote && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="mt-3 flex items-end gap-2 rounded-field border border-line px-3 py-2 focus-within:border-brand"
            >
              {/* 16px 미만이면 아이폰이 확대해서 화면이 옆으로 밀림, 자동 포커스도 키보드가 바로 떠서 뺌 */}
              <textarea
                rows={2}
                maxLength={500}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={vote === "up" ? "어떤 점이 좋았나요? (선택)" : COPY[where].down}
                aria-label="의견"
                className="min-h-11 flex-1 resize-none bg-transparent text-[16px] outline-none placeholder:text-soft"
              />
              <button type="submit" aria-label="보내기" className="grid size-11 flex-none place-items-center rounded-full text-brand-ink">
                <SendHorizontal size={20} strokeWidth={2.5} aria-hidden />
              </button>
            </form>
          )}
        </>
      )}
    </div>
    </div>
  );
}
