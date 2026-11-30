# 변경 이력
- 2026-11-30: 개발 관리 문서 정비. 게임 파일 변경 없음.
- c48c1d8: 진로 공유 회상 1차. Browser regression 46419319582 성공, 신규 실제 출력 미검증.
- d7be9a6: 작업 브랜치 회귀 테스트 활성화.
- 3344bbb: 분할 원본 동기화, 기존 HTML 보존.
- 4ffef0d: 개인서사 회상 조건.
- 24cc9c8: 여름 우산 회상.
- f63e9f3: 화해/홈데이트 회상, main 배포.
이전 상세 이력: DEVELOPMENT_HANDOFF.md (역사 자료).

2026-11-30: 신규 공유 대사 10종 사용자 승인, data/approved-recall-sharing.json 원문 백업. 게임 연결 미완료. 기존 평가 실패 후 멘토 조언 선택은 실제 공유 연결 후보. 디자인 워크숍은 색 조합 확인 없음, 재희 실습은 재희 영상, 지안 리허설은 박수만 확인하므로 해당 회상에 직접 연결 금지.

- CI: add branch-only build and explicit reusable regression invocation; actual run pending.

2026-11-30: 이준07 평가 실패 후 기존 멘토 조언 선택에 career:failure:shared 기록 연결, 1~365일 회상 후보 조건 추가. 기존 대사 변경 없음. 자동 빌드/브라우저 출력 검증 대기.

2026-11-30: remaining nine approved sharing options wired into ordinary encounters, polite register only pending casual wording approval; explicit selection records NPC-specific recall:shared:ID. Food preference uses approved generic action, no named food yet. Actual browser visibility, save, and recall output unverified; generated HTML via CI pending.

2026-11-30: rebuild 46425325177 passed build, syntax, reproducibility and existing regression. Four sharing actions now use narration rather than player speech; Taeo approved casual reply enabled. Other casual replies pending. Dedicated recall browser output unverified.

- 사용자 정정: 안무 공유 행동 지문 '지안에게'로 수정, 승인 JSON 동기화.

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

2026-12-01: 46449389291 passed career discovery, rain and home-film checks. Implement approved startup profession replacement, seven experience-unlocked fields, actual requirements and migration of pet-business saves. Preserve old pet combination and previous archive, add field ending collection keys. Other startup narrative/combination dialogue remains pending approval. Build/CI pending.

2026-12-01: added actual growth-tab profession/field selection, locked option and unlock, save/reload, and legacy schema localStorage reload checks. Previous completed pet route shows legacy completion instead of unmet new requirements; no old achievement lost. Full CI pending.

2026-12-01: startup actual field selection/reload/legacy migration passed 46452427974. User approved all draft solo and combination endings; backed up verbatim and implemented field/partner matching, album keys and future/archive display. New CI pending; no deployment.

2026-12-01: approved startup ending regression 46453786120 passed. Added gift receipt vs actual use guard and direct gift/approved personal story choice regression. New verification pending; no dialogue edits or deployment.

2026-12-01: repaired workflow quoting error from 003da11; JS syntax checked before commit 2d79930. Rebuild also watches workflow edits so an interrupted source rebuild is recovered when tests are fixed. New full run pending. No main deployment.

2026-12-01: corrected everyday repair recall and active conflict guard; added home/date and repair actual choice regressions; acknowledge festival notices in gift/story test flow. New CI pending.

2026-12-01: restored existing Siwoo first-meeting recall under ID16 without changing approved developer ID15; prior-day completion required for Ijun/Siwoo full-story recalls. New regression pending.

2026-12-01: regression 46457981151 passed. Preserve approved Ijun/Taeo handholding stage directions as narration, correct Ijun action rendering, existing ending normalization and speech agreement dates; prevent false absence on first meeting. New CI pending.

2026-12-01: 46459462192 identified real missing Ijun09 handholding recall: approved condition '처음 손잡은 이후' was not recognized by matcher for '첫 손잡기'. Now both phrases require prior actual handholding; no dialogue changes. Stage-direction UI test retained. Rebuild pending.

2026-12-01: approved recall register counterparts wired; fixed test and album dialogue selectors to .dialogue-text; preserved old offered encounter registers and existing manuscript. Added 40 actual UI variants/reload tests. Full verification required before authorized main merge.

2026-12-01: added separate release browser regression for old-build SAV/slot/date recovery, actual album and N-dating decisions/group outing/disclosure, plus final credits after annual simulation. Register reload test advances reader without bypassing original assertions. CI pending.

2026-12-01: release 46464603032 multi-play passed all ten-partner confession/consent/refusal, group booking/play/album, nine asymmetric disclosures and queue/reload, selective breakup, nine remaining partner credits and actual ending album. Legacy test passed old-build SAV/auto import/date recovery and slot import to the point of malformed input; hidden deprecated code textarea made the test time out. Replaced with malformed SAV through real visible file-transfer mechanism, asserting unchanged raw autosave; slot restoration still needs final success. No gameplay workaround, no deployment.

2026-12-01: final pre-merge verification succeeded at c99090b718074b8357efac4b833572ac0bba9940, Rebuild development HTML 46465035607 (rebuild, regression/smoke, regression/release all success). Approved register variants 40 UI combinations, stage direction, 365-day run through final credits and actual album; old main build f63e9f3 generated SAV, autosave migration, manual slot, damaged date original backup/recovery, malformed file preservation; actual 10-partner decisions with seeded eligibility, group booking/play/album, nine one-way disclosures and queue, reload and selective breakup, nine-partner ending. User explicitly authorized conditional merge; main fast-forwarded to exactly verified SHA and confirmed by reading ref. No private user SAV tested; N-dating eligibility/calendar seeded, not ten full natural routes. This follow-up is documentation-only; keep main at exact verified game commit. Pages publication status separate.

2026-12-01: integrate ten approved original lover CG WebPs, one at a time during existing final partner scenes, continue progression and saved index, independent album and completed-year migration, no season gating and no crop. New CI pending.

2026-12-01: added browser verification of all ten exact SHA256 WebPs, ten single endings and solo, ten-partner existing order, second-CG save/reload, original image aspect and mobile portrait/landscape viewport, deferred loads, individual album replay, and actual pre-CG build unfinished/completed save migration. Pending CI.

2026-12-01: original CG integration rebuild 46469018135 passed all pre-existing regression/release tests. Dedicated CG test 46469547061 failed at test request tracker because existing const URL shadows URL constructor. Changed test to globalThis.URL; no game changes or relaxed assertions. Rerun pending.

2026-12-01: approved lover CG release verification passed at c946b65 (Browser regression 46469922732: smoke/release success; rebuild 46469922700 build success). All ten original WebP SHA256 hashes, ten single partner and solo fixtures, ten-partner ordered CG playback, mid-CG save/reload, mobile portrait/landscape dimensions/containment, on-demand requests, individual album replay and actual pre-CG build unfinished/completed ending migration passed. Existing 365-day full progression, career, credits, legacy SAV and N-dating regression passed. User's ZIP handoff authorized deployment after verification; main fast-forwarded to exact verified SHA. Pages run 46470541329 initiated, publication status separate. CG tests seed endgame state to verify actual ending UI, not ten naturally played year-long routes. No change to approved dialogue, relationship conditions or characters. CGs unlock individually on completion of the ending; old achieved endings recover from yearbook/archive. No image payload added to saves.
