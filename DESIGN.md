---
name: 구독오프
colors:
  primary: "#0057FF"
  primary-strong: "#0036A3"
  primary-soft: "#EEF4FF"
  on-primary: "#FFFFFF"
  secondary: "#FF9F1A"
  on-secondary: "#1D1F24"
  neutral: "#FFFFFF"
  text: "#15171C"
  text-soft: "#5C6370"
  line: "#E7E8EC"
  chip: "#F3F4F6"
  warn: "#B54708"
  toast: "#15171C"
  on-toast: "#FFFFFF"
typography:
  hero:
    fontFamily: Pretendard
    fontSize: 2.75rem
    fontWeight: 900
    lineHeight: 1.05
  sheet-title:
    fontFamily: Pretendard
    fontSize: 1.5rem
    fontWeight: 800
    lineHeight: 1.25
  section:
    fontFamily: Pretendard
    fontSize: 1.25rem
    fontWeight: 800
    lineHeight: 1.3
  body-strong:
    fontFamily: Pretendard
    fontSize: 1.0625rem
    fontWeight: 700
    lineHeight: 1.5
  body-md:
    fontFamily: Pretendard
    fontSize: 0.9375rem
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Pretendard
    fontSize: 0.875rem
    fontWeight: 600
    lineHeight: 1.5
  caption:
    fontFamily: Pretendard
    fontSize: 0.8125rem
    fontWeight: 400
    lineHeight: 1.5
  micro:
    fontFamily: Pretendard
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.5
  receipt-lg:
    fontFamily: Galmuri11
    fontSize: 1.5rem
    fontWeight: 400
  receipt-sm:
    fontFamily: Galmuri11
    fontSize: 0.75rem
    fontWeight: 400
rounded:
  sm: 6px
  md: 12px
  tile: 14px
  xl: 18px
  sheet: 24px
  full: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  3xl: 32px
  4xl: 40px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 16px
    height: 52px
  bar-disabled:
    backgroundColor: "{colors.chip}"
    textColor: "{colors.text-soft}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 12px
    height: 52px
  button-primary-pressed:
    backgroundColor: "{colors.primary-strong}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 52px
  button-secondary:
    backgroundColor: "{colors.chip}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: 48px
  chip-value:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: 16px
    height: 40px
  chip-value-selected:
    backgroundColor: "{colors.text}"
    textColor: "{colors.neutral}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: 16px
    height: 40px
  chip-action-selected:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.text}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 16px
    height: 44px
  divider:
    backgroundColor: "{colors.line}"
    height: 1px
  text-warn:
    textColor: "{colors.warn}"
    typography: "{typography.caption}"
  input:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: 12px
    height: 48px
  toast:
    backgroundColor: "{colors.toast}"
    textColor: "{colors.on-toast}"
    typography: "{typography.label}"
    rounded: "{rounded.xl}"
    padding: 12px
  sheet:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.text}"
    rounded: "{rounded.sheet}"
    padding: 20px
  badge-count:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.on-secondary}"
    typography: "{typography.micro}"
    rounded: "{rounded.full}"
---

## Overview

구독오프는 안 쓰는 구독을 멀티탭에서 플러그 뽑듯 정리하고, 결제한 곳의 해지 화면으로 바로 보내 주는 모바일 웹이다. 해지하러 온 사람도, 귀여운 멀티탭·영수증을 보고 "나 한 달에 얼마 쓰지?"가 궁금해 들어온 사람도 같은 화면을 쓴다.

- 뼈대는 쓰임새 토큰(이 파일) → 컴포넌트. 손맛은 큰 금액, 바텀시트, 화면 아래 버튼 하나. 얼굴은 멀티탭과 손그림 영수증.
- 컴포넌트는 shadcn/ui(base-nova)를 깔고 색·모서리만 이 토큰으로 연결한다(`--primary` → `--brand`).
- 값은 이 파일이 원본이고 `web/app/globals.css`에 옮긴다. 실제 컴포넌트 예시는 `web/stories/*.stories.tsx`, 로컬 `/design-system`에서 본다. 피그마 "구독오프 디자인 시스템"도 같은 값이다.

