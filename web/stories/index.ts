// 디자인 시스템 페이지가 보여 줄 예시 목록. 새 컴포넌트는 *.stories.tsx를 만들고 여기 한 줄 더함
// 스토리북으로 옮길 때: 파일 이름을 *.stories.tsx로 바꾸면 이 목록은 필요 없음(스토리북이 알아서 찾음)
import * as Logo from "./Logo.stories";
import * as Mark from "./Mark.stories";
import * as Multitap from "./Multitap.stories";
import * as Shelf from "./Shelf.stories";
import * as Toasts from "./Toasts.stories";
import * as CancelSheet from "./CancelSheet.stories";
import * as PlanSheet from "./PlanSheet.stories";
import * as PayPicker from "./PayPicker.stories";
import * as ReceiptTitle from "./ReceiptTitle.stories";
import * as FeedbackCard from "./FeedbackCard.stories";
import * as ShareReceipt from "./ShareReceipt.stories";
import * as Ui from "./Ui.stories";

export const stories = [Logo, Mark, Multitap, Shelf, ReceiptTitle, Toasts, PayPicker, PlanSheet, CancelSheet, FeedbackCard, ShareReceipt, Ui];
