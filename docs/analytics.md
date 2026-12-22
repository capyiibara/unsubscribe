# 구독오프 출시 직후 데이터 운영 (Claude용 기준 문서)

사람용 문서(Google Doc, 변경 기록 포함): https://docs.google.com/document/d/1DC-JePhgLtmHg8yOKkj-Nw3oHW6av9EIOjYIZV2r_X8/edit
운영 문서 바로가기(Google Doc, 새 문서 생기면 새 판): https://docs.google.com/document/d/1c01ZBmhobrUsO768o1gU1klfjDEPe_kTxzDkO6dgkMY/edit
출처: 우디디자인랩 「데이터 분석 기초 16가지」 2~10쪽 (스프린트 8기 자료, 외부 공유 금지 → 원문 프롬프트를 공개 페이지·저장소 밖으로 옮기지 말 것)
마지막 갱신: 2026-12-20

## 이 문서를 쓰는 법 (Claude)
- 이벤트·지표·차트를 바꾸기 전에 이 문서를 먼저 읽는다. 바꾸면 이 문서와 Google Doc의 '변경 기록'을 같이 고친다(Doc은 커넥터로 못 고치므로 새 판을 만들거나 사용자에게 붙여넣을 줄을 준다).
- 이벤트 이름의 진실은 코드(`grep -rn 'track("' web/components web/lib`)다. 이 문서와 다르면 코드 기준으로 이 문서를 고친다.
- 숫자 규칙: 지어내지 않기 / 계산값과 추측 나누기 / 개인정보(feedback text 안의 연락처 등) 빼기 / 20명 미만 그룹은 "N명 중 M명".
- 샘플 데이터(분석실 users_sample.json, seed 7)는 코드 시험용. 포트폴리오·보고에 실제 값처럼 쓰지 않는다.
- Amplitude Secret Key·Export API 사용 금지. 계산은 Amplitude 차트(MCP `query_amplitude_data`)로, 해석은 Claude로. 원본 줄 단위 CSV가 꼭 필요하면 사용자에게 차트 CSV 내보내기를 부탁한다.

## 고정값
- Amplitude: project 917754 (US), 대시보드 "구독오프 출시 직후 지표 대시보드 (MVP)" rob5cl44
- 저장 차트(이름 형식: `분석 이름 (C번호) · 무엇을 어떻게`): 핵심 지표 추세 C3 fx6zvscj, 메인 퍼널 C1 q5ktgtzm, 서비스별 막힘 C5 ik691fyx, 피드백 C6 79p82h22, 유입·기기별 퍼널 C7 qm50yk2r, 첫 가치 도달 시간 C8 vu3zzqb3, 구경형 C8b hoq822u6, 공유 퍼널 C2 cpgx5t6k(마지막 단계 = saved 또는 shared 묶음), 결제처별 해지 경로 C4 dtd65ho3, 다시 오는 사람 C10 vx36lcqx
- 이름 없던 옛 차트(3xn2s0cr, nd46r3bq, 9dgvr8w1, m9cdok1n, dod9yxzd, 066lmx21, c2iyv6q1)는 대시보드에서 떼어 냄. MCP엔 차트 이름 변경·삭제 도구가 없어 새 이름으로 다시 저장하는 방식을 씀
- 내부 기록 빼기: 사용자 속성 `gp:initial_utm_source is not internal_test` + 차트 기간을 스레드 공개일부터. (코드로 기기 제외하는 안은 2026-12-20 사용자가 거절)
- 로컬 dev(localhost:3100)도 .env.local 키로 실제 프로젝트에 보낸다 → 로컬 테스트는 `?utm_source=internal_test`로 처음 진입.
- 사람 = Device ID (로그인 없음, 폰·PC는 2명).
- 스레드 공개일: 미정 (정해지면 여기와 Doc에 적고 Amplitude Annotation).

## 데이터 한 줄 (3쪽 → 우리 서비스)
누가 = Device ID, 무엇을 = 아래 이벤트, 언제 = event_time. 세션은 Amplitude 기본(30분 무활동이면 끊김). "가입"이 없으므로 시작점은 `landing_viewed`.

