// shortcut: 콘솔 로그만 남김, M3에서 Amplitude Browser SDK로 교체
export function track(event: string, props: Record<string, unknown> = {}) {
  console.log("[amplitude]", event, props);
}
