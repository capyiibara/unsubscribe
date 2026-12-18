import servicesJson from "@/data/services.json";
import channelsJson from "@/data/channels.json";
import categoriesJson from "@/data/categories.json";

export type Channel = "direct" | "apple" | "google_play" | "carrier";
// where: 해지 메뉴가 있는 곳. web=웹에서만, app=앱·기기에서만, both=둘 다
export type Where = "web" | "app" | "both";
export type Route = { steps: string[]; cancel_url: string | null; source: string; where?: Where };
export type Service = {
  service_id: string;
  name: string;
  mark: string;
  // 앱 아이콘(App Store에서 받아 128px로 줄임). 없으면 mark 글자를 씀
  logo?: string;
  // 단색 배경 아이콘: 로고만 잘라 둔 그림이라 이 색 동그라미 가운데 55%로 놓음. 없으면 그림이 동그라미를 꽉 채움
  logo_bg?: string;
  bg: string;
  fg: string;
  plans: { name: string; monthly_krw: number }[];
  // null = 이 결제처로 가입 가능하지만 경로는 channels.json의 공통 경로를 씀
  channels: Partial<Record<Channel, Route | null>>;
  verified_at: string | null;
  checked_at?: string | null;
  // "지금 해지하면 손해인가"에 대한 서비스 공통 규칙 한 줄(입력 없이 보여줌)
  timing?: string;
  // 앱에서만 해지되는 서비스: 폰에서 앱을 여는 데 씀(ios=App Store 주소, android=패키지 이름)
  app?: { label: string; ios: string; android: string };
};
export type CommonRoute = Route & { label: string; verified_at: string | null };

export const services = servicesJson as Service[];
export const commonRoutes = channelsJson as Record<Exclude<Channel, "direct">, CommonRoute>;

// 카테고리 이름 → 인기순 service_id 목록
export const categories = categoriesJson as Record<string, string[]>;

export const won = (n: number) => n.toLocaleString("ko-KR") + "원";
