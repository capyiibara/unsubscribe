import * as amplitude from "@amplitude/analytics-browser";
import { sessionReplayPlugin } from "@amplitude/plugin-session-replay-browser";

// 브라우저용 API 키라 공개돼도 이벤트 보내기만 가능. 값은 .env.local과 Vercel 환경 변수에만 둠
const KEY = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;
let ready = false;

export function track(event: string, props: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  // 운영자 페이지에서 실제 컴포넌트를 눌러 봐도 실제 Amplitude에 안 쌓이게
  if (/^\/(design-system|hub)(\/|$)/.test(location.pathname)) return void console.log("[amplitude:skip]", event, props);
  if (!KEY) return void console.log("[amplitude]", event, props); // 키 없으면 콘솔만(로컬 테스트)
  if (!ready) {
    // 페이지뷰·유입(utm_source=threads)·세션만 자동 수집. 버튼 클릭은 우리가 이름 붙인 이벤트로만
    // 세션 리플레이: 모든 방문 기록, 비밀번호·이메일 같은 민감한 칸만 가림(light). 사용자 많아지면 sampleRate 낮추기
    amplitude.add(sessionReplayPlugin({ sampleRate: 1, privacyConfig: { defaultMaskLevel: "light" } }));
    amplitude.init(KEY, { autocapture: { pageViews: true, attribution: true, sessions: true, formInteractions: false, fileDownloads: false, elementInteractions: false } });
    ready = true;
  }
  amplitude.track(event, props);
}
