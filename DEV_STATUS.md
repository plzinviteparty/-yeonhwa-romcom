# 개발 상태 (2026-12-01)
- 친구 10명과 전 연인 3명의 새 선연락을 개발판에 추가했다. 새 문자는 답장 없이 읽을 수 있고, 시우·도윤의 제안을 수락하면 친구 외출로 예약한다.
- 해금 주민 도감에 제공 원화의 개별 세로 초상 10장을 적용했다.
- 주민 도감은 원본 스탠딩의 머리 위를 기준으로 얼굴과 어깨를 확대하고 인물별 구도를 보정한다.
- 주민 도감에서 가로형 한시우 스탠딩의 표시 폭을 140%로 맞췄다.
- 미해금 주민 10명의 개별 스탠딩을 검은 실루엣으로 표시하고 이름과 프로필을 숨긴다.
- 첫해 겨울 뒤 자동으로 봄 일정을 이어가고, 457일차 종료 시 현재 관계로 결산한다. 구버전의 첫해 결산 세이브는 기존 이어하기를 지원한다.
작업 브랜치는 `memory-recall-phase4`이며 공개 브랜치는 `main`이다.

## 데이트 중 삼자대면
- 선택 직후 앞선 데이트 대사가 바뀌어도 선택한 답부터 재생한다. 대화 로그에는 이전 대사가 남는다.

## 2026-12-02 첫해 이후의 봄
- 첫해 결산에서 기존 관계와 자금, 진로를 이어 2년 차 3월 1일부터 5월 31일까지 진행한다. 첫해 결산은 생활에서 다시 열 수 있다. 상단은 연차와 날짜, 요일로 표시한다.
- 벚꽃 여행의 거리와 숙소 배경을 연결했다. 둘만의 첫해 여행에서 벚꽃 사진을 실제로 선택한 기록이 있을 때 승인한 회상이 나온다.

- 기존 결산 세이브로 진입, 저장 파일 재가져오기, 동행인과 실제 사진 선택 판별, 여행 귀가 및 92일 연속 진행을 검증했다.

## 2026-12-02 이준 연인 머그컵 선물
- 교제 중 커플 머그컵은 이준의 호감도 +3, 7일 미만 재선물은 +1이다. 이준 쪽 말투에 맞춘 승인 반응을 data/approved-ijun-couple-mugs.json에 보관한다. 교제 전, 지한의 취향, 반복 선물과 말투 조합을 브라우저에서 확인했다.

## 2026-12-02 골목 입맞춤 목격
- 연인과 귀가 중 골목에서 입맞춤을 선택하면 그 관계를 아직 모르는 다른 연인 중 한 명이 20% 확률로 목격한다. 지도 위치와 주민 간 친분은 조건에 넣지 않는다. 그날 데이트가 끝나고 목격한 연인의 발각 후속 대화로 연결된다. 손잡기, 집 안, 이미 진행한 입맞춤에는 새 판정이 없다.
- 승인 지문은 data/approved-alley-kiss-witness.json에 보관한다. 도윤과의 데이트에서 이준이 목격하는 장면, 확률 경계, 중복 발각 방지를 클라우드 브라우저에서 확인했다.

## 2026-12-02 같은 장면에서 읽은 대사 반복
- 도윤의 카페 대답을 고른 뒤 도입부가 다시 재생되는 현상을 기존판에서 재현했다. 수정본은 같은 장면의 원문과 화자를 대조해 읽은 위치를 유지한다. 클라우드 브라우저에서 선택한 답과 후속 반응, 같은 문장의 연속 발화, 새 장면 첫 줄을 확인했다.

## 2026-12-02 자유외출에서 주민에게 말 걸기
- 지도와 자유외출의 빈 방문 장면에서 같은 시간대의 주민에게 직접 말을 걸 수 있다. 이전 버전에서 열린 빈 방문도 이어지며, 대화 상대를 고르면 조건이 맞는 개인 이야기를 우선한다.

## 2026-12-02 도윤 연인 일상
- 연화의 말투와 합의한 호칭으로 7개 만남의 대답을 표시한다. 선택지와 대화 로그에 같은 문구를 쓰고 기존 세이브의 선택 키와 행동 지문은 유지한다. 승인 문구는 data/approved-cafe-outing-registers.json의 doyunDatingPlayer에 보관했다. 클라우드 브라우저에서 기존 장보기 반말을 재현하고 네 가지 화자 말투 조합으로 56개 선택·로그를 검증했다.