## 이벤트 사전 (코드 기준 2026-12-20)
| 이벤트 | 속성 | 역할 |
|---|---|---|
| landing_viewed | utm_source, service_id | 시작점 |
| subscription_toggled | service_id, on, total_monthly_krw | 선행 (on=true만 '꽂기') |
| subscription_removed | service_id, was_cancelled | 참고 |
| cancel_guide_opened | service_id, from | 보조1 |
| payment_channel_selected | service_id, channel | 결제처 분기 |
| plan_sheet_opened / plan_picked / plan_sheet_dismissed | service_id / plan_index, how(plan·benefit·input), amount | 꽂을 때 요금제 고르기(시안 A): 연 사람 중 고른 비율, 잘 모르겠어요 비율, 닫고 안 꽂은 비율 |
| my_payment_opened / my_payment_set | service_id / how, amount, full | 기능 사용률 |
| **cancel_link_clicked** | service_id, channel, where, mobile, in_app, saved_monthly_krw | **North Star** |
| cancel_done_checked | service_id, channel, saved_monthly_krw | 후행(자가 체크라 과소) |
| share_card_opened | step | 공유 퍼널 |
| share_card_saved / share_card_shared | step, masked | 보조3 |
| selection_reset | selected_count, cancelled_count | 기능 사용률 |
| feedback_shown / feedback_answered / feedback_dismissed | where, service_id / answer, text | 정성 (03) |
자동 수집: [Amplitude] Page Viewed, 세션, initial_utm_source, referrer, Device Type. 클릭 자동 수집은 끔.

## 출시 직후 5가지 (4~10쪽 적용)
| # | 분석 | 우리 기준 | 데이터 | 어디서 계산 | 상태 |
|---|---|---|---|---|---|
| 01 | 핵심 지표 | NS = cancel_link_clicked 사람 수. 보조1 안내 연 비율, 보조2 안내→해지화면 비율(서비스별), 보조3 영수증 저장·공유. 선행 꽂기, 후행 끝냈어요 | Amplitude | C3, C1 | 정함 (2026-12-20 프롬프트로 재확인) |
| 02 | 사용성 테스트 | 과제 3개(T1 합계 말하기, T2 앱스토어 결제 넷플릭스 해지 화면까지, T3 영수증 저장), 5명, 성공·초·멈춘 곳 | 시트 | Claude | 시트 미작성 |
| 03 | 피드백 분류 | feedback_answered.text + 스레드 댓글·DM. 한 글에 불편 2개면 둘 다 | Amplitude 차트 CSV(text group-by) + 시트 | Claude | 데이터 없음 |
| 04 | 퍼널 | landing_viewed → subscription_toggled → cancel_guide_opened → cancel_link_clicked → cancel_done_checked, 순서대로, 1일 | Amplitude | C1, C7(유입·기기) | 차트 있음, 실사용자 0 |
| 05 | 첫 가치 도달 시간 | landing_viewed → cancel_link_clicked, 중간값 우선, 구간 1/3/10/30분. 구경형은 → share_card_opened | Amplitude Funnel Time to Convert | C8 vu3zzqb3, C8b(구경형) hoq822u6 | 대시보드에 추가함 (2026-12-20) |
단계 건너뛰기(04 주의): `?s=netflix`로 들어오면 꽂기 없이 안내가 열릴 수 있다 → 순서 퍼널에선 빠짐. 필요하면 꽂기 단계 뺀 퍼널을 따로 본다.

## 분석 돌릴 때 순서 (5칸 틀, 5쪽)
1. 알고 싶은 것 1개 + 서비스 소개 + 핵심 행동 채우기
2. 데이터 먼저 점검(열·기간·빈칸·중복, internal_test 섞임)
3. 기준 고정(위 표의 기간·순서·구간)
4. 결과: 기준 → 다시 돌릴 코드 → 표·차트 → 포폴 문장(본 것·숫자·바꾼 것) → 말할 수 없는 것
5. 사실/추측 분리, 개인정보 제외. 끝에 "채용 담당자가 물을 꼬리 질문"도 뽑기
숫자 1~2개는 Amplitude 화면과 직접 맞춰 본 뒤 포폴에 넣는다(2쪽).

