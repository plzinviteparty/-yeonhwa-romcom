# 개발 상태 (2026-12-01)
작업 브랜치 memory-recall-phase4. main 기준 f63e9f3f1f3244ce8ee4913b5371717b1fd5d9a0; 최종 승인 전 main 병합·Pages 배포 금지.
## 최신 확정 결과
- 회상 공유 10종: 실제 선택 버튼 → 승인 대사/행동 지문 → 경험 저장 → 재접속 → 이후 회상 및 답변 출력 모두 통과. Rebuild 46448124769 / generated 482071c0.
- 창업 준비 활동 3종 (창업 공부, 사업계획서 작성, 시장 조사) 추가. 실제 횟수·능력치 증가, 체력 부족 시 미기록, 저장 복원 검증 성공. 기존 진로 16종과 반려동물 사업가 엔딩 유지. 365일 종료까지 기존 회귀 통과.
- 이준 봄비·홈데이트 영화 회상, 진로 발견 6사례 UI 통과(46449389291). 창업가 엔딩·저장 호환·365일 통과(46453786120). 선물 9, 개인서사 8, 홈데이트 9, 화해 10 및 일상 화해, 시우 첫 만남 복구·완독 조건, 365일 통과(46457981151).
## 다음 작업
1. 완료된 회상 공유/진로/창업/선물/서사/홈데이트/화해 테스트 반복 구현 금지. 최신 말투 및 실제 출력 검사 확인.
2. 창업가 개편: 기존 반려동물 관련 사업가 대체, 총 16종 유지, 지성/사교성, 활동/능력치/자금 평가, 백지한 발견 NPC. 실제 경험에 따라 카페·베이커리(도윤), 반려동물(세린), 게임 스튜디오(이준/시우), 디자인(유리), 댄스 학원(지안), 콘텐츠 제작사(재희), 일반 자영업(지한). 분야와 연인에 따른 복합 엔딩. 기존 지한 조언·세린 복합 엔딩 및 구 세이브 보존. 사용자 승인 완료: 경험 해금 후 직접 선택, 일반 자영업 기본, 활동 3종 각 10회·지성70·사교성40·보유 자금 300만원. 신규 단독 엔딩 6종·복합 엔딩 7종 사용자 승인 완료, 원문 반영·검증 완료. 기존 반려동물 단독/세린 복합 유지.
3. 날씨/선물/개인서사 → 홈데이트/화해 → 회상 종합 검증 → 이준/태오 말투 → 전체 테스트 → 승인 후 배포.
4. 신규 회상 말투 10종 사용자 승인 완료. 각 발화자 합의 말투 독립 적용, 기존 대사/선택 기록 유지. 최신 검증과 배포 전 점검 진행.
CI: 분할 원본 변경 시 branch-only rebuild로 index.html 자동 생성, 생성 커밋 기준 기존 regression 실행. 원본 push 직후 별도 regression은 HTML 미동기화로 실패할 수 있음. 생성 커밋 테스트 결과를 기준으로 판단.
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
