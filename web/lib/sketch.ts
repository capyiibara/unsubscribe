// 손그림 크레용 공유 카드(360×640). 미리보기와 저장 이미지가 같은 캔버스 그림이라 화면 그대로 저장됨
export const CARD_W = 360;
export const CARD_H = 640;

// 카드 배치: Figma에서 다듬은 영수증 길이별 5장(2026-12-19)을 기준점으로, 그 사이 길이는 비례로 채움
// 키 = 영수증 높이 rh(1줄 108 · 3줄 148 · 5줄 188 · 5줄+외N개/해지 포함 208)
const RH = [108, 148, 188, 208];
const AT = {
  headY: [52, 52, 52, 44], // "연말정산" 글자 기준선
  hillY: [12, 8, 8, 0], // 산 선 내림
  ry: [143, 139, 139, 123], // 영수증 위
  gap: [130, 121, 93, 109], // 영수증 아래 ~ 멀티탭 위
};
// 기준점 사이는 직선으로 잇고 바깥은 끝값 유지
export const lerp = (ys: number[], x: number) => {
  if (x <= RH[0]) return ys[0];
  for (let i = 1; i < RH.length; i++) if (x <= RH[i]) return ys[i - 1] + ((ys[i] - ys[i - 1]) * (x - RH[i - 1])) / (RH[i] - RH[i - 1]);
  return ys[ys.length - 1];
};
const RX = 70, RW = 220; // 영수증: 카드 가운데
const TAP_X = 15; // 멀티탭은 영수증보다 15 오른쪽(왼쪽 케이블까지 합쳐 가운데)
const STAMP_X = 288, STAMP_UP = 11; // 도장: 영수증 오른쪽 아래 모서리에 걸침
const TITLE_GAP = 54, LINE_H = 28, FOOT_Y = 626;

export type CardData = {
  rows: { name: string; monthly: number; cut: boolean }[];
  total: number; // 켜 둔 구독 한 달 합계 (화면 영수증과 같은 기준)
  cutCount: number;
  plugs: { fill: string; ink: string; mark: string }[];
  extra: number; // 멀티탭 4칸을 넘친 수
  rolled: string | null; // 해지해서 굴러간 플러그 색
  step: number; // 문어발 단계 1~4
  title: string;
  masked: boolean;
  year: number;
};

const PENCIL = "#8f8f8f";
const TEXT = "#8a8a8a";
const RED = "#d64a3a";
const BLUE = "#4a83d6";
const TITLE = "#ff9400"; // 칭호: Figma 시안의 주황

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647);
const j = (v: number, a: number) => v + (rnd() - 0.5) * a;
type Pt = [number, number];

// 두 번 그은 흔들리는 연필 선
function line(ctx: CanvasRenderingContext2D, pts: Pt[], { c = PENCIL, w = 2.2, amp = 2.2 } = {}) {
  for (let k = 0; k < 2; k++) {
    ctx.beginPath();
    let first = true;
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]];
      const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14));
      for (let s = 0; s < n; s++) {
        const t = s / n;
        const x = j(a[0] + (b[0] - a[0]) * t, amp);
        const y = j(a[1] + (b[1] - a[1]) * t, amp);
        if (first) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        first = false;
      }
    }
    const end = pts[pts.length - 1];
    ctx.lineTo(j(end[0], amp), j(end[1], amp));
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.globalAlpha = k ? 0.55 : 0.9;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
const rect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, o?: { c?: string; w?: number }) =>
  line(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y + 0.5]], o);

// 크레용 칠: 지그재그 낙서
function scrib(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string, dens = 4) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let yy = y; yy < y + h; yy += dens) {
    ctx.lineTo(j(x + w, 3), j(yy + dens / 2, 1.5));
    ctx.lineTo(j(x, 3), j(yy + dens, 1.5));
  }
  ctx.strokeStyle = c;
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  ctx.globalAlpha = 0.82;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function flame(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 7, y - 11, x - 2, y - 23);
  ctx.quadraticCurveTo(x, y - 14, x + 5, y - 16);
  ctx.quadraticCurveTo(x + 4, y - 25, x + 10, y - 30);
  ctx.quadraticCurveTo(x + 12, y - 14, x + 9, y - 6);
  ctx.quadraticCurveTo(x + 6, y + 1, x, y);
  ctx.strokeStyle = "#e8873a";
  ctx.lineWidth = 2.6;
  ctx.stroke();
  scrib(ctx, x - 2, y - 18, 10, 15, "#f0a14a");
}

