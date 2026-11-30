# AI 개발 규칙
- 작업은 memory-recall-phase4에서만. 최종 사용자 승인 전 main 병합/Pages 배포 금지.
- 시작 시 HEAD, Actions, DEV_STATUS.md, CODE_MAP.md, RECALL_TRACKER.md 확인. 완료 작업 반복 금지.
- src 관련 함수만 읽고 최소 수정. python build.py로 index.html 재생성, 바이트 일치 확인. index.html 단독 수정 금지.
- 승인 대사/선택지/이벤트/이미지/기능 보존. 신규 또는 변경 대사는 사전 승인, 승인 즉시 TXT/JSON 백업. 기존 세이브 호환, 없는 경험 소급 생성 금지.
- 회상은 실제 경험 기록 → 후보 조건 → 브라우저 출력 순서. 거절/다른 NPC/미경험/저장 복원/호칭 검증. 기존 테스트 삭제·우회 금지.
- 매 작업 후 관련 관리 문서 갱신, diff/문법/브라우저/커밋/배포 여부 분리 보고. 미검증은 미검증으로 표시. 실행 요청에는 실제 도구 실행.
- 캐릭터 설정은 docs/character-bible.md와 최신 사용자 확정 사항 우선. 역사적 DEVELOPMENT_HANDOFF.md는 참고용.