## 변경 기록
- 2026-12-20 처음 작성 (v5 지표 설계 + 우디 2~10쪽 적용)
- 2026-12-20 Amplitude 대시보드에 C8(첫 화면→해지 화면)·C8b(첫 화면→영수증 공유 열기) Time to Convert 추가, 읽는 순서 메모에 6번 추가
- 2026-12-20 대시보드·차트 이름 정리(`분석 이름 (C번호) · 설명`), 차트 7개 새 이름으로 다시 저장
- 2026-12-20 대시보드에 C2·C4·C10 추가. 추가 직전 대시보드가 바깥에서 바뀌어 있었음(C1 왼쪽, C3 오른쪽 배치). 다시 읽고 그 위에 추가
- 2026-12-20 C4 검증: 실서비스에서 internal_test로 넷플릭스 → iPhone 앱스토어 → 해지 링크를 누름. payment_channel_selected·cancel_link_clicked 둘 다 channel=apple로 기록되는 것 확인
- 2026-12-20 대시보드 배치를 C1→C10 번호순으로 정렬(2열: C1·C2 / C3·C4 / C5·C6 / C7 / C8·C8b / C10). 맨 위 글상자도 번호순, 먼저 볼 것(C3→C1)은 ⭐로 표시. C4 결제처 값 뜻 적음
- 2026-12-20 대시보드 맨 위 차트 목록 아래에 '이벤트 이름 사전' 표 추가(영어 이벤트명 → 한글 뜻 → 나오는 차트)
- 2026-12-20 세션 리플레이 켬(입력칸 가림, 30일 보관). 단톡방 테스트 링크는 utm_source=kakao_group
- 2026-12-20 세션 리플레이 가림 수준 light(민감 칸만 가림). 단톡방 테스트는 utm 없이 기본 주소로 → 출시 전 테스트와 실사용자가 섞이니 기간으로 구분
- 2026-12-20 C12 a5uhw6b1 해지 안내 진입 경로(cancel_guide_opened.from: place=스위치·말풍선, toast=꽂은 직후 버튼 → cancel_link_clicked). 말풍선 항상 띄우기. A/B는 표본 부족으로 안 함
- 2026-12-20 말풍선 A/B 계획 문서: https://docs.google.com/document/d/1SgA-ab-5_uQkW0RghYwX3Be7zRmqCMPFXSA3W0SWk1k/edit (스레드 공개 전 구현 예정, 미구현)
- 2026-12-20 말풍선 항상 띄우기 코드는 배포 보류, git stash '말풍선 항상 띄우기 (A/B 전, 미배포)'에 보관. C12 차트는 그대로(현재 말풍선은 첫 4초만 뜸)
- 2026-12-20 무료 요금제 확인: 저장 차트 한도 20개(현재 18/20). 히트맵은 잠김(Growth 이상). 실험(Experiment)은 열리지만 Experiment SDK 설치 필요. 세션 리플레이·사용자 프로필·코호트는 사용 가능. 차트 메모(annotation)는 MCP 도구로 못 달아서 UI에서 직접.
- 2026-12-20 예전 Untitled chart 5개 보관(스페이스 > 보관에서 되살릴 수 있음). 대시보드 차트 11개 그대로
- 2026-12-20 순사용자 리플레이 필터: 코호트 ikx2oh7x "테스트 기기 v2"(internal_test 꼬리표·내 폰 device ID) 를 만들고, 코호트 xlk5khwo "순사용자"= New User(12/20 이후) AND 테스트 기기 v2 에 없음. 세션 리플레이 > 모든 리플레이에 "코호트 = 순사용자" 필터 저장(이름 오타 "공순유"). 망가진 코호트 sfbs5d06·z5tsa7sq 는 보관 대상
- 2026-12-21 운영자 페이지(/design-system, /hub)에서는 track()이 이벤트를 보내지 않고 콘솔에만 남김(실제 컴포넌트를 견본으로 눌러 봐도 데이터 오염 없음). 이벤트 종류·속성 변경 없음
- 2026-12-21 꽂을 때 요금제 고르기(시안 A) 로컬 적용(share-input, 미커밋·미배포): 요금제 2개 이상인 서비스를 선반에서 누르면 plan_sheet_opened → 칩 누르면 plan_picked 후 subscription_toggled(고른 요금으로 total 계산) / 닫으면 plan_sheet_dismissed(안 꽂힘). 시트의 '바로 해지하러 가기'는 기본 요금으로 꽂고 cancel_guide_opened from=plan_sheet. 퍼널 C1의 꽂기 단계 해석이 바뀌므로 배포 시점을 기록할 것
- 2026-12-22 요금제 시트를 모든 서비스로 확대(요금제 1개여도 혜택 0원·직접 입력 때문에): 꽂기마다 plan_sheet_opened가 먼저 남음. C1의 꽂기 수가 시트 닫기만큼 줄 수 있음(share-input, 미배포)
- 2026-12-22 요금제 시트 칩 변경(로컬, 미커밋): '잘 모르겠어요' 삭제, '혜택으로 구독 0원'·'직접 입력' 추가. plan_picked의 unknown → how(plan/benefit/input)+amount. 0원 = 혜택으로 보고 멀티탭·화면 영수증·공유 카드에 '혜택' 표시. 해지 시트에서 혜택 칩을 누르면 my_payment_set how=benefit
- 2026-12-22 꼭 볼 차트 3개 이름 앞에 ⭐: C3 fx6zvscj(edit bc0uriw5), C1 q5ktgtzm(edit fzjrd77e), C12 a5uhw6b1(edit t47m84ll). MCP로 이름 바꾼 편집본만 만들 수 있어 사용자가 각 링크에서 저장해야 반영. 나머지 차트는 참고용(이름 그대로)
- 2026-12-22 대시보드: 똑같은 '차트 목록' 글상자 4개 중 옛 3개 제거, 남은 1개를 전체 폭·읽는 순서(C3→C1→C12)·plan_sheet·12/22 전후 메모로 정리. 이벤트 사전에 plan_sheet_opened/plan_picked/plan_sheet_dismissed 추가, cancel_guide_opened·cancel_link_clicked에 C12 표시. 차트 11개는 중복 없음(C7=C1을 나눈 것, C5·C12=같은 2단계를 서비스/진입 경로로 나눈 것이라 유지). ⭐ 이름 3개 사용자 저장 완료
- 2026-12-22 대시보드에서 ⭐ C12를 C3·C4 줄 바로 아래(전체 폭)로 옮김. 그 아래 차트는 한 줄씩 밀림
- 2026-12-22 대시보드 rob5cl44 이벤트 사전의 plan_sheet_opened 설명 수정: '지금 배포본은 요금제 2개 이상만 · 다음 배포부터 모든 서비스'. 선반 짧은 이름(short)·aria-label 추가는 이벤트 값(service_id)을 바꾸지 않음
- 2026-12-22 배포: 요금제 시트 모든 서비스로 확대가 guudok-off.vercel.app에 반영됨(커밋 47787cd). 이 시점 이후 C1 꽂기 단계는 시트를 거침
- 2026-12-22 해지 시트: '어디서 했는지 모르겠어요'·검색 버튼에도 해지 끝냈어요 체크 → cancel_done_checked에 channel=unknown(모르겠어요)·channel 없음(검색) 값이 새로 생김. C1·C7 마지막 단계가 이전보다 늘 수 있음(배포 시점부터). 혜택 0원 안내 문구 변경은 이벤트 영향 없음

