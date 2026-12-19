// 피드백 질문 빈도. 스레드 공개 직전에 FEEDBACK_ONCE를 true로 바꾸면 질문마다 기기당 1번만 뜸
export const FEEDBACK_ONCE = false;
// 해지하러 갔다가 이 초 안에 돌아오면 실수 클릭으로 보고 묻지 않음(0이면 항상 물음)
export const QUICK_RETURN_SEC = 0;

export type FeedbackWhere = "cancel_return" | "share_after";
const key = (w: FeedbackWhere) => `guudok-fb-${w}`;
export const shouldAsk = (w: FeedbackWhere) => !FEEDBACK_ONCE || !localStorage.getItem(key(w));
export const markAsked = (w: FeedbackWhere) => localStorage.setItem(key(w), "1");