## 2026-12-02 현관 입맞춤
- 주민 10명의 초반·후반 현관 입맞춤에서 두 사람의 말투 일치 조건을 제거했다. 저장한 말투는 화자별 대사와 연화의 숙박 선택지에 적용한다. 지한 반말·연화 존대 세이브에서 기존판 차단을 재현했고, 수정판에서 초대·수락과 양쪽 말투를 클라우드 브라우저로 확인했다.

## 개발 중 · 선물 선호 확장
- 사용자 선물 변경 및 후속 이벤트 반영 요청. 실제 이준 손목시계 선물 기록, 다음 날 이후, 교제 중, 새 1:1 외출(홈데이트 제외), 갈등/거리 조건으로 1회 착용 대화 연결. 승인 기억 대사 이준14(둘 다 반말)/02(그 외, 기존 말투 처리) 재사용, 실제 아이템 지문 조정. 응답 시 착용 증거와 +2 기록, 새로고침 중복 방지. 실제 브라우저 회귀 검사 추가. 직전 빌드는 생성 및 문법 검사 성공, 브라우저 설치 중 Ubuntu 패키지 다운로드 실패로 검증 미완료. 새 CI 통과 전 공개 배포 보류.
- 이준 본인용 선물 가죽 안경집(22,000원), 손목시계(68,000원), 금속 볼펜(24,000원)을 최선호 +6으로 추가. 케이블 정리 키트 15,000원/+3으로 조정. 기존 고양이 선호 유지. 브라우저 테스트 항목 추가, 재빌드 및 CI 검증 대기.
- 꽃다발은 10명 모두 교제 전 +3, 교제 중 +6. 기존 7일 이내 반복 +1, 하루 1회, 20점 조건 유지. 10종 신규 상품과 태오의 기존 스포츠 양말 선호 추가(이준·지한·태오·하나·세린). 기존 대사·선호·세이브 구조 유지. 실제 브라우저 선물 선택·가격·반복·저장 복원 검증 추가, CI 미확인. 사용자 최종 승인 전 main/Pages 미배포.
## 검증 완료
- 명사 답변과 전언·친구 외출 후 문자, 진행 중인 날의 계절 여행 예약을 수정했다. 지한·세린 승인 원문은 data/approved-phone-corrections.json에 보관한다. 클라우드 브라우저에서 이전 형식 문자와 여행 예약 확인문을 검증했다. 연인·절친 예약과 저장 복원, 금액 부족 처리, 10명의 말투 회귀 테스트를 통과했다. 공개 HTML과 승인 원문 파일을 커밋과 바이트 단위로 대조했다. [Pages 배포](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46655322114) · [main 브라우저 테스트](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46655324122).
- 태오 관련 193개 대사 항목의 존대·반말·저장 문자열을 검증했다. 재회 문자와 작별 인사, 손잡기 직후의 ‘조금 긴장되네.’를 클라우드 브라우저로 확인했다. 예전 세이브 복원, 날짜별 문자 말투 및 전체 회귀 테스트를 통과했다. 승인 대사 백업은 `data/approved-taeo-casual.json`이다. [Pages 배포](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46649051184) · [main 브라우저 테스트](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46649053019).
- 도윤 카페 질문과 두 후속 반응, 하나의 음료 사고와 태오·지한의 외출 선택지를 수정했다. 화자별 말투와 진행 중 세이브를 검증했다. [Pages 배포](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46647158999) · [main 브라우저 테스트](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46647160596).
- 지한 연인 일상 다섯 장면의 플레이어 호칭·말투와 태오의 외출 후속 문자·예약 확답을 수정했다. 기존 세이브와 서로 다른 말투 조합을 검증했다. [Pages 배포](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46645192974) · [main 브라우저 테스트](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46645194491).
- 홈데이트 입맞춤의 교제 조건, 세린 개인서사의 화자별 말투, 질투 문자 호칭·조사와 시우의 약속 장소를 수정했다. 승인한 문자 원문은 `data/approved-phone-corrections.json`에 보관했다. 교제 전·후 홈데이트와 진행 중 세이브 복원, 기존 문자 표시 및 영화관 예약을 검증했다. [Pages 배포](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46640654985) · [main 브라우저 테스트](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46640657380).
- 친구 외출은 예약 장소와 시간대로 두 장소 표기와 배경을 표시한다. 장소가 누락된 기존 세이브는 해당 친구의 외출 장소를 사용한다.
- 도윤 시장 외출에서 호떡집 휴업에 답하면 작은 찻집으로 이어진다. 플레이어의 ‘도윤 씨만의’에는 당일 약속한 호칭을 적용한다. 신규 예약·진행 중 세이브·휴업/영업일·선택지와 로그를 브라우저에서 검증했다. [Pages 배포](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46637118876) · [main 브라우저 테스트](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46637122460).
- 이준 택배 문자는 수신 당시 말투로 ‘댁 물건’/‘네 물건’을 표시하고, 답장 당시 약속한 호칭과 받침에 맞춰 ‘오빠라’/‘선배님이라’를 표시한다. 보내고 나서 호칭을 바꿔도 당시 합의는 보존한다. [Pages 배포](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46622468387) · [main 브라우저 테스트](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46622471074).
- 현관 키스 존댓말 20/20 승인. 임하나 중후반 수정과 공재희 초반·중후반을 포함한 10명 전문과 화자를 `data/approved-doorway-registers.json`에 보관했다. 공개판은 양쪽 모두 존댓말일 때 이 승인본을 읽는다. 방문 장면에서 현관 안으로 들어간 뒤에는 상단과 대화창에 모두 우리 집을 표시한다. 공개 HTML·대사 원문·방 배경 40장을 배포본과 대조했다. [Pages 배포](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46620118176) · [main 브라우저 테스트](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46620119972).
- 2026-12-01 주민 방 배경 40장과 현관 키스 이벤트 20개를 함께 배포했다. 개발판 회귀 테스트 후 동일 커밋으로 main을 갱신했다. [Pages 배포](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46585876051), [main 브라우저 검증](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46585876832).
- 2026-12-01 주민 방 배경 40장 개발 브랜치 반영 완료. 백업 ZIP 등록은 `9f4ca7d`, 자동 해제와 빌드는 `5f497cb`. 원격 WebP 40장과 매니페스트가 백업과 바이트 단위로 일치한다. 기존 승인 대사와 기존 이미지를 보존했다. 빌드 및 브라우저 검증 기록은 [Actions #34](https://github.com/plzinviteparty/-yeonhwa-romcom/actions/runs/46584397623)에서 확인할 수 있다.
- 연인 최종 엔딩 CG 10장 원본 등록·순차 감상·앨범·모바일·구 엔딩 저장 복구 통과(46469922732).
- 전체 재생성 및 기존/신규 브라우저 테스트: 46465035607 모두 성공.
- 승인 회상 10종 공유/저장/출력, 말투 조합 40종, 선물·개인서사·홈데이트·화해·날씨·지문 검증.
- 창업가 7개 분야 및 승인 엔딩, 기존 진로 16종 유지, 옛 반려동물 사업가 세이브 호환.
- 실제 이전 main에서 내보낸 SAV, 자동 저장 업그레이드, 수동 슬롯, 잘못된 날짜 원본 백업 및 복구, 잘못된 파일 거절 통과.
- 365일 마지막 선택부터 결산·크레딧·실제 앨범 해금 및 재접속 통과.
- 고백 조건을 준비한 실제 UI 테스트: 10명 교제, 합의/거절/비밀, 단체 데이트/앨범, 9건 한 방향 발각/갈등 큐/복원, 선택적 이별 및 9명 엔딩 통과.
## 남은 사항 / 유의점
- 실제 사용자 개인 세이브는 미제공. 개인 기기 기존 저장과 자연 진행 전체 루트의 플레이 감상은 별도.
- 사용·착용 증거가 없는 이준02/14, 도윤03은 승인 원문 보존 및 후보 제외 상태. 신규 지문 승인 후 연계 가능.
- Pages 반영 여부는 별도로 확인. 추가 게임 개발은 작업 브랜치에서만 진행.

2026-12-01: final pre-merge verification succeeded at c99090b718074b8357efac4b833572ac0bba9940, Rebuild development HTML 46465035607 (rebuild, regression/smoke, regression/release all success). Approved register variants 40 UI combinations, stage direction, 365-day run through final credits and actual album; old main build f63e9f3 generated SAV, autosave migration, manual slot, damaged date original backup/recovery, malformed file preservation; actual 10-partner decisions with seeded eligibility, group booking/play/album, nine one-way disclosures and queue, reload and selective breakup, nine-partner ending. User explicitly authorized conditional merge; main fast-forwarded to exactly verified SHA and confirmed by reading ref. No private user SAV tested; N-dating eligibility/calendar seeded, not ten full natural routes. This follow-up is documentation-only; keep main at exact verified game commit. Pages publication status separate.

## 이전 진행 기록 (역사 자료; 상단 상태 우선)

2026-11-30: 신규 공유 대사 10종 사용자 승인, data/approved-recall-sharing.json 원문 백업. 게임 연결 미완료. 기존 평가 실패 후 멘토 조언 선택은 실제 공유 연결 후보. 디자인 워크숍은 색 조합 확인 없음, 재희 실습은 재희 영상, 지안 리허설은 박수만 확인하므로 해당 회상에 직접 연결 금지.

CI: branch-only rebuild workflow invokes existing regression on generated commit SHA; source-only push may also show original regression failure before rebuild. Verify generated SHA run; no main deployment. Actual execution pending.

2026-11-30: 이준07 평가 실패 후 기존 멘토 조언 선택에 career:failure:shared 기록 연결, 1~365일 회상 후보 조건 추가. 기존 대사 변경 없음. 자동 빌드/브라우저 출력 검증 대기.

2026-11-30: remaining nine approved sharing options wired into ordinary encounters, polite register only pending casual wording approval; explicit selection records NPC-specific recall:shared:ID. Food preference uses approved generic action, no named food yet. Actual browser visibility, save, and recall output unverified; generated HTML via CI pending.

2026-11-30: rebuild 46425325177 passed build, syntax, reproducibility and existing regression. Four sharing actions now use narration rather than player speech; Taeo approved casual reply enabled. Other casual replies pending. Dedicated recall browser output unverified.

2026-11-30: latest prior rebuild 46429369525 success. Tighten Doyun activity, Jihan/Hana active preparation, Jian additional practice after explicit sharing (count snapshot; old missing snapshot not fabricated), Siwoo developer recall requires actual game experience due to existing competitive dialogue. No dialogue edits. New build and dedicated browser tests pending.

2026-11-30: approved casual sharing lines backed up and wired independently by speaker register; Ijun explicit failure sharing added; Siwoo developer recall 15 separated from pro gamer 14. Dedicated browser test pending; new developer recall casual wording not explicitly drafted yet.

2026-11-30: added browser-context isolated fixture checks for ten sharing choices, invalid selection, NPC fact creation, repeat prevention and action narration. Candidate and actual UI output tests still pending. CI execution pending.

2026-11-30: sharing fixture CI 46434910393 passed. Extended isolated candidate checks for missing facts, same day, additional dance practice and stopped preparation; JSON fixture roundtrip only, not actual game save/load. New run pending.

2026-11-30: candidate CI 46435550537 failed at Siwoo15; fixture extraction omitted the separately assigned approvedMemoryTalks entry. Expanded extraction to include actual definition; no game conditions or assertions weakened. Rerun pending.

2026-11-30: candidate fixtures passed CI 46436615726. Added real game remember/save/reload persistence test for Yuri06 (direct test injection, not actual selection or UI output). Execution pending; actual dialogue rendering remains unverified.

2026-11-30: real recall persistence CI 46438050836 passed (direct injection). b98e299 adds Yuri06 actual choice click, narration/reply DOM checks, reload and next-day recall selection/reply DOM checks with seeded encounter prerequisites. New CI pending; no dialogue or game source changes, no deployment.

2026-11-30: CI 46442798335 passed at 6ca25c0. Yuri06 real UI sharing click, narration/reply, reload, next-day recall opening and reply verified with seeded prerequisites. Earlier failures were fixture conversation count and active schedule omissions; no game source changes. Other nine sharing UI paths remain unverified. No deployment.

2026-12-01: remaining UI regression 46447702896: eight additional cases passed, Jaehee14 failed because ordinary story formatting inserted spaces around ㅋㅋ in the approved sharing reply. Fix shared dialogue rendering to preserve the selected approved register verbatim; preserve existing lines and assertions. Added the three approved startup preparation activities (창업 공부, 사업계획서 작성, 시장 조사) using existing ordinary activity mechanics, with schedule registration, actual count/stat and exhaustion/save checks. New source rebuild and regression pending. Startup profession replacement, balance, field selection and new ending text remain pending; existing pet-business route/ending unchanged for now. No main deployment.

2026-12-01: Rebuild 46448124769 succeeded at generated HEAD 482071c0: all ten explicit sharing UI cases passed through actual click, record, reload, and recall dialogue/response. Three startup preparation activities passed count/stat/exhaustion/save checks, 365-day ending reached. New work: extend six existing mentor-discovery sharing routes with actual choice/absent mentor/decline tests; link Ijun10 to confirmed close spring-rain records. Doyun13 spring not linked because the approved opening specifically recalls a soaked shoulder, which the accepted spring event does not establish. Summer acceptance, refusal, missing legacy close flag, same-day, and dry-day checks added. New rebuild/CI pending. No new dialogue or deployment.

2026-12-01: rebuild 46448861035 generated HTML successfully; additional career-discovery UI test failed because its choices remain hidden until preceding story lines are advanced. Test now advances the actual story controls before clicking, with original assertions retained. Also fixed Ijun03: yesterday's home-date film recall requires accepted film activity (new homeMovieDay) or an existing dateHistory with the exact accepted film choice; merely visiting a home, declining the movie, and same-day records cannot trigger it. No old experience is fabricated. Added positive/negative tests. New rebuild and regression pending; no deployment.

2026-12-01: CI 46449389291 and 46449819739 passed; six career discovery sharing cases (absent mentor, decline, acceptance), spring/summer rain and actual home film conditions verified. Startup route now replaces pet-business as one of 16 professions, with seven selectable fields, approved preparation thresholds and legacy pet completion migration, prior Jihan advice and Serin pet combo preserved. Non-pet narrative pending approval, so UI field summary only. Related experience unlock uses >=3 actual field activities (pet also >=2 shelter days, matching existing discovery). New tests include exact thresholds, locked fields, album and migration. Rebuild pending.

2026-12-01: added actual growth-tab profession/field selection, locked option and unlock, save/reload, and legacy schema localStorage reload checks. Previous completed pet route shows legacy completion instead of unmet new requirements; no old achievement lost. Full CI pending.

2026-12-01: startup actual UI, locked option, reload and legacy migration regression 46452427974 passed (generated ad04715). User approved draft startup endings verbatim. Archived data/approved-startup-endings.json; wired six solo narratives and seven field-specific combos, distinct field combo collection keys, existing pet combo key unchanged. Tests compare approved text, all partner/field mismatches, catalogue, archive and actual future-view DOM. Rebuild pending. No main merge/deploy.

2026-12-01: approved startup ending integration passed rebuild 46453786120 / generated 7fcad33. All six new solo and seven new partner combinations, mismatch guards, archive/future DOM and album catalogue passed; 365-day regression passed. Existing pet ending and legacy migration preserved. Next: added actual gift purchase/cancel/recipient/reaction/expiry checks and eight existing personal-story choice → fact → recall checks. Ijun02/Ijun14/Doyun03 approved use/wear-specific lines retained but withheld until real use/wear scene is approved and recorded (receipt alone cannot imply use). New CI pending.

2026-12-01: repaired workflow quoting error from 003da11; JS syntax checked before commit 2d79930. Rebuild also watches workflow edits so an interrupted source rebuild is recovered when tests are fixed. New full run pending. No main deployment.

2026-12-01: prior gift regression 46454846529 blocked by visible festival dialog (earlier checks passed). Regression now acknowledges the actual festival dialog before interaction. Everyday argument repair now records common repair fact; legacy actual everyday repair fact also eligible; active conflict blocks recall. Added actual home activity acceptance/refusal and all ten couple repair choice/timing tests plus everyday repair/refusal. New CI pending; no deployment.

2026-12-01: found Siwoo's original first-meeting recall had been overwritten by the approved developer recall on ID15. Restored original verbatim under ID16 while preserving current developer ID15 and existing histories. Completed-story recalls for Ijun/Siwoo now require actual prior completion date, not same-day or incomplete records. Tests added, CI pending. No new dialogue; ambiguous legacy ID15 history not rewritten.

2026-12-01: rebuild 46457981151 passed all added gift/story/home/repair/Siwoo/365-day regression. Fixed approved Ijun09/Taeo07 opening stage direction output (not NPC speech), Ijun09 action choice as narration, explicit user-approved 더군요/더구나 normalization in approved lines, speech agreement date and zero sentinel for absence recall. Added actual DOM and register tests. New CI pending. No newly authored dialogue or deployment.

2026-12-01: drafted ten register counterparts for already approved direct-sharing recalls in data/draft-recall-register-variants.json. Draft only, not loaded. Nine polite scenes need casual counterpart; Taeo08 needs polite counterpart while preserving dating condition. User approval required before integration; no automatic rewriting of approved dialogue. Strengthened absence fixture with actual speech agreement and positive control.

2026-12-01: 46459462192 identified real missing Ijun09 handholding recall: approved condition '처음 손잡은 이후' was not recognized by matcher for '첫 손잡기'. Now both phrases require prior actual handholding; no dialogue changes. Stage-direction UI test retained. Rebuild pending.

2026-12-01: c4ba5c3 failed because regression read first span (portrait) rather than actual dialogue; corrected test DOM selectors and same real albumLog bug. User approved 10 register counterparts verbatim, archived data/approved-recall-register-variants.json. Runtime uses independent NPC/player register snapshots; old offered events preserve base wording, Taeo08 still dating-only. 40 actual UI register combinations added, including mid-offer reload. User authorized main merge only after entire requested verification passes (legacy save recovery, credits, actual album unlock, N-dating play). Not merged/deployed. CI pending.

2026-12-01: register regression 46463235727 reached snapshot reload but choice visibility failed before reading subsequent lines. Added persisted register/choice/DOM assertions and actual advance control; moved variants after previous fixtures to avoid changing their baseline. Added dedicated release browser job: pinned pre-development main build exports real SAV, same-origin upgrade, direct file/manual slot import, damaged-day backup/recovery, invalid file preservation; actual confession/three consenting partners, exclusive refusal, group phone booking and played date, album replay/reload, ten simultaneous lovers and nine one-way disclosures/queue, selective breakup and credits. Existing 365-day simulation now clicks final ending, checks credits and actual album/reload. Fixtures seed prerequisites; not an actual user's private save, nor natural 10-route 365-day run. CI pending; merge only after both jobs pass.

2026-12-01: release 46464603032 multi-play passed all ten-partner confession/consent/refusal, group booking/play/album, nine asymmetric disclosures and queue/reload, selective breakup, nine remaining partner credits and actual ending album. Legacy test passed old-build SAV/auto import/date recovery and slot import to the point of malformed input; hidden deprecated code textarea made the test time out. Replaced with malformed SAV through real visible file-transfer mechanism, asserting unchanged raw autosave; slot restoration still needs final success. No gameplay workaround, no deployment.

2026-12-01: prior main c99090b and Pages/regression succeeded. User supplied final ten ending CGs; original WebP bytes verified against Git blob SHA and SHA256, assets/ending_cg mapping added. Actual existing ending script tags per partner, sequential playback/Continue with saved read position, no date/season condition, separate non-cropping art layout, per-character final album CG with completed-year archive migration. Existing story lines/conditions and later career/credits preserved. New release verification pending; do not merge before all tests and asset verification pass.

2026-12-01: added browser verification of all ten exact SHA256 WebPs, ten single endings and solo, ten-partner existing order, second-CG save/reload, original image aspect and mobile portrait/landscape viewport, deferred loads, individual album replay, and actual pre-CG build unfinished/completed save migration. Pending CI.

2026-12-01: original CG integration rebuild 46469018135 passed all pre-existing regression/release tests. Dedicated CG test 46469547061 failed at test request tracker because existing const URL shadows URL constructor. Changed test to globalThis.URL; no game changes or relaxed assertions. Rerun pending.

2026-12-01: approved lover CG release verification passed at c946b65 (Browser regression 46469922732: smoke/release success; rebuild 46469922700 build success). All ten original WebP SHA256 hashes, ten single partner and solo fixtures, ten-partner ordered CG playback, mid-CG save/reload, mobile portrait/landscape dimensions/containment, on-demand requests, individual album replay and actual pre-CG build unfinished/completed ending migration passed. Existing 365-day full progression, career, credits, legacy SAV and N-dating regression passed. User's ZIP handoff authorized deployment after verification; main fast-forwarded to exact verified SHA. Pages run 46470541329 initiated, publication status separate. CG tests seed endgame state to verify actual ending UI, not ten naturally played year-long routes. No change to approved dialogue, relationship conditions or characters. CGs unlock individually on completion of the ending; old achieved endings recover from yearbook/archive. No image payload added to saves.

2026-12-01: screenshot bug fixes on development only: Serin pool encounter uses pool introduction, filters clinic seasonal/weather prompts, quiet encounter shows actual NPC bust; Jihan 05-01 dinner lead corrected without changing choices or facts; dessert date uses time-matched existing cafe art and booked venue label, no dedicated dessert art or Doyun casual bust available; growing approved beats apply independent speaker registers, existing recall variants/dating originals unchanged. Added targeted release regression, archived corrected lines. User requested correction, Jaehee broadcast untouched. CI and main publication not yet verified/authorized.

2026-12-01: Screenshot fixes released main 0822c36, Pages 46487269914 and main regression passed. Added monthly calendar editor using existing weekPlans, multi-date/weekday/rolling-week/previous month copy, day locks, protected fixed/booking/special days, five auto-fill modes, NPC availability recommendations and bounded past-plan history. Existing daily progression preserved. Targeted browser test added. Development only pending CI and release approval.

2026-12-01: rotate automatic rest time across slots, avoiding systematically blocking evening encounters; previous-month copy test uses April 2 from real March 2 data, not missing tutorial day 1. Prior saves without historical plans are not backfilled with invented completed schedules. Rebuild and browser verification pending.

2026-12-01: first monthly UI regression failed because renderSeason still replaced #weekPreview with seven old noninteractive tiles after syncSchedule. Removed obsolete week renderer; calendar now has a single owner, added explicit life-refresh regression. Existing first-run smoke, old-save, relationship, and CG checks succeeded. Rebuild/verification pending; main untouched.

2026-12-01: verified monthly planner eec8201 released to main; Pages 46490563235 and regression 46490566341 completed successfully. User reported furniture purchases blocked during continuous monthly play. Household shop now permits purchase, display and storage during active schedules/encounters (no slot cost; funds, duplicate purchase, tutorial and finished guards preserved). Recipe/hobby/watering restrictions unchanged. Added release UI regression for real outing and encounter, save/restore, no schedule/date mutation and funds guards. Development only pending CI and user release approval.

2026-12-01: 서이준 현관 키스 초반·중후반 원문 승인, data/approved-doorway-kiss.json 백업 및 재조회 일치 확인 (90bac6a). 신규 대사 검토 중, 이벤트 연결·말투 조합·실제 경험/안경 조건·브라우저 검증 미실시. main/Pages 변경 없음.

2026-12-01: 현관 키스 NPC 10명 초반/중후반 총 20개 원문 승인·백업 완료. data/approved-doorway-kiss.json (4479a29), 재조회 전문 일치 및 20개 확인. 이준 안경 생활 설정 수정 승인, 수정 전 원문 보존. 구현 시 연인·상호 친밀감·갈등 없음·사적 장소·실제 방문 수락·교제 단계·만남 간격·재발생 제한 확인. 연애 초반에는 해프닝/웃음, 중후반에는 장애물 치우고 애정 표현 지속. 존댓말/반말·호칭 및 화자 구분, 배경/선택지/숙박 조건/기존 도입 반복 방지 필요. 정확한 확률·교제일 기준은 제안값이며 코드 확정 아님. 소스 연결·빌드·브라우저 검증 미실시, main/Pages 변경 없음.

2026-12-01: 연결 초판: 승인 20개 현관 키스 원문/화자 메타데이터를 src/07-doorway-kiss.js에 연결. 본래 승인된 출처(홈데이트/불시 방문), 방 주인, 교제 단계, 친밀/갈등/피로/스킨십 경계, 15%/35%, 7일 재제안 제한, 실제 방문 수락과 별도 호응 선택, 재렌더/저장 중복 방지, 조건부 숙박 기록/암전 및 앨범 연계. 31~90일에는 친밀도와 날짜에 따른 혼합. NPC 집 재방문은 이미 기존 집 방문을 완료한 경우만 허용. 명시적 숙박 제안 대사는 기존 숙박 조건이 맞을 때만 후보. 존댓말 대안은 data/draft-doorway-registers.json 초안이며 승인 전 반말/반말 조합에서만 발생. 도윤 혼용 원문은 반말 출력 시 어미 한 곳 정규화. NPC 방 낮 그림은 기존 자산 부족으로 기존 대체 배경 유지. 신규 이벤트는 기존 숙박 기록/다음날 연계만 사용, 추가 스킨십 자동 선택하지 않음. main/Pages 변경 없음. CI 빌드 및 브라우저 검증 미완료.

2026-12-01: 현관 키스 전용 release-regression 추가. 원문 JSON/20개 런타임 화자별 대사 일치, 20개 단계별 후보/확률/쿨다운/관계/갈등/승인 말투·출처 검사, 시우 홈데이트 및 재희·지한 방문 실제 UI 선택, 저장 복원, 거절 무기록, 암전·숙박 및 앨범 캡처 검사. 후보의 날짜/호감도는 시드 설정, 자연 플레이 20루트 전수는 아님. CI 실행 결과 확인 전.

2026-12-01: 현관 키스 초판 ad748eb, 생성 5e25071: Rebuild development HTML 46567293714 성공(재생성/문법/바이트 일치 및 기존 smoke/release). 전용 테스트 b56cc0d: Browser regression 46567660718 release job 142370590983 성공, 실제 로그 RELEASE DOORWAY 확인(승인 20개 원문·후보 제약·시우 홈데이트/재희 방문 거절/지한 방문 수락·저장 복원·숙박 암전·앨범 캡처). 테스트는 날짜·관계 조건 시드 및 앨범 함수 직접 호출을 포함, 자연 진행 20개 전체와 다음 날 아침 실제 UI 검증은 별도. 당시 소스만 올라간 ad748eb 직접 regression은 index 미재생성 diff에서 실패했으나 이후 생성 검증 성공. 추가 test commit CI 상태: [{"id":46567660718,"jobs":[["release","completed","success"],["smoke","in_progress",null]]},{"id":46567660714,"jobs":[["rebuild","completed","success"],["regression / release","completed","success"],["regression / smoke","in_progress",null]]}]. 존댓말 변형은 미승인 초안, 원래 승인 장소만 허용. main/Pages 변경 없음.

2026-12-01: NPC 집 밝은 시간대 원본 40장(10명×오전/낮/오후/저녁) Library 연화동 생활일지 폴더에서 실제 복구 완료. 모두 936×1664 PNG 확인 및 썸네일 대조. 기존 야간 WebP 10장은 유지. Library에 yeonhwa_room_originals_recovered.zip(원본 40장) 및 yeonhwa_room_assets_recovered.zip(동일 40장 최적화 WebP+SHA256 manifest, assets/{npc}-home-{morning,day,afternoon,evening}.webp) 백업 확인. 오후 수정판: 이준 chair, 시우 bed, 지한 ceiling-light, 유리 redesign, 세린 background, 지안 v2, 재희 streaming-v2. 신규 이미지 생성 없음. GitHub 커넥터는 컨테이너 파일의 직접 바이너리 업로드를 지원하지 않아 GitHub 등록 및 매핑은 아직 미실시. 사용자에게 원본 40장 개별 재요청 금지. main/Pages 변경 없음.

2026-12-01: 복구 NPC 집 40장 연결 코드 및 검증된 ZIP 단일 등록 절차 추가. build.py는 40개 파일과 SHA manifest 모두 있을 때만 등록하며 일부 누락은 빌드 실패. 05 residentHomeIllustration/Location으로 홈데이트, 단체 홈데이트, 숙박 다음 날 아침, 즉흥 방문과 07 저녁 연장 배경 연결; 기존 플레이어 집/복도/암전 유지. 원본 ZIP SHA256 05f3812d83106fac65dd464ba7e0e9e615c3f2d6aa90e29ad32bd5e9197e4b34. scripts/import_resident_rooms.py가 루트 yeonhwa_room_assets.zip만 검증·해제해 40 WebP 및 manifest를 저장하며 기존 다른 파일 덮어쓰기 거부. 개발 브랜치 기존 rebuild workflow만 등록/재생성/테스트; main 배포 없음. 컨테이너와 GitHub 사이 직접 바이너리 전송 불가로 실제 ZIP 업로드는 아직 미완료. 기존 배경 fallback 유지, 원본 파일 다시 개별 요청하지 않음. 신규 전용 테스트는 이미지 미등록 시 매핑/fallback, 등록 뒤 실제 40장 SHA/디코딩/화면 검사. CI 확인 대기.
