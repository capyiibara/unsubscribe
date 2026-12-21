---
version: alpha
name: 구독오프
description: 안 쓰는 구독을 멀티탭에서 뽑듯 해지 화면으로 바로 보내는 모바일 웹. 뼈대는 shadcn/ui, 값은 이 파일, 코드는 web/app/globals.css.
colors:
  primary: "#0057ff"
  primary-strong: "#0036a3"
  primary-soft: "#eef4ff"
  on-primary: "#ffffff"
  secondary: "#ff9f1a"
  secondary-soft: "#ffe8c4"
  secondary-ink: "#9a5200"
  on-secondary: "#1d1f24"
  paper-accent: "#0057ff"
  warn: "#b54708"
  light:
    background: "#ffffff"
    foreground: "#15171c"
    soft: "#5c6370"
    line: "#e7e8ec"
    chip: "#f3f4f6"
  dark:
    background: "#111214"
    foreground: "#f3f4f6"
    soft: "#a3a9b5"
    line: "#2a2d33"
    chip: "#1d1f24"
    primary: "#4d8bff"
    on-primary: "#0b0c0e"
    warn: "#ffb27a"
typography:
  hero:
    fontFamily: Pretendard
    fontSize: 44px
    fontWeight: 900
    lineHeight: 1.05
  sheet-title:
    fontFamily: Pretendard
    fontSize: 24px
    fontWeight: 800
    lineHeight: 1.25
  section:
    fontFamily: Pretendard
    fontSize: 20px
    fontWeight: 800
    lineHeight: 1.3
  body-strong:
    fontFamily: Pretendard
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.5
  body:
    fontFamily: Pretendard
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Pretendard
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.5
  caption:
    fontFamily: Pretendard
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  micro:
    fontFamily: Pretendard
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.5
  receipt-lg:
    fontFamily: Galmuri11
    fontSize: 24px
    fontWeight: 400
  receipt-sm:
    fontFamily: Galmuri11
    fontSize: 12px
    fontWeight: 400
rounded:
  field: 12px
  tile: 14px
  btn: 16px
  sheet: 24px
  chip: 999px
spacing:
  "1": 4px
  "2": 8px
  "3": 12px
  "4": 16px
  "5": 20px
  "6": 24px
  "8": 32px
  "10": 40px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.btn}"
    typography: "{typography.body}"
    height: 52px
  chip-value-selected:
    backgroundColor: "{colors.light.foreground}"
    textColor: "{colors.light.background}"
    rounded: "{rounded.chip}"
    height: 40px
  chip-action:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.light.foreground}"
    rounded: "{rounded.tile}"
    height: 44px
  bar-disabled:
    backgroundColor: "{colors.light.chip}"
    textColor: "{colors.light.soft}"
    rounded: "{rounded.btn}"
  sheet:
    backgroundColor: "{colors.light.background}"
    rounded: "{rounded.sheet}"
---

# 구독오프 디자인 시스템

값은 이 파일이 원본이고 `web/app/globals.css`에 그대로 옮겨 둔다. 실제 컴포넌트 예시는 `web/stories/*.examples.tsx`(스토리북 형식)에 있고 로컬 `/design-system`에서 본다. 피그마 "구독오프 디자인 시스템" 파일의 변수 이름은 코드 이름(`--brand` 등)과 같다.

## Overview

뼈대는 당근 SEED식 2단 토큰(기본 색 단계 → 쓰임새 토큰). 손맛은 토스식(큰 금액, 바텀시트, 화면 아래 버튼 하나). 얼굴은 구독오프의 멀티탭·영수증.
컴포넌트는 shadcn/ui(base-nova)를 깔고 색만 구독오프 토큰으로 연결한다(`--primary` → `--brand`). 화면 코드는 쓰임새 토큰만 쓴다.

## Colors

- **주 색 (primary, 코드 `--brand`):** 일렉트릭 블루. 행동에만 쓴다(주 버튼, 고른 결제처 칩).
- **보조 색 (secondary, 코드 `--sub`):** 멀티탭 LED 주황. 나에 대한 숫자·칭호에만, "칠"로 쓴다. 흰 바탕 위 글자로 쓰면 대비 2.2:1이라 글자는 `--on-sub`. 예외: 영수증 "내 구독 N" 숫자(16px 굵게).
- **영수증 강조 (paper-accent, 코드 `--brand-paper`):** 영수증은 다크 모드에서도 흰 종이라 모드와 상관없이 같은 파랑.
- **바탕·글자 (light/dark):** background, foreground(Tailwind `text-ink`), soft(보조 글), line(구분선), chip(비활성 바, 닫기 버튼).
- **주의 (warn):** 주의 글, 마지막 단계. shadcn의 destructive도 이 색을 쓴다.
- 코드 이름 대응: primary-strong=`--brand-strong`, primary-soft=`--brand-soft`, on-primary=`--on-brand`, secondary-soft=`--sub-soft`, secondary-ink=`--sub-ink`, on-secondary=`--on-sub`. 멀티탭 은유 색(알루미늄, LED)은 `web/components/alt/MultitapV2.module.css`에 따로 있다.