- 2026-12-22 결제처 데이터 정정(services.json channels, 16곳): 추가 — 쿠팡플레이 apple·google_play, 디즈니+·지니·플로·웨이브·티빙 carrier, 듀오링고·Capcut direct, Goodnotes direct·google_play / 제거 — 스포티파이 apple, Nintendo·PS Plus·Xbox·미드저니 apple·google_play, 컬리멤버스·요기패스 apple·google_play. 이벤트 이름·값 종류는 그대로지만 해당 서비스의 payment_channel_selected·C4 결제처 비율이 배포 시점부터 달라짐(없앤 결제처는 더 안 찍힘)
- 2026-12-22 0원 칩 이름 '혜택으로 구독' → '혜택·무료 체험'(요금제 시트·해지 시트). 이벤트 값은 그대로(plan_picked·my_payment_set how=benefit). 이제 benefit에는 무료 체험도 섞임. 해지 시트 0원 안내 3줄로, 해지 버튼은 0원이어도 그대로
- 2026-12-22 다른 탭(t56) 해지 주소 4곳(티빙 /my/membership, 젠스파크 도움말, 멜론·웨이브 폰은 앱 열기) 함께 커밋: 멜론·웨이브 폰에서 cancel_link_clicked 대신 app_open=true로 찍힘
- 2026-12-22 해지 시트 '모르겠어요': 결제처가 하나뿐인 서비스는 버튼 없음(그 서비스는 cancel_done_checked channel=unknown이 더 안 생김). 기기 스토어를 안 받는 서비스는 바로 결제 경로로 보냄(안드로이드 넷플릭스 등) → 이때 cancel_link_clicked에 서비스 해지 주소가 찍힘
- 2026-12-22 배포: 결제처 16곳 정정(daf2fb9)·0원 칩 혜택·무료 체험·모르겠어요 정리·해지 주소 4곳(b6fd757)이 guudok-off.vercel.app에 반영됨. 위 변경 기록의 이벤트 변화는 이 시점부터
- 2026-12-22 해지 주소 7곳 추가 정리(로그아웃 상태 폰 기준): 디스코드 로그인 후 구독 설정으로 돌아오는 주소, 라프텔 로그인 next 주소, 윌라 PC는 마이페이지, 티빙·윌라 폰은 앱 열기(app_open=true), 듀오링고 settings/super, Capcut·Goodnotes는 공식 해지 안내 글(검색 대신) → cancel_link_clicked의 search=true가 이 3곳에서 더 안 생김
- 2026-12-22 요금제 시트에 "친구랑 나눠 내요 1/n" 추가(함께 쓰는 요금제 있는 17곳): plan_picked how에 새 값 split_N(N=명수), plan_index=고른 요금제, amount=요금÷N. 해지 시트 my_payment_set의 split_N과 같은 형식. 퍼널에서 how=split_* 비율로 나눠 내기 사용률 확인

