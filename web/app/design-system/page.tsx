import { notFound } from "next/navigation";
import DesignSystem from "./DesignSystem";

export const metadata = { title: "디자인 시스템 · 구독오프", robots: { index: false, follow: false } };

export default function Page() {
  // 운영자용: 배포(Vercel)에서는 404, 로컬 dev에서만 보임. 실제 컴포넌트를 불러와 그려서 코드가 바뀌면 같이 바뀜
  if (process.env.NODE_ENV === "production") notFound();
  return <DesignSystem />;
}
