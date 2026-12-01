# 회상 추적 (2026-12-01)
경험 기록 → 조건 검사 → 실제 UI 출력. 아래 표는 최신 상태이며, 하단 과거 기록보다 우선.
| NPC/번호 | 실제 경험 조건 | 최신 검증 |
|---|---|---|
| 벚꽃 여행 전원 | 첫해 봄 같은 상대와 둘이 떠난 여행의 1일차 선택 기록에 벚꽃 사진이 있어야 함 | `lastSpringPhoto`, `secondSpringPlay`, 승인 문구 `data/approved-second-spring.json` |
| 이준07 | 평가 실패 직접 공유 | 실제 선택/저장 복원/회상 UI 통과 |
| 시우15 | 게임 개발 목표 및 개발 활동, 직접 공유(공유 ID14) | 실제 UI 통과 |
| 태오08 | 좋아하는 음식 직접 전달, 연인 반말 | 실제 UI 통과; 구체적인 음식명은 미기록 |
| 지한05 | 채광 좋은 집 선호 직접 전달 | 실제 UI 통과 |
| 지한14 | 진로 준비 중임을 직접 공유 | 실제 UI 통과 |
| 하나14 | 공부·시험 준비 일정 공유 | 실제 UI 통과 |
| 유리06 | 디자인 작업물 직접 보여줌 | 실제 UI 통과 |
| 세린05 | 보호소 봉사 직접 전달 | 실제 UI 통과 |
| 지안14 | 안무 직접 공유 후 추가 연습 | 실제 UI 통과 |
| 재희14 | 영상 작업물 직접 보여줌 | 실제 UI 통과; ㅋㅋ 승인 원문 유지 수정 |
| 도윤14 | 바리스타/제과제빵 목표 공유 및 해당 실습 | 진로 발견 공유·부재·거절 UI 2사례 통과 |
| 시우14 | 프로게이머 목표 공유 | 진로 발견 공유·부재·거절 UI 통과 |
| 태오14 | 경찰 목표 공유 | 진로 발견 공유·부재·거절 UI 통과 |
| 유리14 | 일러스트레이터 목표 공유 | 진로 발견 공유·부재·거절 UI 통과 |
| 세린14 | 애견유치원 목표 공유 및 돌봄 실습 | 진로 발견 공유·부재·거절 UI 통과 |
공유 10종 실제 UI 결과: rebuild 46448124769, generated 482071c0. 초기 경험·만남은 테스트용으로 설정했으며 처음부터 일정을 직접 소화하는 플레이 검증과 구분. 별도 365일 전체 진행 테스트 성공.
진로 발견: renderProfessionStory에서 멘토가 등장하고 목표 선택을 수락한 경우에만 career:shared:진로명 기록. 부재·거절·수락 6개 사례 검증 추가.
날씨: 이준10/도윤13은 여름 우산 동행 수락(close===true)과 현재 비 조건. 이준10은 수락된 봄비 기억도 연결. 도윤13은 실제 젖은 어깨를 확정할 수 없는 봄비 장면에는 연결하지 않음. 새 조건 긍정/부정 검사 통과.
홈데이트: 이준03은 실제 영화 선택 또는 저장된 정확한 과거 선택, 다음 날 복도·연인 반말에 한정하도록 수정. 일반 홈데이트나 영화 거절에는 회상 금지. 긍정/부정 검사 통과.
개인서사: 도윤04/태오04/지한04/하나04/유리04/세린04/지안05/재희05 실제 이야기 제목 기반 조건, 이준·시우 완독. 본문·선택 및 다음날 후보 검사 통과(46457981151).
화해: 실제 수락/보류 10종 및 일상 화해, 다음날 조건 통과(46457981151). 홈데이트 9종 실제 수락/거절 통과. 선물은 종류·날짜·선호도·착용/사용 증거 확인, 추정 금지.
공통: 미경험/거절/다른 NPC/구 세이브/호칭·말투/후속 실제 출력 별도 확인.
## 이전 진행 기록 (역사 자료)

2026-11-30: 신규 공유 대사 10종 사용자 승인, data/approved-recall-sharing.json 원문 백업. 게임 연결 미완료. 기존 평가 실패 후 멘토 조언 선택은 실제 공유 연결 후보. 디자인 워크숍은 색 조합 확인 없음, 재희 실습은 재희 영상, 지안 리허설은 박수만 확인하므로 해당 회상에 직접 연결 금지.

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

