// 디자인 시스템 페이지와 (나중의) 스토리북이 같이 쓰는 예시 데이터. 실제 services.json에서 꺼내므로 데이터가 바뀌면 예시도 따라 바뀜
import { services, type Service } from "@/lib/data";

export const svc = (id: string): Service => {
  const s = services.find((x) => x.service_id === id);
  if (!s) throw new Error(`fixtures: services.json에 ${id}가 없어요`);
  return s;
};
export const pick = (...ids: string[]) => ids.map(svc);
// 꽂았을 때 기본으로 잡히는 금액(첫 요금제)과 같은 규칙
export const officialPrice = (s: Service) => s.plans[0].monthly_krw;
export const noop = () => {};

export const 넷플릭스 = svc("netflix");
export const 배민클럽 = svc("baemin");
export const 클로드 = svc("claude");
export const 카카오이모티콘 = svc("emoticon");
