import servicesJson from "@/data/services.json";
import channelsJson from "@/data/channels.json";

export type Channel = "direct" | "apple" | "google_play" | "carrier";
export type Route = { steps: string[]; cancel_url: string | null; source: string };
export type Service = {
  service_id: string;
  name: string;
  mark: string;
  bg: string;
  fg: string;
  plans: { name: string; monthly_krw: number }[];
  // null = 이 결제처로 가입 가능하지만 경로는 channels.json의 공통 경로를 씀
  channels: Partial<Record<Channel, Route | null>>;
  verified_at: string | null;
};
export type CommonRoute = Route & { label: string; verified_at: string | null };

export const services = servicesJson as Service[];
export const commonRoutes = channelsJson as Record<Exclude<Channel, "direct">, CommonRoute>;

export const won = (n: number) => n.toLocaleString("ko-KR") + "원";