2026-12-01: 46449389291 passed career discovery six cases, rain recall and actual Ijun movie acceptance. No new recall dialogue. Startup replacement uses existing Jihan advice and Serin pet combo; other new scenes remain unapproved.

2026-12-01: 선물 확인: giftHistory는 실제 선물명·날짜·반응을 저장하지만 NPC의 착용/사용 여부는 저장하지 않음. 이준02(잘 쓰고 있음)/이준14(커플 아이템 착용 및 placeholder)/도윤03(컵 사용 중) 원문은 삭제하지 않고 실제 사용 장면 연결 전까지 후보 제외. 다른 선물 회상은 기존 반응/기간 조건 유지. 실제 선물 UI 및 개인서사 8종 선택 후 기록/다음날 회상 후보 테스트 추가, CI 대기. 신규 사용 장면과 지문은 사용자 승인 필요.

2026-12-01: 일상 연인 갈등은 실제 화해할 때만 공통 화해 기억 저장, 이전 저장의 실제 couple:everyday: 기록도 회상 조건에 포함. 아직 갈등 중이면 과거 화해 대사 차단. 홈데이트 수락/거절 9종, 일반 화해/보류 10종, 일상 갈등 화해/보류 UI 검사 추가. 연화제 안내창 때문에 실패했던 선물 테스트의 진행 절차 보완. 재검사 대기.

2026-12-01: 시우 첫 만남 회상 원문 복구(ID16). 게임 개발 회상 ID15와 분리하여 기존 ID15 저장/기록은 그대로 유지. 과거 ID15 기록의 어느 대사인지 구분할 수 없는 저장은 추정 변경하지 않음. 이준04/08·시우05 완독 이후 조건은 완료 기록일이 실제 이전 날짜여야 함. 검사 추가.

2026-12-01: 46457981151 선물 9·개인서사 8·홈데이트 9·화해 10 및 시우 첫 만남/완독 회귀 성공. 이준09·태오07 승인 지문을 대사와 분리, 이준 손잡기 행동 선택을 지문으로 표시. 이미 승인된 ~하더라 규칙 적용, 말 놓기 합의 전 날짜와 첫 만남 부재 기록 0 구분. 새 UI 검사 대기.

2026-12-01: drafted ten register counterparts for already approved direct-sharing recalls in data/draft-recall-register-variants.json. Draft only, not loaded. Nine polite scenes need casual counterpart; Taeo08 needs polite counterpart while preserving dating condition. User approval required before integration; no automatic rewriting of approved dialogue. Strengthened absence fixture with actual speech agreement and positive control.

2026-12-01: 46459462192 identified real missing Ijun09 handholding recall: approved condition '처음 손잡은 이후' was not recognized by matcher for '첫 손잡기'. Now both phrases require prior actual handholding; no dialogue changes. Stage-direction UI test retained. Rebuild pending.

2026-12-01: 승인 말투 10종 원문 저장/연결. NPC와 플레이어 각각 독립 적용(혼합 말투 포함), 제시한 선택지의 말투는 저장에 고정. 구 진행의 제시된 대사는 그대로 유지. 태오08 교제 조건 유지. c4ba5c3 표정 span 오검출을 실제 .dialogue-text로 수정; 앨범 로그에도 동일 오류 수정. 실제 화면 40종 검사 추가. CI 대기.

2026-12-01: final pre-merge verification succeeded at c99090b718074b8357efac4b833572ac0bba9940, Rebuild development HTML 46465035607 (rebuild, regression/smoke, regression/release all success). Approved register variants 40 UI combinations, stage direction, 365-day run through final credits and actual album; old main build f63e9f3 generated SAV, autosave migration, manual slot, damaged date original backup/recovery, malformed file preservation; actual 10-partner decisions with seeded eligibility, group booking/play/album, nine one-way disclosures and queue, reload and selective breakup, nine-partner ending. User explicitly authorized conditional merge; main fast-forwarded to exactly verified SHA and confirmed by reading ref. No private user SAV tested; N-dating eligibility/calendar seeded, not ten full natural routes. This follow-up is documentation-only; keep main at exact verified game commit. Pages publication status separate.

2026-12-01: 이준 손목시계 후속 외출 장면에 실제 선물 기록(손목시계/매우 좋아함/이전 날짜)과 연인·새 외출·갈등/거리 조건 연결. 착용 지문과 승인 이준14/02 사용. 답변 후 gift:watch:worn 기록; 일반 회상의 미사용 차단은 유지. 브라우저 회귀 추가, CI 미확인.