- 2026-12-22 해지 시트 요금 칩을 요금제 시트와 같은 부품(PayPicker)으로: 해지 시트에도 "친구랑 나눠 내요 1/n" 칩, "혼자" 칩 삭제, 직접 입력은 칸에 적고 "바꾸기"를 눌러야 저장(전에는 칸을 벗어날 때). my_payment_set은 그대로(how=benefit·input·split_N), 해지 시트에서 요금제 칩을 누르면 my_payment_set 안 남김(전과 같음). my_payment_opened는 직접 입력을 누를 때만(전과 같음)

- 2026-12-22 share_card_saved에 how 추가: photos_sheet(아이폰 공유 창 → 이미지 저장, 공유 창을 닫으면 안 남음) / download(안드로이드·PC 다운로드) / long_press(앱 안 브라우저 등: 길게 눌러 저장 안내만 띄움, 실제 저장 여부는 모름). 전에는 아이폰도 다운로드(파일 앱)로 저장돼 사진첩에 안 들어갔음. 배포 전 기록과 비교 시 아이폰 저장 수가 공유 창 취소만큼 줄 수 있음
- 2026-12-22 아이폰은 저장·공유 버튼을 하나로 합침: 아이폰 저장도 share_card_shared(combined=true)로 남고 share_card_saved는 아이폰에서 long_press(공유 창 없을 때)만 남음. photos_sheet 값은 더 안 생김. 아이폰 저장/공유 구분 불가
