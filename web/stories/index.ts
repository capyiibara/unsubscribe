// 디자인 시스템 페이지가 보여 줄 예시 목록. 새 컴포넌트는 *.examples.tsx를 만들고 여기 한 줄 더함
// 스토리북으로 옮길 때: 파일 이름을 *.stories.tsx로 바꾸면 이 목록은 필요 없음(스토리북이 알아서 찾음)
import * as Logo from "./Logo.examples";
import * as Mark from "./Mark.examples";
import * as Multitap from "./Multitap.examples";
import * as Shelf from "./Shelf.examples";
import * as Toasts from "./Toasts.examples";
import * as CancelSheet from "./CancelSheet.examples";
import * as FeedbackCard from "./FeedbackCard.examples";
import * as ShareReceipt from "./ShareReceipt.examples";
import * as Ui from "./Ui.examples";

export const stories = [Logo, Mark, Multitap, Shelf, Toasts, CancelSheet, FeedbackCard, ShareReceipt, Ui];
