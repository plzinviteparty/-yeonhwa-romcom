# 회상 추적
기록 → 조건 → 실제 출력. 아래 구현 상태는 인수인계 기준, 실제 출력 모두 미검증.
| NPC/번호 | 실제 경험 조건 | 기록/구현 |
|---|---|---|
| 도윤14 | 바리스타/제과제빵 진로 공유 및 관련 활동 | career:shared:진로명 연결; 활동 조건 재검토 |
| 시우14 | 프로게이머/게임 개발 진로 공유 | 프로게이머 연결, 개발 미연결 |
| 태오14 | 경찰 진로 공유 | 연결 |
| 유리14 | 일러스트레이터 진로 공유 | 연결 |
| 세린14 | 애견유치원 진로 공유 및 실제 돌봄 실습 | 연결, 실습과 봉사 구분 검증 |
| 이준07 | 평가 실패를 이준에게 알림 | 미연결 |
| 태오08 | 좋아하는 음식 직접 전달 | 미연결 |
| 지한14 | 진로 준비로 바쁨 직접 공유 | 미연결 |
| 지한05 | 채광 좋은 집 선호 직접 전달 | 미연결 |
| 하나14 | 공부/시험 준비 일정 공유 | 미연결 |
| 유리06 | 디자인 작업물 직접 보여줌 | 미연결 |
| 세린05 | 보호소 봉사 직접 전달 | 미연결 |
| 지안14 | 댄서/안무가 진로 공유, 동작을 실제 확인 | 미연결 |
| 재희14 | 영상/콘텐츠 진로 공유, 작업물 직접 보여줌 | 미연결 |
진로 기록: renderProfessionStory에서 NPC 등장 및 목표 선택 시 remember(o.npc,'career:shared:'+o.name,o.name). memoryBeatKeys에서 검사. 실제 발언인지 확인 필요.
날씨: 이준10/도윤13 여름 우산 동행 수락+현재 비, 24cc9c8. close===true 누락 및 봄비 미연결 점검.
개인서사 4ffef0d: 도윤04 내 것이 아닌 이름, 태오04 예전의 수사, 지한04 욕심의 모양, 하나04 처음 하는 거절, 유리04 내 방식대로, 세린04 모든 것을 고칠 수는 없어서, 지안05 없어진 데뷔 날짜, 재희05 방송을 끄고 나서. 이준/시우 완독 유지. 본문 및 선택 정합성 미검증.
홈데이트/화해 f63e9f3: 활동 수락 warm 변수 및 실제 해결 여부 재검증. 선물은 종류/날짜/선호도 확인, 착용·사용 추정 금지.
공통 테스트: 긍정/미경험/거절/타 NPC/저장 복원/구 세이브/관계 호칭, 후보 등록과 실제 출력 별도 기록.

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
