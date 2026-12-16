"use client";

import MultitapV2 from "@/components/alt/MultitapV2";
import Navigator from "@/components/Navigator";

// 멀티탭 버전 배포: 첫 화면이 /alt/multitapv2와 같은 화면
export default function Home() {
  return <Navigator Place={MultitapV2} />;
}