function chicken(ctx: CanvasRenderingContext2D, x: number, y: number) {
  scrib(ctx, x + 3, y - 12, 26, 18, "#e3a44b");
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 14, y - 22, x + 30, y - 6);
  ctx.quadraticCurveTo(x + 40, y + 8, x + 22, y + 16);
  ctx.lineTo(x + 12, y + 20);
  ctx.lineTo(x + 4, y + 30);
  ctx.lineTo(x - 1, y + 26);
  ctx.lineTo(x + 1, y + 17);
  ctx.quadraticCurveTo(x - 13, y + 17, x, y);
  ctx.strokeStyle = "#b9772f";
  ctx.lineWidth = 2.2;
  ctx.stroke();
}

function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, font: string, color = TEXT, align: CanvasTextAlign = "left") {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(s, x, y);
}

const n = (v: number) => v.toLocaleString("ko-KR");
const RECEIPT = (px: number, w = 400) => `${w} ${px}px Galmuri11, monospace`;
const SANS = (px: number, w = 300) => `${w} ${px}px "Pretendard Variable", Pretendard, sans-serif`;

export function drawCard(ctx: CanvasRenderingContext2D, d: CardData) {
  seed = 7; // 같은 데이터면 늘 같은 그림
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // 영수증: 줄 수만큼 길어짐
  // 구독이 많아도 9:16 안에 전부: 간격 줄이기(최소 64) → 줄 간격 16(11줄부터) → 위로 올리기 → 카드 전체 축소
  const ROW = d.rows.length > 10 ? 16 : 20;
  const rowsH = d.rows.length * ROW;
  // 아래 줄: 한 달 합계 · 1년이면
  const rh = 46 + rowsH + 62;
  // Figma 배치 기준점은 "1년이면" 줄이 생기기 전 높이로 잡혀 있어 그 높이로 찾음
  const key = rh - 20;
  const TAP_H = 54;
  const rx = RX, rw = RW;
  let ry = lerp(AT.ry, key), gap = lerp(AT.gap, key), up = 0;
  let over = ry + rh - 20 + gap + TAP_H + TITLE_GAP + LINE_H + 10 - (FOOT_Y - 14);
  if (over > 0) { const g = Math.min(over, gap - 64); gap -= g; over -= g; }
  if (over > 0) { const u = Math.min(over, ry - 100); ry -= u; up = u; over -= u; }
  const f = over > 0 ? (CARD_H + over) / CARD_H : 1;
  ctx.save();
  if (f > 1) { ctx.translate((CARD_W * (1 - 1 / f)) / 2, 0); ctx.scale(1 / f, 1 / f); }

  text(ctx, `${d.year} 구독 연말정산`, CARD_W / 2, lerp(AT.headY, key) - up, SANS(13), TEXT, "center");
  const hy = lerp(AT.hillY, key) - up;
  line(ctx, [[20, 104 + hy], [70, 70 + hy], [120, 90 + hy], [170, 58 + hy], [230, 84 + hy], [290, 52 + hy], [340, 80 + hy]], { amp: 3 });

  const zig: Pt[] = [];
  for (let i = 0; i <= rw; i += 12) zig.push([rx + i, ry + (i / 12) % 2 * 6]);
  const bot: Pt[] = [];
  for (let i = rw; i >= 0; i -= 12) bot.push([rx + i, ry + rh + (i / 12) % 2 * 6]);
  line(ctx, [...zig, ...bot, zig[0]], { amp: 1.2 });

  const Lx = rx + 16, R = rx + rw - 16;
  text(ctx, "구독 원천징수 영수증", rx + rw / 2, ry + 30, RECEIPT(11), "#777", "center");
  let y = ry + 56;
  for (const r of d.rows) {
    // 해지한 줄: 파랑 + 줄 긋기 + "-금액"
    const c = r.cut ? BLUE : "#777";
    text(ctx, r.name.length > 12 ? r.name.slice(0, 11) + "…" : r.name, Lx, y, RECEIPT(11), c);
    // 0원 = 혜택으로 구독. 화면 영수증과 같은 "혜택, 0원"
    const v = !r.cut && r.monthly === 0 ? "혜택, 0원" : d.masked ? "●●●" : (r.cut ? "-" : "") + n(r.monthly);
    text(ctx, v, R, y, RECEIPT(11), c, "right");
    if (r.cut) {
      ctx.fillStyle = BLUE;
      ctx.fillRect(Lx, y - 4, R - Lx, 1);
    }
    y += ROW;
  }
  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = "#aaa";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(Lx, y - 8);
  ctx.lineTo(R, y - 8);
  ctx.stroke();
  ctx.setLineDash([]);
  y += 14;
  text(ctx, "한 달 합계", Lx, y, RECEIPT(11), "#444");
  text(ctx, d.masked ? "●●,●●●원" : `${n(d.total)}원`, R, y, RECEIPT(15), "#444", "right");
  y += 22;
  text(ctx, "1년이면", Lx, y, RECEIPT(11), "#777");
  text(ctx, d.masked ? "●●●,●●●원" : `${n(d.total * 12)}원`, R, y, RECEIPT(11), "#777", "right");
  y += 20;

  // 도장: 1년 금액을 치킨으로(2만3천원 기준), 그보다 적으면 커피(4,500원)
  const year = d.total * 12;
  const chick = Math.floor(year / 23000);
  // 간격이 좁으면 도장을 영수증 오른쪽 위 바깥으로 비키고 치킨은 뺌(금액·불꽃과 안 겹치게)
  const tight = gap < 90;
  const sy = ry + rh - STAMP_UP - (tight ? 70 : 0);
  ctx.save();
  ctx.translate(STAMP_X + (tight ? 24 : 0), sy + 20);
  ctx.rotate(-0.14);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(-32, -20, 64, 40);
  rect(ctx, -32, -20, 64, 40, { c: RED, w: 2.6 });
  text(ctx, "1년이면", 0, -3, SANS(11, 600), RED, "center");
  text(ctx, chick ? `치킨 ${chick}마리` : `커피 ${Math.floor(year / 4500)}잔`, 0, 12, SANS(11, 600), RED, "center");
  ctx.restore();
  if (chick && !tight) chicken(ctx, STAMP_X - 16, sy + 64);

  // 멀티탭
  const tx = rx + TAP_X, ty = ry + rh - 20 + gap, tw = rw;
  rect(ctx, tx, ty, tw, 54);
  const cw = (tw - 20) / 4;
  for (let i = 0; i < 4; i++) {
    const cx = tx + 10 + cw * i + cw / 2;
    rect(ctx, cx - 17, ty + 9, 34, 36, { w: 1.8 });
    const p = d.plugs[i];
    if (i === 3 && d.extra) {
      text(ctx, `+${d.extra + 1}`, cx, ty + 33, SANS(13, 700), "#888", "center");
      continue;
    }
    if (!p) continue;
    scrib(ctx, cx - 12, ty + 13, 24, 26, p.fill);
    text(ctx, p.mark, cx, ty + 33, SANS(12, 800), p.ink, "center");
    ctx.beginPath();
    ctx.arc(cx, ty - 7, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = "#e8873a";
    ctx.fill();
  }
  line(ctx, [[tx, ty + 30], [tx - 22, ty + 34], [tx - 30, ty + 60], [tx - 12, ty + 84]]);
  // 불꽃: 문어발 단계 - 1개
  for (let k = 0; k < d.step - 1; k++) flame(ctx, tx + tw * (0.2 + 0.3 * k), ty - 12);
  if (d.rolled) {
    const [ux, uy] = [tx + tw - 14, ty + 74];
    scrib(ctx, ux - 11, uy - 11, 22, 22, d.rolled);
    line(ctx, [[ux + 11, uy], [ux + 40, uy + 8], [ux + 70, uy - 2]], { w: 1.6 });
  }

  const titleY = ty + TAP_H + TITLE_GAP;
  text(ctx, `${d.title},`, CARD_W / 2, titleY, SANS(21, 500), TITLE, "center");
  text(ctx, `문어발 ${d.step}단계예요`, CARD_W / 2, titleY + LINE_H, SANS(21, 500), TITLE, "center");
  text(ctx, "구독오프: 안 쓰는 구독, 플러그 뽑듯 해지", CARD_W / 2, FOOT_Y + (f > 1 ? CARD_H * (f - 1) : 0), SANS(10, 400), "#aaa", "center");
  ctx.restore();
}

// 서비스 색 → 크레용 색. 너무 어둡거나 흰 바탕이면 글자색(브랜드 색)을 칠함
export function crayon(bg: string, fg: string) {
  const lum = (h: string) => {
    const m = h.replace("#", "").match(/../g);
    if (!m) return 0.5;
    const [r, g, b] = m.map((x) => parseInt(x, 16) / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  // 검은 바탕이면 브랜드 글자색, 그것도 흑백이면 연필 회색
  const pick = lum(bg) < 0.15 || lum(bg) > 0.9 ? fg : bg;
  const fill = lum(pick) < 0.15 || lum(pick) > 0.9 ? "#6b6b6b" : pick;
  return { fill, ink: lum(fill) > 0.6 ? "#333" : "#fff" };
}
