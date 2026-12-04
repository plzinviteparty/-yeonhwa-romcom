# 코드 지도
- 친구·전 연인 선연락은 04-friend-contacts.js의 optionalContactDay와 renderSocialContact에서 처리한다. 원문은 data/approved-friend-contacts.json에서 빌드한다.
- 봄 이어하기는 `continueSecondSpring`, 달력과 예약의 종료일은 `lastPlayableDay`와 `lastOutingDay`에서 관리한다. 문자, 교제와 세이브는 누적 일수를 유지하고 화면 날짜는 `displayDate`로 표시한다.
- 이준에게 주는 커플 머그컵의 교제 중 반응은 10-save-speech-startup.js에서 선물 당일 이준의 말투를 읽는다. 승인 대사는 data/approved-ijun-couple-mugs.json에 있다.
- 귀갓길 입맞춤은 renderAlleyDate에서 수락할 때 drawAlleyKissWitness로 한 번 추첨한다. 목격자는 alleyDate.witness에 남고 revealOne이 기존 발각 후속을 등록한다.
- 한 장면을 다시 그릴 때 renderStoryPlayback과 sameStoryLine이 화자와 대사 원문을 대조해 현재 줄을 유지한다. tests/release-regression.cjs의 storyCursorPlay가 선택 후 재생 순서를 검증한다.
- 친구 외출 후 안부는 afterFriendOutingScript, 목격자 전언 문자는 reportedOutingReply에서 선택한다. 게임 당시의 말투와 이전 형식 문자는 renderPhone에서 복원한다. 명사형 짧은 답은 casualNounReply, 1박 2일 예약과 확인 표시는 tripControls에서 관리한다.
build.py: src/*.js 이름순 결합, 단일 IIFE, template.html의 @@STYLE@@/@@SCRIPT@@ 치환, index.html 생성.
다음 역할은 파일명 및 인수인계 기준의 탐색 시작점이며 함수 전수 확인 전임.
- 01-archive-core-life.js: 기록/생활
- 02-town-characters.js: 마을/인물
- 03-approved-daily.js: 승인 일상 대사. 지한 연인 일상 16–20의 플레이어 존대 원문은 data/approved-jihan-daily-player.json, 선택지와 로그 출력은 openingAnswerLabel.
- 도윤 일상 15의 질문과 혼자 있고 싶다는 답에 대한 반응은 data/approved-cafe-outing-registers.json에 존대·반말 순서로 보관한다. 같은 파일의 doyunDatingPlayer에는 도윤 연인 일상 07·12·16~20에서 연화가 말하는 13개 선택지의 존대와 호칭 변형을 보관한다. 선택지와 대화 로그는 openingAnswerLabel을 거친다. outing3에는 하나·태오·지한의 외출 대사를 보관한다.
- 태오의 약속·작별·제안·허락 반말은 data/approved-taeo-casual.json에 원문과 구형 출력으로 색인한다. casualSpeech가 화자와 말투에 맞춰 읽는다.
- 03-dialogue-stories.js: 대화/서사; approvedMemoryTalks, recallSharingChoices, recordRecallSharing, memoryBeatKeys, chooseMeetingBeat, approvedDailyBeat
- 03-personal-stories-revised.js: 개인서사
- 04-approved-sms.js: 승인 문자
- 04-career-assessments.js: 진로 평가
- 04-development-classes.js: 자기계발 수업
- 04-phone-messages.js: 문자/회상/진로; professionRoutes/Stories/Combos/Activities, professionRecord/Count/Ready/Requirements, professionDiscoveryGate, renderProfessionStory, professionPanel, professionEnding
- 04-practice-scenes.js: 실습
- 05-social-scenes-ui.js: 사회 이벤트/UI; renderChoiceEvent, homeDateScenes, 화해 기록
- 06-romance-endings.js: 연애/엔딩
- 07-romance-evenings.js: 저녁 연애 이벤트; renderHomeDate, renderIjunCoop, recordDate, warm 수락 기반 홈데이트 활동 기록
- 08-relationship-speech.js: 관계/말투; renderSpringRain, renderSummerDate, saveSeasonChoice
- 09-seasonal-schedule.js: 계절/일정
- 10-save-speech-startup.js: 저장/말투/시작
- 11-bgm.js: BGM
- .github/workflows/regression.yml: 브라우저 회귀 테스트

- .github/workflows/rebuild-development.yml: memory-recall-phase4 원본 push → HTML 생성 및 검증 → 생성 커밋의 기존 regression 실행. main/Pages 배포 없음.

- 창업가: 04-phone-messages.js startupFields, startupFieldAvailable, startupRequirements, startupReady, selectStartupField, startupFieldPanel, professionRecord migration, professionScene field guard. 01 archive and 09 album preserve field/legacy outcomes.

- 창업가 엔딩: 04-phone-messages.js approvedStartupEndings/Combos, professionScene/ComboKey/SceneReply/DisplayName; 06 actual ending, 01 year future/archive, 09 album catalogue/capture. 승인 원문 data/approved-startup-endings.json.

- 회상 말투: 03-dialogue-stories.js approvedRecallRegisters, approvedDailyBeat의 recallRegister 스냅샷. 원문 data/approved-recall-register-variants.json. 09 albumLog는 .dialogue-text 읽기(표정 span 제외).

- tests/release-regression.cjs: old published build SAV export and restore, corrupt-date backup/recovery, multi-relationship actual UI choices, group date and album, ending credits. Existing annual smoke calls verifyEnding; release workflow runs independently.

- 연인 엔딩 CG: data/approved-ending-cg.json, assets/ending_cg/ending_<id>.webp. 06 endingCgAssets/endingCgFigure/renderEndingCg/captureEndingCg/migrateEndingCgs/lifeEndingRender; 10 renderStoryPlayback (visible line only; endingReadIndex); 09 albumUnlock/albumCapture/albumMigrate/albumCatalogue/openAlbumEntry; template/style endingCgArt.

2026-12-01: added browser verification of all ten exact SHA256 WebPs, ten single endings and solo, ten-partner existing order, second-CG save/reload, original image aspect and mobile portrait/landscape viewport, deferred loads, individual album replay, and actual pre-CG build unfinished/completed save migration. Pending CI.

- Monthly planner: 10-monthly-planner.js calendar, copy/lock, autofill, NPC recommendations; 10-save-speech-startup.js sync/editor; 09-seasonal-schedule.js records completed plans and preselects suggested map place. Optional plannerLockedDays/plannerPlanHistory/plannerOutings fields, existing weekPlans. tests/release-regression.cjs monthlyPlannerPlay.

- Household shop: src/01-archive-core-life.js householdShopLocked, householdBuy, householdPanel. Purchases and display toggles are time-free during live schedules; tests/release-regression.cjs householdShoppingPlay.

- Doorway kiss: src/07-doorway-kiss.js doorwayKissScenes, planDoorwayKiss, renderDoorwayKiss, doorwayCanStay, recordDoorwayKiss; src/07-romance-evenings.js renderHomeDate; src/09-seasonal-schedule.js startDoorVisit/renderDoorVisit/date creation/albumCapture/albumCatalogue; src/03-dialogue-stories.js finishEvent. Approved original data/approved-doorway-kiss.json; build.py embeds approved polite dialogue and speakers from data/approved-doorway-registers.json. doorwayScene selects narration for the saved host and NPC voice, then renders player replies in the saved player voice. The four combinations share encounter eligibility and odds. Only actual accepted kiss creates memory/album; no old save backfill.

- Resident rooms: 40 recovered day images + existing 10 night images. build.py validates all-or-none and manifest SHA, 05 residentHomeIllustration/Location/storyIllustration, 07 home-date extensions, 06 spontaneous visit/group morning. Import verified root yeonhwa_room_assets.zip via scripts/import_resident_rooms.py and development rebuild. The pack was registered in 9f4ca7d and imported in 5f497cb. The development build uses all 40 resident/time-of-day backgrounds. tests/release-regression.cjs residentRoomPlay.

- 선물 선호 확장: 01-archive-core-life.js items/giftPrefs, 10-save-speech-startup.js gift 클릭 처리. 꽃다발은 교제 전 +3, 연인 +6, 7일 이내 반복 +1; giftHistory에는 반복 감점 전 취향 기록. tests/release-regression.cjs giftPreferencesPlay.

- 이준 선물: 개인용 3종 최선호 추가, 케이블 정리 키트 가격 및 선호 등급 조정; giftPreferencesPlay에서 실제 가격과 +6/+3 검증.

- 손목시계 후속: 07 renderIjunWatchGift, 08 renderDateEvent 및 07 renderExtraDate에서 새 외출 도착 시 연결. 승인 approvedMemoryTalks 이준14/02 사용, gift:watch:worn 실제 응답 기록 및 1회 보상. tests/release-regression.cjs ijunWatchGiftPlay.
