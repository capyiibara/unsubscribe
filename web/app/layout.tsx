import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "구독오프 · 구독 해지 화면으로 바로",
  description: "쓰는 구독을 골라 한 달에 새는 돈을 보고, 결제처에 맞는 해지 화면으로 바로 가요.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        {/* Pretendard: 쓰는 글자만 받아 오는 분할 파일. shortcut: 외부 CDN, 정식 배포 전 next/font/local로 옮김 */}
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
      </head>
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
