import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "구독오프 · 구독 해지 화면으로 바로",
  description: "쓰는 구독을 골라 한 달에 새는 돈을 보고, 결제처에 맞는 해지 화면으로 바로 가요.",
  // 카톡 등 링크 미리보기. 이미지는 app/opengraph-image.png
  metadataBase: new URL("https://guudok-off.vercel.app"),
  openGraph: {
    title: "내 구독료, 1년이면 치킨 몇 마리?",
    description: "안 쓰는 구독, 스위치 끄듯 해지 화면으로 바로",
    siteName: "구독오프",
    locale: "ko_KR",
    type: "website",
    url: "/",
  },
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