## Colors

- **Primary (#0057FF, 코드 `--brand`):** 일렉트릭 블루. 행동에만 쓴다: 주 버튼, 고른 결제처 칩, 입력 포커스. 눌림은 primary-strong, 연한 바탕은 primary-soft.
- **Secondary (#FF9F1A, 코드 `--sub`):** 멀티탭 LED 주황. 나에 대한 숫자·칭호에만, 면을 칠할 때만 쓴다. 흰 바탕 위 글자로 쓰면 대비 2.2:1이라 그 위 글자는 on-secondary. 예외: 영수증 "내 구독 N" 숫자(16px 굵게).
- **Neutral (#FFFFFF, 코드 `--background`) / Text (#15171C, 코드 `--foreground`, Tailwind `text-ink`):** 바탕과 본문. 보조 글은 text-soft(`--soft`), 구분선은 line, 비활성 바·닫기 버튼은 chip.
- **Warn (#B54708):** 주의 글, 해지 마지막 단계. shadcn destructive도 이 색.
- **Toast (#15171C):** 안내 줄 카드. 모드와 상관없이 같은 검정.
- **다크 모드:** 같은 이름의 값이 바뀐다(background #111214, foreground #F3F4F6, soft #A3A9B5, line #2A2D33, chip #1D1F24, brand #4D8BFF, on-brand #0B0C0E, warn #FFB27A). 영수증은 다크에서도 흰 종이라 강조 파랑은 `--brand-paper`(#0057FF) 고정.
- 멀티탭 은유 색(알루미늄, LED)은 `web/components/alt/MultitapV2.module.css`에만 있다.

## Typography

- 아이콘은 Lucide 하나, 선 굵기 2.5로 통일.

- 본문·숫자 모두 Pretendard. 숫자는 굵기로 위계를 주고 항상 `tabular-nums`. 큰 금액은 hero(44px, 900) 하나만.
- 크기 토큰은 Tailwind `text-micro`~`text-hero`(body-md = `text-body`). 새 크기를 만들면 `web/lib/utils.ts`의 cn 설정에도 넣는다. 안 넣으면 `text-label` 같은 크기 클래스가 글자색을 지운다.
- 영수증 안 글자는 전부 갈무리11 도트(`var(--font-receipt)`), 12px·24px로만 써야 또렷하다. 지금 jsDelivr CDN, 출시 전 self-host.

## Layout

- 4의 배수만 쓴다. 화면 좌우 20(xl), 섹션 사이 32(3xl), 제목과 내용 사이 12(md), 칩 사이 8(sm), 아이콘 목록 줄 사이 16(lg).
- 화면 폭은 최대 430px, 가운데 정렬. 주 버튼은 시트 아래에 붙여 고정한다.
- 멀티탭에 새긴 모델명(TAP-1, 8~10px)은 장식이라 예외.

## Elevation & Depth

그림자는 "떠 있는 것"에만 쓰고, 화면 안 카드·칩은 그림자 대신 line 테두리로 구분한다.

- **안내 줄(toast):** `0 8px 24px rgb(0 0 0 / 0.25)` + 흰 10% 테두리. 화면 아래에 떠 있음.
- **의견 묻기 모달:** `0 12px 32px rgb(0 0 0 / 0.35)`. 가운데 모달.
- **바텀시트:** 그림자 없이 뒤를 `black / 45%` 막으로 덮는다.
- **멀티탭·플러그:** 실물 느낌을 위한 은유 그림자(위 1px 흰 하이라이트 + 아래 짧은 그림자)는 `MultitapV2.module.css` 안에서만. 가장 좁은 폭 320px까지 깨지지 않아야 함: 359px 이하에서는 영수증 좌우 여백 14px, 콘센트 묶음(콘센트+스위치) 0.88배로 3칸이 상자 안에 들어감. 크기를 바꾸면 320·360·390px에서 다시 잼.
- 공유 카드 미리보기만 `shadow-md`.

## Shapes

- 누르거나 입력하는 네모는 전부 md 12(당근 SEED 큰 버튼과 같음): 버튼 `rounded-btn`, 결제처 칩·나눠 내기 칩·입력칸 `rounded-field`. 값 고르기 칩만 full(`rounded-chip`). 안내 줄·안내 상자 xl 18(`rounded-2xl`), 선반·멀티탭 아이콘 칸과 작은 안내 tile 14(`rounded-xl`), 시트 위 sheet 24(`rounded-t-sheet`).
- shadcn 버튼·입력칸도 이 값을 쓴다. shadcn `--radius`(10)는 다른 화면이 쓰고 있어 그대로 둔다.
- 손그림은 영수증과 공유 카드에만: 연필 윤곽(위는 뜯긴 지그재그), 연필 물결 구분선, 총액 아래 블루 크레용 밑줄, 문어발 단계 도장. 멀티탭·버튼·시트는 반듯하게.

## Components

예시와 상태는 `web/stories/`가 원본이고 `/design-system`에서 본다.

- **주 버튼 (button-primary / button-primary-pressed):** 높이 52, 모서리 12, 본문 크기 아주 굵게, 누르는 순간 primary-strong. 도착지를 말한다("넷플릭스 해지 화면으로 가기"). 한 화면에 하나.
- **비활성 바 (bar-disabled):** 아직 누를 수 없을 때 버튼 자리에. 다음에 일어날 일을 말한다("결제한 곳을 고르면 해지 화면으로 연결돼요").
- **보조 버튼 (button-secondary):** "멀티탭에서 빼기"처럼 해지와 다른 행동.
- **값 고르기 칩 (chip-value / chip-value-selected):** 요금제처럼 값을 고름. 고르면 검정 채움. 요금 칩 순서는 요금제들 → "친구랑 나눠 내요 1/n"(함께 쓰는 요금제가 있을 때만) → "혜택·무료 체험 0원"(무료 기간·통신사 요금제·다른 구독에 포함, 칩 하나로 묶음) → "직접 입력". "잘 모르겠어요"·"혼자"는 두지 않는다(혼자 = 요금제 칩과 같음). 요금제 시트와 해지 시트는 같은 부품 `web/components/PayPicker.tsx`를 써서 서비스마다 칩이 늘 같다. 다른 점은 버튼 글자(꽂기/바꾸기)와, 해지 시트는 지금 고른 값이 눌려 있고 나눠 내기·직접 입력으로 고른 값이면 그 상자를 펼친 채 연다는 것뿐. **눌림 규칙(모든 서비스 공통):** 칩을 누르면 그 칩이 바로 검정 채움으로 남고, 같은 줄의 다른 칩은 풀린다. 나눠 내기 상자 안의 요금제 칩·인원 칸(N명)도 같은 검정 채움. 눌림은 PayPicker가 직접 기억한다(부모가 넘기는 금액에서 되짚지 않음: 그러면 요금제 가격과 같은 금액일 때 등 서비스마다 눌림이 달라짐). 누르는 동안만 바뀌는 active 모양은 쓰지 않는다. 요금제 시트(꽂을 때)는 고르면 시트가 닫히며 꽂히므로, 눌린 칩을 0.25초 보여 준 뒤 꽂는다(그동안 다시 눌러도 무시).
- **다음 행동 칩 (chip-action-selected):** 결제처처럼 다음 행동을 고름. 고르면 primary 1.5px 테두리 + primary-soft, 모서리 12. 해지 버튼이 여럿이면(기기·통신사) 우열 없이 같은 모양, 짧으면 한 줄 3칸, 길면 세로로.
- **구분선 (divider):** 1px line. 칩·시트 손잡이 테두리도 같은 색.
- **경고 문구 (text-warn):** 경로가 오래됨, 해지 마지막 단계 번호, 아낀 돈 문구.
- **입력칸 (input):** "직접 입력" 금액. 포커스 시 테두리가 text 색.
- **안내 줄 (toast):** 꽂으면 "○○ 꽂았어요 · 월 금액 · 해지하러 가기", 빼면 "뺐어요 · 되돌리기". 꽂기 안내 줄은 5초(토스 TDS 버튼 있는 토스트 기준), 누르고 있거나 포커스가 있는 동안 멈춤(당근 SEED). `web/components/Toasts.tsx`.
- **말풍선 (tip):** 멀티탭 첫 스위치 위 "누르면 해지하러 가요". 시간으로 끄지 않고 스위치를 처음 누를 때까지 띄운다. 안내 줄이 떠 있는 동안은 숨긴다(한 번에 해지 안내는 하나).
- **바텀시트 (sheet):** 머리(아이콘 52 · 이름 sheet-title · 월/1년 금액 · 닫기 44), 위는 계산("얼마 내고 있어요?"), 구분선 아래는 해지("해지하러 가기").
- **선반 격자 (shelf-grid):** 4칸 고정, 가로 간격 xs 4px·세로 간격 lg 16px로 모든 카테고리가 같음. 이름 칸은 한 줄이어도 늘 두 줄 자리를 잡아(`min-h-[2lh] line-clamp-2`) 줄 높이가 어디서나 같음. 이름은 폭 320px(칸 67px)에서 두 줄 안에 들어와야 하고, 넘으면 services.json에 선반용 `short`(예: 이모티콘 플러스, Switch Online)를 둠. 누를 때 읽어 주는 이름(`aria-label`)·시트·영수증은 늘 원래 이름. `web/components/Shelf.tsx`.
- **해지 순서 아래 (cancel-steps):** 순서 목록 아래엔 주황 안내만 둔다(웹에서만·앱에서만 되는 경우, 앱 안 브라우저 안내, 확인한 지 60일 넘은 경고). 출처·확인일·해지 시점 문장·"바로 가는 링크는 없어요" 줄은 사용자에게 보이지 않는다(services.json에는 기록용으로 남김).
- **해지 시트 아래 (cancel-sheet footer):** 해지하러 가는 버튼이 하나라도 있으면 그 아래에 늘 "해지 끝냈어요" 체크(결제처를 골랐든, "어디서 했는지 모르겠어요"든, 검색 버튼이든). 버튼 위 안내 상자는 내가 내는 돈으로 고름: 0원 = "0원으로 쓰고 있다면" 세 줄(무료 체험: 끝나기 전에 해지 / 통신사 요금제: 통신사에서 해지 / 다른 구독에 포함: 그 구독을 해지). 0원이어도 결제처·해지 버튼은 숨기지 않는다(무료 체험은 해지하러 가야 함), 0원보다 크고 정가보다 적음 = "나눠 내고 있다면". "어디서 했는지 모르겠어요"는 결제처가 둘 이상일 때만 두고, 누르면 이 기기 스토어 중 그 서비스가 받는 곳만 보여 준다(기기 스토어를 안 받는 서비스면 "바로 결제"로 봄: 안드로이드의 넷플릭스·아이폰의 스포티파이). 0원 체크 옆 글은 "영수증에 혜택, 0원이라고 표시돼요", 체크하면 "월 0원 아꼈어요" 대신 "영수증에서 뺐어요". `web/components/CancelSheet.tsx`.
- **요금제 시트 (plan-sheet):** 선반에서 서비스를 누르면 늘(요금제가 하나여도: 혜택·무료 체험 0원·직접 입력 때문에) 뜨는 작은 시트. 칩을 누르는 순간 그 요금으로 꽂히고 닫힘(다음 버튼 없음). 닫으면 안 꽂힘. 함께 쓰는 요금제(share 2명 이상)가 있으면 "친구랑 나눠 내요 1/n" 칩: 누르면 파란 테 상자 "몇 명이서 나눠 내요?"(요금제가 둘 이상이면 요금제 칩, 기본은 인원 많은 쪽·같으면 비싼 쪽) + 2명~최대 인원 칩(rounded-field, 이름 위·금액 아래), 누르는 순간 요금÷명으로 꽂힘. 아래 회색 안내 "요금제를 누르면 영수증에 정확한 금액이 남아요" + 작은 링크 "바로 해지하러 가기 →"(막지 않고 기본 요금으로 꽂은 뒤 해지 시트). `web/components/PlanSheet.tsx`.
- **영수증 공유 시트 저장 (share-save):** "이미지 저장"은 사진첩으로. 아이폰은 버튼 하나 "이미지 저장·공유하기"(공유 창 맨 위 "이미지 저장" = 사진 앱, 아래 작은 안내 한 줄), 안드로이드·PC는 "이미지 저장"·"공유하기" 두 개. 안드로이드는 다운로드(갤러리·구글 포토 Download 앨범), 앱 안 브라우저·공유 창이 없으면 미리보기 아래 주황 안내 "이미지를 길게 눌러 '사진 앱에 저장'…". 그래서 미리보기는 캔버스가 아니라 <img>(길게 눌러 저장 가능).
- **영수증 / 공유 카드:** 갈무리 글꼴 + 손그림. 줄·금액 기준은 화면 영수증과 공유 카드가 항상 같다. 0원(혜택·무료 체험)은 금액 자리에 "혜택, 0원"(멀티탭·화면 영수증·공유 카드 같이). 문어발 단계(한 달 구독료): 2만 미만 1 · 5만 미만 2 · 10만 미만 3 · 10만 이상 4. 칭호 규칙은 `web/lib/persona.ts`. 화면 영수증 칭호 줄은 자리가 모자라면 띄어쓰기에서만 고르게 두 줄로(귀가 두 개라 / 음악 앱도 두 개, 문어발 / 2단계), 형광펜은 줄마다. 칭호 20개를 두 폭(좁은 폰 320·보통 폰 393, 영수증 글 폭 180·213px)으로 본 모습은 디자인 시스템 "영수증 칭호"(`web/stories/ReceiptTitle.stories.tsx`, 부품 `Who`). 칭호를 더하거나 바꾸면 거기서 줄바꿈을 확인한다.

## Do's and Don'ts

- Do: 화면 코드는 토큰 클래스만 쓴다(`bg-brand`, `text-soft`). Don't: `#0057ff`처럼 값을 직접 쓰지 않는다.
- Do: 파랑은 행동에만, 주황은 나에 대한 숫자·칭호에만. Don't: 주황을 흰 바탕 글자색으로 쓰지 않는다.
- Do: 주 버튼은 한 화면에 하나. Don't: 해지 버튼 여러 개에 우열을 주지 않는다.
- Do: shadcn 모양을 바꿀 땐 `components/ui`에 variant를 더한다. Don't: 화면에서 className으로 덮어쓰지 않는다.
- Do: 버튼은 도착지를 말한다. Don't: "확인", "다음" 같은 말만 쓰지 않는다.
- Do: 해지로 가는 길은 항상 열어 둔다. 필요한 정보는 이유를 먼저 알리고 부탁한다. Don't: "먼저 ○○하세요"로 해지 길을 막지 않는다(강제 행동 다크패턴).
- Do: 한 화면에 해지 안내는 하나만 보인다. Don't: 안내 줄과 말풍선이 같은 순간에 같이 뜨게 하지 않는다.
- Do: 값은 이 파일에서만 바꾸고 lint → globals.css → Storybook → 피그마 → 커밋 순서로 옮긴다(`/design-change`). Don't: 코드나 피그마에서 먼저 값을 바꾸지 않는다.