## Typography

- 본문·숫자 모두 Pretendard. 숫자는 굵기로 위계를 주고 항상 `tabular-nums`.
- 크기 토큰은 Tailwind `text-micro`~`text-hero`. 새 크기를 만들면 `web/lib/utils.ts`의 cn 설정에도 넣는다(안 넣으면 `text-label` 같은 크기가 글자색을 지운다).
- 영수증 안 글자는 전부 갈무리11 도트(`var(--font-receipt)`), 12px·24px로만 써야 또렷하다. 웹폰트는 지금 jsDelivr CDN, 출시 전 self-host로 옮긴다.

## Layout

4의 배수만 쓴다. 화면 좌우 20, 섹션 사이 32, 제목과 내용 사이 12, 칩 사이 8, 아이콘 목록 줄 사이 16. 화면 폭은 최대 430px. 멀티탭에 새긴 모델명(TAP-1, 8~10px)은 장식이라 예외.

## Shapes

값 고르기 칩 `rounded-chip`(완전 둥글게) · 입력칸 `rounded-field` 12 · 결제처 칩·직접 입력 `rounded-xl` 14(tile) · 버튼 `rounded-btn` 16 · 시트 위 `rounded-t-sheet` 24. shadcn 버튼·입력칸도 이 값을 쓴다. shadcn의 `--radius`(10)는 다른 화면의 `rounded-xl` 등이 쓰고 있어 그대로 둔다.
손그림은 영수증과 공유 카드에만: 연필 윤곽(위는 뜯긴 지그재그), 연필 물결 구분선, 총액 아래 블루 크레용 밑줄, 문어발 단계 도장. 멀티탭·버튼·시트는 반듯하게.

## Voice & Content Strategy

버튼은 도착지를 말한다("넷플릭스 해지 화면으로 가기"). 문어발 단계(한 달 구독료): 2만 미만 1단계 · 5만 미만 2단계 · 10만 미만 3단계 · 10만 이상 4단계. 칭호 20개와 규칙은 `web/lib/persona.ts` 한 곳에서.

## Components

예시와 상태는 `web/stories/`가 원본이다.

- **값 고르기 칩 (chip-value-selected):** 요금제처럼 값을 고르면 검정 채움.
- **다음 행동 칩 (chip-action):** 결제처처럼 다음 행동을 고르면 브랜드 테두리 + `bg-brand-soft`. 해지 버튼이 여럿인 건(기기·통신사) 우열 없이 같은 모양, 짧으면 한 줄, 길면 세로로 쌓는다.
- **주 버튼 (button-primary):** 높이 52, 본문 크기 아주 굵게. 한 화면에 하나, 시트 아래에 붙인다.
- **비활성 바 (bar-disabled):** 아직 누를 수 없을 때 `bg-chip` + 다음에 일어날 일("결제한 곳을 고르면 해지 화면으로 연결돼요").
- **바텀시트 (sheet):** 위는 계산("얼마 내고 있어요?"), 구분선 아래는 해지("해지하러 가기").
- **안내 줄:** 꽂으면 "○○ 꽂았어요 · 월 금액 · 해지하러 가기", 빼면 "뺐어요 · 되돌리기" (`web/components/Toasts.tsx`).
- **금액 표시:** 큰 숫자 하나 + 보조 줄 하나(1년 금액).

## Do's and Don'ts

- 화면 코드는 쓰임새 토큰만 쓴다. `#0057ff`처럼 값을 직접 쓰지 않는다.
- 주 색(파랑)은 행동에만, 보조 색(주황)은 나에 대한 숫자·칭호에만 쓴다.
- 주 버튼은 한 화면에 하나만 둔다.
- 새로 만드는 화면에서는 shadcn 컴포넌트를 className으로 덮어쓰지 않고 `components/ui`에 variant를 더한다.
- 값을 바꾸면 이 파일 → globals.css → 피그마 변수 순서로 고치고, 커밋 메시지를 `design:`으로 시작한다.
