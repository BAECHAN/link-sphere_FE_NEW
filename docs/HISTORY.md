### 2027-01-02 (BE)
- 93일 이상 경과한 로그인 기록을 4일 주기로 자동 삭제하는 배치 작업 구현 ([#387](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/387))

### 2027-01-02 (FE)
- 피드 스크롤 위치 유지 로직 개선
로그:
- fix(post): 폰을 눕혔다 세워도 피드에서 보던 글이 제자리에 남게 함 ([#947](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/947))

### 2027-01-02 (FE)
- 단축키 가이드 모달 구현을 통한 사용자 인터페이스 개선 ([#946](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/946))

### 2027-01-02 (BE)
- 회원 탈퇴 및 로그아웃 기능의 로직 고립성 검증 ([#385](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/385))
로그:
- test(member): 탈퇴와 로그아웃이 남에게 번지지 않는지 확인함 ([#385](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/385))

### 2027-01-02 (FE)
- 검색창 내 키보드 탐색 기능 개선
- 로그:
  - fix(shared): 검색창에서 Tab을 누르면 초점이 사라지던 문제 수정 ([#945](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/945))

### 2027-01-02 (FE)
- 프론트엔드 오류 코드 체계 고도화 및 백엔드 연동 표준화 ([#944](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/944))

### 2027-01-02 (BE)
- API 오류 응답 규격화 및 ErrorCode 목록화 ([#383](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/383))

### 2027-01-02 (FE)
- 게시글 상세 페이지 내 조회수 옆 게시일 표시 기능 추가 ([#939](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/939))

### 2027-01-02 (BE)
- 내 목록 조회 시 타인의 데이터가 노출되지 않도록 필터링 로직 검증 및 테스트 코드 추가 ([#382](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/382))

### 2027-01-02 (FE)
- 검색 단축키를 '/'에서 '⌘K·Ctrl+K'로 변경하여 사용자 경험 개선 ([#938](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/938))

### 2027-01-02 (FE)
- 사이드바 접기 테스트의 일관성 및 안정성 개선
로그:
- test(shared): 사이드바 접기 테스트가 늘 같은 카드에서 시작하게 함 ([#941](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/941))

### 2027-01-02 (BE)
- 예외 처리 체계 개선 및 문서화 동기화
    - ErrorCode 관리 중앙화 및 명세서 대조를 통한 예외 처리 일관성 확보

### 2027-01-02 (FE)
- 네트워크 오류 발생 시 자동 재연결 로직 구현 및 데이터 조회 안정성 개선

### 2027-01-02 (FE)
- 사용자 경험 개선을 위해 서버 오류 안내 메시지에 추적 가능한 오류 식별 번호 추가 ([#937](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/937))

### 2027-01-02 (FE)
- 단축키 메뉴 가시성 개선: 단축키 입력 시 메뉴가 활성화되고 입력 유지 기간 동안 배지로 상태를 표시하는 기능 구현 ([#936](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/936))

### 2027-01-02 (FE)
- API 명세 동기화 및 운영 스펙 최적화
  - springdoc 운영 환경 스펙을 생성 스펙에 반영하여 API 문서화 일관성 확보 ([#935](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/935))

### 2027-01-02 (FE)
- 의존성 패키지 업데이트 및 빌드 환경 최적화
  - npm 그룹 내 패키지 2종 최신 버전으로 업데이트 ([#934](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/934))

### 2027-01-02 (BE)
- Gradle 의존성 패키지 5건 업데이트 및 빌드 환경 최적화

### 2027-01-02 (FE)
- 의존성 그룹 패키지 업데이트 및 보안 패치 적용 ([#931](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/931))

### 2027-01-02 (FE)
- 공통 확인창 문구 중앙화 및 Storybook 통합 관리 체계 구축 ([#930](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/930))

### 2027-01-02 (BE)
- 회원 API 인가 로직 검증을 위한 통합 테스트 추가 ([#379](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/379))

### 2026-12-31 (FE)
- 로그인 만료 시 작성 중인 데이터 유지 기능 구현
  - 로그인 세션 만료 후 재로그인 시 창에 작성하던 내용을 복구하도록 로직 개선 ([#926](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/926))

### 2026-12-31 (FE)
- 접근성 개선: 키보드 초점 표시의 가시성을 위해 테두리 색상을 파란색으로 변경 ([#927](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/927))

### 2026-12-31 (FE)
- 모바일 환경에서 신고 모달과 토스트 메시지 간의 UI 겹침 이슈 해결 ([#924](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/924))

### 2026-12-31 (FE)
- 작성 중인 페이지 이탈 시 데이터 손실 방지를 위한 확인 알림 기능 구현 ([#922](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/922))

### 2026-12-31 (FE)
- 북마크 글 목록 UI 개선 ([#923](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/923))

### 2026-12-31 (BE)
- 회원 탈퇴 프로세스 내 영구 삭제 실패 시 운영자 알림 메일 발송 기능 구현 ([#377](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/377))

### 2026-12-31 (FE)
- 북마크 폴더 재진입 시 토스트 메시지가 UI를 가리던 레이아웃 이슈 수정 ([#921](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/921))

### 2026-12-31 (FE)
- 게시글 카드 UI/UX 개선 및 컴포넌트 동작 최적화 ([#920](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/920))

### 2026-12-31 (BE)
- 서버 헬스 체크 엔드포인트에 대한 인증 예외 처리 적용 ([#376](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/376))

### 2026-12-31 (FE)
- 계정 보안 강화를 위해 모든 기기에서 로그아웃 기능을 구현하였습니다. ([#919](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/919))

### 2026-12-31 (FE)
- 모달 및 확인창 중첩 제어 로직 개선 ([#918](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/918))

### 2026-12-31 (BE)
- 인증 토큰 유효 기간 연장 및 세션 유지 정책 개선 ([#375](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/375))

### 2026-12-31 (BE)
- 삭제되거나 접근 권한이 제한된 게시물에 대한 알림 발송 및 요약 기능을 제외하여 데이터 정합성 강화 ([#374](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/374))

### 2026-12-31 (FE)
- 의존성 라이브러리인 glob을 v15로 업데이트하여 보안 및 안정성 향상 ([#915](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/915))

### 2026-12-31 (FE)
- 북마크 폴더 사용성 개선 및 등록 실패 알림 로직 보완 ([#916](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/916))

### 2026-12-31 (BE)
- 게시글 권한 제어 강화: 타인의 비공개 게시글에 대한 수정 및 삭제 요청 시, 해당 리소스가 존재하지 않는 것처럼 처리하도록 로직 개선 ([#373](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/373))

### 2026-12-31 (FE)
- 의존성 업데이트를 통한 보안 취약점 해결 및 빌드 안정성 강화
  - ws 및 js-yaml 패키지 버전 업데이트를 통한 Dependabot 보안 알림 처리 ([#913](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/913))

### 2026-12-31 (FE)
- 봇 이미지 캐시 기간 1년으로 설정 및 이미지 확대 로직 분리 최적화 ([#912](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/912))

### 2026-12-31 (BE)
- 대표 이미지 복제 시, 캔버스 내 그림을 푸는(unfolding) 양에 대한 상한선 제약 추가 ([#371](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/371))

### 2026-12-31 (FE)
- 의존성 업데이트를 통한 보안 취약점 해결 및 프로젝트 빌드 안정성 강화 ([#911](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/911))

### 2026-12-31 (FE)
- 게시물 및 댓글 신고 기능 구현 및 회원가입 시 운영 원칙 동의 절차 추가 ([#909](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/909))

### 2026-12-31 (BE)
- 링크 미리보기 생성 시 주소 유효성 검증 로직 강화 ([#370](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/370))

### 2026-12-31 (BE)
- 피드 시스템의 일관성 및 시각적 통일성을 위해 자동 게시 봇 3종의 프로필 이미지 리소스를 최적화 ([#369](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/369))

### 2026-12-31 (FE)
- 글 작성 봇 프로필 이미지 리소스 추가 ([#908](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/908))

### 2026-12-31 (BE)
- 이미지 업로드 방식 개선: Presigned URL 발급 시 단일 주소로 1회 업로드하도록 제한하여 데이터 정합성 강화 ([#368](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/368))

### 2026-12-31 (BE)
- 게시글 내 유튜브 영상 데이터 동기화: 갱신된 영상 제목 반영을 위한 데이터 정합성 개선 ([#367](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/367))

### 2026-12-31 (FE)
- 이미지 업로드 프로세스 최적화: 단일 엔드포인트 요청으로 통합하여 불필요한 중복 업로드 방지 ([#907](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/907))

### 2026-12-29 (FE)
- 북마크 내 폴더 및 게시글 댓글 작성 한도 초과 시 안내 기능 추가 ([#906](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/906))

### 2026-12-29 (FE)
- 숨김 처리된 게시글 및 댓글의 사유 조회 기능 구현 및 재검토 요청 기능 추가 ([#905](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/905))

### 2026-12-29 (BE)
- 댓글, 폴더, 북마크함 조회 시 데이터 반환 한도(Limit) 설정으로 성능 최적화 ([#366](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/366))

### 2026-12-29 (BE)
- 관리자 및 회원 API의 보안 강화를 위해 출처(Origin) 기반 접근 제어 분리 적용 ([#365](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/365))

### 2026-12-29 (BE)
- 신고 및 숨기기 처리 결과 통보와 이의 제기 처리를 위한 API 구현 ([#364](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/364))

### 2026-12-29 (BE)
- 게시물 및 댓글 신고 기능 구현 및 운영자 처리 API 추가 ([#362](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/362))

### 2026-12-29 (FE)
- 공용 UI 패키지 버전 2.1.0 배포를 통한 컴포넌트 라이브러리 업데이트 ([#903](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/903))

### 2026-12-29 (FE)
- 글 및 댓글 숨기기 기능 추가를 위한 운영 API 명세 반영 및 관련 데이터 스펙 업데이트 ([#902](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/902))

### 2026-12-29 (BE)
- 인증 관련 로깅 강화 및 비인가 요청 추적 기능 도입
  - 로그:
    - feat(auth): 로그인·로그아웃과 막힌 요청을 앱 로그에 남김 ([#363](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/363))

### 2026-12-29 (FE)
- 운영 원칙 안내 페이지 신설을 통한 투명성 강화
로그:
- feat(shared): 어떤 글과 댓글을 숨기는지 알리는 운영 원칙 화면 ([#901](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/901))

### 2026-12-29 (FE)
- 라디오 버튼 컴포넌트 추가 및 단일 선택 기능 구현 ([#900](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/900))

### 2026-12-29 (BE)
- 게시물 및 댓글 관리 기능 구현
- 운영자 전용 API를 통한 게시물/댓글 숨김 및 복구 기능 추가 ([#359](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/359))

### 2026-12-29 (FE)
- 북마크 '새 폴더' 카드 텍스트 정렬 방식 수정 ([#899](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/899))

### 2026-12-29 (BE)
- 인증 시스템의 IP 기반 요청 제한 로직 개선 (IPv6 주소의 서브넷 마스킹 적용)
로그:
- fix(auth): 인터넷 주소로 횟수를 셀 때 IPv6은 앞 64비트로 묶음 ([#361](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/361))

### 2026-12-29 (FE)
- 북마크 메인 화면 내 폴더명 기반 필터링 기능 추가 ([#898](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/898))

### 2026-12-29 (FE)
- 관리자 로그인 프로세스 2단계 전환에 따른 문서 및 API 스펙 동기화 ([#897](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/897))

### 2026-12-28 (BE)
- 관리자 보안 강화를 위해 패스키(Passkey) 인증 체계 도입 및 접속 IP/주소 제한 기능 구현 ([#360](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/360))

### 2026-12-28 (FE)
- 링크 미리보기 기능의 1분 제한 사항을 반영하여 문서 및 API 스펙 업데이트 ([#896](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/896))

### 2026-12-27 (BE)
- 게시글 미리보기 성능 최적화: 외부 사이트 응답 대기 시간 10초 제한 및 처리 시간 1분 타임아웃 적용 ([#358](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/358))

### 2026-12-27 (BE)
- 게시글 링크 데이터(제목, 설명, 이미지 주소)에 글자 수 제한을 설정하여 데이터 정합성 강화 ([#357](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/357))

### 2026-12-26 (BE)
- 유튜브 영상 제목 주기적 검증 및 유효하지 않은 데이터 자동 정리 로직 구현 ([#356](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/356))

### 2026-12-24 (BE)
- 관리자용 출처 목록 내 데이터 등록 시각 표시 기능 추가 ([#355](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/355))

### 2026-12-24 (FE)
- 봇 관리 API 운영 스펙 변경 사항을 반영하여 API 문서 동기화 완료 ([#890](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/890))

### 2026-12-24 (BE)
- 봇 출처별 마지막 수집 실패 시각 기록 기능 구현 ([#353](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/353))

### 2026-12-24 (FE)
- 관리자 API 명세 최신화 반영 ([#889](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/889))

### 2026-12-24 (BE)
- 관리자용 대량 분석 기능 구현 ([#352](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/352))
  - 관리자가 최대 50건의 게시글을 동시에 재분석할 수 있도록 처리 로직 최적화

### 2026-12-24 (BE)
- 관리자용 봇 출처 및 관심사 관리 API 구현 ([#351](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/351))

### 2026-12-24 (BE)
- 관리자용 게시글 목록 정렬 기능 개선 (작성일 및 최종 분석일 기준 정렬 지원) ([#350](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/350))

### 2026-12-24 (FE)
- 관리자 API 명세 변경에 따른 생성 스펙 동기화 및 API 데이터 모델 최적화 ([#887](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/887))

### 2026-12-24 (FE)
- 검색 기능 정책 변경에 따른 API 명세 및 가이드 문서 현행화 ([#888](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/888))

### 2026-12-24 (BE)
- 게시글 검색 기능 개선: 다중 닉네임 검색 지원
로그:
- fix(post): 닉네임을 여러 개 넣어도 검색되게 함 ([#347](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/347))

### 2026-12-24 (BE)
- 게시글 분석 시 이력 추적 기능 추가 및 관리자용 목록 조회 데이터 통합 ([#348](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/348))

### 2026-12-23 (BE)
- 게시글 관리 기능 개선 및 페이지네이션 오류 수정
로그:
- fix(post): 관리자가 글을 다시 맡긴 뒤 다음 쪽에서 글을 건너뛰지 않게 함 ([#346](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/346))

### 2026-12-23 (BE)
- 알람 개수 로직 최적화 및 불필요한 코드 주석 정리 ([#344](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/344))

### 2026-12-23 (FE)
- 공유 라이브러리 코드 품질 개선 및 기술 부채 제거
  - 문서 감사 지적 사항 반영 및 레거시 주석 정리 ([#886](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/886))

### 2026-12-23 (BE)
- 사용되지 않는 관리자 AI 상태 조회 API 제거를 통한 코드 베이스 최적화 및 불필요한 엔드포인트 정리 ([#345](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/345))

### 2026-12-23 (BE)
- 관리자 페이지 내 AI 분석 상태 기반 게시글 필터링 및 조회 기능 구현 ([#343](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/343))

### 2026-12-23 (FE)
- shared/lib 디렉토리 구조 최적화 및 외부 라이브러리 전용 모듈화
로그:
- refactor(shared): shared/lib를 외부 라이브러리 전용으로 정리 ([#885](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/885))

### 2026-12-23 (FE)
- 프로젝트 문서 및 기술 스택 서술을 최신 코드 베이스와 동기화하여 일관성 확보 ([#883](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/883))

### 2026-12-23 (FE)
- 부품 목록 UI 내 시험 중인 부품 식별 기능 추가 ([#884](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/884))

### 2026-12-23 (FE)
- 북마크 폴더 관리 시 네트워크 응답 실패 대응 로직 강화: 폴더 담기·빼기 요청 실패 시 폴더 목록 및 글 상세 데이터의 동기화 상태를 재확인하도록 로직 수정 ([#881](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/881))

### 2026-12-23 (FE)
- 인증 상태 예외 처리 개선: 로그인 상태에서 비밀번호 찾기 및 재설정 페이지 접근이 가능하도록 라우팅 로직 수정 ([#878](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/878))

### 2026-12-23 (BE)
- 등록 API의 중복 방지 키 검증 로직 구현 ([#342](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/342))

### 2026-12-23 (FE)
- E2E 테스트 강화: 제출 버튼 중복 클릭 방지 및 필수 항목 누락 시 실패 처리 로직 추가 ([#877](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/877))

### 2026-12-23 (FE)
- 모달 및 오버레이 컴포넌트의 중복 요청 방지 로직 적용 ([#873](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/873))

### 2026-12-23 (FE)
- 비밀번호 입력 시 Caps Lock 상태 안내 UI 로직 개선 ([#875](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/875))

### 2026-12-23 (FE)
- 북마크 폴더 이름 변경 모달의 테스트 안정성 강화 ([#876](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/876))

### 2026-12-23 (BE)
- 관리자 권한 제어 및 인증 기능을 포함한 관리자 사이트 로그인 API 구현

### 2026-12-23 (FE)
- 게시글 내 프라이빗 메모 기능 추가 및 카드 뷰 연동 ([#871](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/871))

### 2026-12-23 (FE)
- CI 효율성 개선을 위한 로컬 단위 테스트 실행 전략 최적화 ([#870](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/870))

### 2026-12-23 (FE)
- 접근성 준수 강제화를 위한 타입 시스템 고도화
로그:
- test(shared): 화면의 접근성 사례를 빠뜨리면 타입 오류가 나게 함 ([#869](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/869))

### 2026-12-23 (BE)
- 게시글 내 개인 메모 저장 기능 구현 ([#339](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/339))

### 2026-12-23 (FE)
- 신규 기능 업데이트 및 사용자 피드백 개선
  - "새로운 기능" 화면 구현: 업데이트된 기능 및 해결된 이슈를 사용자에게 안내하는 전용 UI 추가 ([#868](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/868))

### 2026-12-23 (BE)
- 관리자 페이지 접근 권한 설정 및 CORS 화이트리스트 추가 ([#340](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/340))

### 2026-12-23 (BE)
- 관심사 기반 자동 콘텐츠 큐레이션 봇 기능 구현 ([#338](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/338))
로그:
- feat(post): 관심사가 다른 봇 3명이 블로그·유튜브·음악 링크를 골라 올림 ([#338](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/338))

### 2026-12-23 (BE)
- AI 요약 부재 게시글 재분석을 위한 관리자용 API 추가 ([#337](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/337))

### 2026-12-23 (BE)
- 비공개 메모 기능 구현 및 메모 기반 게시글 검색 기능 추가 ([#336](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/336))

### 2026-12-22 (BE)
- 게시글 목록 API 문서의 오타 수정 및 내용 보완 ([#332](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/332))

### 2026-12-22 (FE)
- 글 카드 내 작성자 이름 클릭 시 해당 작성자의 게시글만 필터링하여 조회하는 검색 기능 구현 ([#865](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/865))

### 2026-12-22 (BE)
- 게시글 목록 조회 기능 내 작성자 필터링 로직 개선
- 로그:
    - feat(post): 글 목록에 닉네임이 정확히 같은 작성자로 거르는 author 추가 ([#331](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/331))

### 2026-12-22 (BE)
- Gradle 의존성 버전 업데이트 (gradle-minor-patch 그룹 7개 항목)

### 2026-12-22 (BE)
- ktlint Gradle 플러그인 버전을 14.2.0에서 15.0.1로 업데이트하여 코드 품질 관리 도구 최신화

### 2026-12-21 (FE)
- FormField 컴포넌트 예제 구성을 Textarea 기준으로 변경하여 문서화 개선 ([#853](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/853))

### 2026-12-21 (FE)
- 안내 문구 레이아웃 개선 ([#850](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/850))

### 2026-12-21 (FE)
- 공유 훅 명명 규칙 개선 및 리팩터링
  - 조회 훅 명칭에서 'Fetch' 접두사를 제거하여 명명 일관성 확보
  - ESLint 규칙을 추가하여 향후 부적절한 훅 이름 사용을 사전 차단

### 2026-12-21 (FE)
- 스토어 데이터 호출 로직 최적화 및 코드 구조 개선
로그:
- refactor(shared): 한 스토어에서 여러 값을 꺼내는 21곳을 한 번에 묶음 ([#846](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/846))

### 2026-12-21 (FE)
- 알림함 기능 구현 및 기존 알림 내역 조회 지원
로그:
- feat(notification): 지난 댓글·답글 알림을 다시 보는 알림함을 더함 ([#842](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/842))

### 2026-12-21 (FE)
- 북마크 관련 컴포넌트 및 폴더 구조를 BookmarkFolder로 명명하여 일관성 확보 ([#840](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/840))

### 2026-12-21 (BE)
- 댓글 및 답글 알림 저장 기능 구현 (90일 보관 정책 적용) 및 알림 조회 API 신규 개발 ([#328](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/328))

### 2026-12-21 (FE)
- 버튼 컴포넌트 내 Popover 기능 구현을 통해 UI 확장성 개선 ([#839](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/839))

### 2026-12-21 (FE)
- 북마크 응답 타입 통합 및 코드 리팩토링 ([#838](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/838))
로그:
- refactor(bookmark): 북마크 응답 타입 두 개를 PostBookmarkResponse로 합침 ([#838](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/838))

### 2026-12-21 (FE)
- 알림 기반의 "새 댓글 N개 보기" UI 기능을 추가하여 댓글 가시성 및 사용자 편의성 개선 ([#836](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/836))

### 2026-12-21 (FE)
- 설계 결정 색인(ADR) 내 개수 표시 로직 제거 및 문서화 최적화 ([#837](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/837))

### 2026-12-21 (FE)
- 북마크 폴더 연동을 위한 백엔드 API 스펙 변경 사항 반영 ([#834](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/834))

### 2026-12-21 (FE)
- 계획 색인 UI 최적화: 개수 표시 제거 ([#835](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/835))

### 2026-12-21 (BE)
- FCM 알림 전송 시 Google 응답 대기 시간을 10초로 제한하여 타임아웃 최적화 ([#325](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/325))

### 2026-12-21 (BE)
- BookmarkFolder 도메인 모델링 및 명칭 통일 ([#326](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/326))

### 2026-12-21 (FE)
- E2E 테스트 안정성 강화: 주요 테스트 케이스 11개에 대해 10회 반복 실행 로직을 도입하여 테스트 신뢰도 향상 ([#831](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/831))

### 2026-12-21 (FE)
- 알림 클릭 시 특정 댓글 위치로 정확히 이동하도록 라우팅 로직 개선 ([#833](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/833))

### 2026-12-21 (BE)
- FCM 토큰 관리 로직 최적화: 사용되지 않는 `findTokensByUserId` 메서드 제거를 통한 코드 베이스 경량화 ([#323](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/323))

### 2026-12-21 (BE)
- 댓글 이미지 관리 로직의 서비스 계층 분리 및 리팩토링 ([#322](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/322))

### 2026-12-21 (FE)
- 공유 유틸리티 및 훅의 네이밍 컨벤션을 복수형으로 표준화하여 코드 일관성 개선 ([#812](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/812))

### 2026-12-21 (BE)
- 이벤트 시스템의 일관성 및 유지보수성 향상
  - 이벤트 명칭, 경로, 핸들러 함수의 네이밍 컨벤션을 표준화하여 코드 가독성 개선 ([#320](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/320))

### 2026-12-21 (FE)
- E2E 테스트 최적화: 테스트 스펙이 10개를 초과할 경우 반복 실행 횟수를 2회로 제한하여 CI 빌드 효율성 개선 ([#828](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/828))

### 2026-12-21 (BE)
- FCM 알림 수신 시 제목과 본문이 중복 노출되던 현상 해결을 위해 데이터 페이로드 구조 개선 ([#318](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/318))

### 2026-12-21 (BE)
- 외부 서비스 연동 클래스 명명 규칙 통일 및 인프라 구조 개선 ([#319](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/319))

### 2026-12-21 (FE)
- 시스템 알림 로직 개선 및 데이터 바인딩 최적화
  - 댓글별 개별 알림 발송 로직 적용 및 데이터 소스 연동 최적화 ([#825](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/825))

### 2026-12-21 (BE)
- @Service와 @Component의 명명 규칙을 표준화하고, 잘못 적용된 빈(Bean) 설정을 수정하여 코드 일관성 및 의존성 주입 구조 개선 ([#317](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/317))

### 2026-12-21 (FE)
- 백엔드 명명 규칙 변경에 따른 프로젝트 내부 문서 및 주석 업데이트 ([#824](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/824))

### 2026-12-21 (FE)
- 비밀번호 입력 시 한글 입력 제한 및 Caps Lock 활성화 상태 알림 기능 구현 ([#821](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/821))

### 2026-12-21 (BE)
- 이름 속 두 글자 약어 대문자 표기 규칙 적용 ([#316](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/316))

### 2026-12-21 (BE)
- FCM 푸시 알림 전송 로직 개선
로그:
- refactor(fcm): 푸시 알림을 등록 토큰 대신 FID로 보냄 ([#315](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/315))

### 2026-12-21 (FE)
- 이슈 체크박스 도입을 통한 검증 프로세스 효율화 ([#818](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/818))

### 2026-12-21 (FE)
- 푸시 알림 식별자를 등록 토큰에서 FID(Firebase Installation ID)로 변경하여 알림 시스템의 안정성 및 효율성 개선 ([#819](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/819))

### 2026-12-21 (BE)
- 보안 강화를 위해 배포 설정 및 CI/CD 워크플로에서 Firebase 서비스 계정 키를 제거하고 보안 환경 설정을 최적화함 ([#311](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/311))

### 2026-12-21 (BE)
- 코드 가독성 향상을 위해 불분명한 변수명을 명확하게 수정하고, 핵심 로직의 의미를 기술 문서에 명시하여 유지보수성 개선 ([#310](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/310))

### 2026-12-21 (FE)
- 공용 UI 패키지 2.0.0 버전 업데이트 및 배포 완료 ([#816](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/816))

### 2026-12-21 (BE)
- 공통 유틸리티 함수 네이밍 리팩토링 ([#308](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/308))

### 2026-12-21 (FE)
- 배지(Badge) 컴포넌트의 variant="destructive" 옵션 제거를 통해 UI 디자인 시스템을 최적화함 ([#815](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/815))

### 2026-12-21 (FE)
- 토스트 컴포넌트 텍스트 레이아웃 개선: 짧은 두 문장 구성 시 한 줄로 표시되도록 스타일 최적화 ([#814](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/814))

### 2026-12-21 (BE)
- 고아(orphaned) 이미지 데이터 정리 로직 개선
로그:
- refactor(common): 안 쓰는 사진을 지우는 collect를 purgeOrphans로 바꿈 ([#309](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/309))

### 2026-12-21 (BE)
- Spring Boot 4 마이그레이션에 따른 컴파일 경고 해결 및 빌드 안정성 강화를 위한 경고 시 빌드 오류 설정 적용 ([#307](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/307))

### 2026-12-21 (FE)
- 닉네임 입력 유효성 검사 로직 최적화 ([#811](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/811))
  - 닉네임 형식 오류 메시지 노출 시점을 입력 중이 아닌 입력 종료 후로 변경하여 사용자 경험 개선

### 2026-12-21 (BE)
- 이미지 저장소 로직 개선: `publish` 메서드를 `copyToPublic`으로 변경하여 명시적인 파일 복사 기능으로 리팩토링 ([#306](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/306))

### 2026-12-21 (BE)
- FCM 인증 방식 개선: 서비스 계정 키 파일 의존성을 제거하고 AWS IAM 역할을 활용한 인증 환경 구축 ([#304](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/304))

### 2026-12-21 (BE)
- 잡(Job) 실행 함수 명칭을 직관적인 역할 중심으로 리팩토링하고, 단위 테스트를 추가하여 안정성 확보 ([#303](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/303))

### 2026-12-21 (FE)
- 백엔드 환경 업그레이드(Spring Boot 4.2.1)에 따른 API 명세 및 기술 문서 동기화 ([#810](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/810))

### 2026-12-21 (FE)
- 폼 내 오류 메시지 레이아웃 개선 ([#808](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/808))

### 2026-12-21 (BE)
- Spring Boot 프레임워크 4.2.1 버전 업그레이드 ([#297](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/297))

### 2026-12-20 (FE)
- 사용자 프로필 수정 시 닉네임 필드 초기화 후 입력 시 저장 버튼이 비활성화되던 이슈 해결 ([#806](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/806))

### 2026-12-20 (BE)
- 멤버 데이터 삭제 기능을 명확하게 표현하기 위해 메서드 명을 `forgetMember`에서 `clearMember`로 리팩토링 ([#295](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/295))

### 2026-12-20 (FE)
- 문장 끝 판정 로직을 공통 함수로 추상화하여 코드 재사용성 및 유지보수성 향상

### 2026-12-20 (FE)
- 배포 프로세스 최적화 및 빌드 효율성 개선
로그:
- ci(shared): PR에서 통과한 코드와 같으면 배포 전 재검사를 건너뜀 ([#805](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/805))

### 2026-12-20 (BE)
- FCM 빌드 환경 최적화 및 테스트 안정성 강화
  - 불필요한 Netty 의존성 제거를 통한 빌드 사이즈 최적화
  - JSON 파싱 동작에 대한 테스트 코드 고정 및 검증 로직 개선 ([#293](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/293))

### 2026-12-20 (FE)
- E2E 테스트 분산 처리 도입을 통한 PR 검사 시간 단축 ([#804](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/804))

### 2026-12-20 (BE)
- 카테고리 조회 로직 리팩토링: `resolveIds` 메서드를 `findIdsByNameOrSlug`로 변경하여 명시성 및 가독성 개선 ([#294](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/294))

### 2026-12-20 (FE)
- 글 및 댓글 데이터 구조의 일관성을 위해 배열 및 조회 함수 명칭을 'List'로 표준화하여 코드 가독성 및 유지보수성 개선

### 2026-12-20 (FE)
- 인증 서비스 내 가입 및 메일 발송 요청 제한 시, 재시도 가능 시점을 안내하여 사용자 경험 개선 ([#802](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/802))

### 2026-12-20 (BE)
- 공통 유틸리티 함수의 명명 규칙 통일 및 테스트 코드 기반의 안정성 확보 ([#292](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/292))

### 2026-12-20 (FE)
- API 요청 제한 시 재시도 가능 시간 안내 기능 추가 ([#798](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/798))

### 2026-12-20 (BE)
- AWS Systems Manager Parameter Store를 활용하여 운영 환경의 비밀값 4개를 중앙 관리하도록 구현 ([#291](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/291))

### 2026-12-20 (FE)
- 보안 강화를 위해 X-Frame-Options 헤더를 설정하여 외부 사이트의 iframe 임베딩을 차단함 ([#797](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/797))

### 2026-12-20 (FE)
- 댓글 작성 제한 시 잔여 대기 시간 표시 기능 구현 ([#795](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/795))

### 2026-12-20 (BE)
- 댓글 작성 속도 제한 로직 구현 (회원당 1분 내 5개, 1시간 내 60개 제한) ([#289](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/289))

### 2026-12-20 (BE)
- 보안 취약점이 발견된 라이브러리 버전 업데이트 및 알림 시스템 구성 ([#287](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/287))

### 2026-12-20 (BE)
- Lambda 배포 최적화 및 불필요한 클래스 제거
로그:
- build(lambda): 배포 JAR에서 쓰지 않는 버전별 클래스를 뺌 ([#285](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/285))

### 2026-12-19 (FE)
- 확인 이슈 검사 로직 개선: "모두 통과" 상태가 정상적으로 통과 처리되도록 수정 ([#794](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/794))

### 2026-12-19 (FE)
- 로그인, 삭제, 공개 전환 과정에서 발생한 예외 처리 로직 보완 및 오류 수정 ([#793](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/793))

### 2026-12-19 (BE)
- 피드 조회 로직 리팩토링을 통한 파라미터 최적화 ([#282](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/282))

### 2026-12-19 (FE)
- 댓글 수정 시 중복 저장되는 문제 해결 및 재설정 메일 발송 관련 예외 처리 로직 보완 ([#792](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/792))

### 2026-12-19 (FE)
- 댓글 삭제 시 내 댓글 목록 상태를 최신화하도록 데이터 동기화 로직 개선 ([#791](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/791))

### 2026-12-19 (FE)
- 북마크 폴더 관리 시 글 제거 후 포커스 이동 로직 개선 ([#790](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/790))

### 2026-12-19 (BE)
- 북마크 목록 조회 메서드의 인자 최적화를 통한 코드 가독성 및 유지보수성 개선 ([#281](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/281))

### 2026-12-19 (FE)
- 저장 및 생성 버튼의 로딩 상태 노출 시점을 0.5초 지연시켜 UI 깜빡임(flicker) 현상 개선 ([#788](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/788))

### 2026-12-19 (BE)
- 댓글 조회 로직 리팩토링 및 책임 분리
로그:
- refactor(comment): 내 댓글 목록 조회를 MyCommentFinder로 옮김 ([#280](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/280))

### 2026-12-19 (FE)
- 개발 도구 업데이트를 통한 glob 보안 취약점 해결 ([#785](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/785))

### 2026-12-19 (FE)
- 북마크 폴더 검색 UI 개선 및 신규 폴더 생성 기능 통합 ([#783](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/783))

### 2026-12-19 (BE)
- 북마크 목록 조회 로직 내 반복문 제거 및 필터링 최적화 ([#278](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/278))

### 2026-12-19 (FE)
- 공용 UI 패키지 1.3.0 업데이트 및 배포 ([#779](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/779))

### 2026-12-19 (FE)
- 북마크 전체 및 미분류 뷰의 공유 버튼 UI 정렬 개선 ([#781](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/781))

### 2026-12-19 (BE)
- 공통 모듈 내 함수 및 클래스 명명 규칙 수립 및 테스트 코드 기반의 강제화 적용 ([#277](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/277))

### 2026-12-19 (FE)
- 모바일 환경에서 키보드 닫힘 시 발생하는 저장 창 레이아웃 잔상 및 오작동 문제 해결 ([#778](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/778))

### 2026-12-19 (FE)
- 빈 화면 UI 개선 및 검색창 스타일링 업데이트 ([#776](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/776))

### 2026-12-19 (FE)
- 헤더 검색 기능 개선: 검색어 입력 시 최근 검색어 필터링 로직 추가 및 선택된 위치와 단축키 정보 표시 지원 ([#774](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/774))

### 2026-12-19 (FE)
- 안내 및 정보 전달을 위한 Callout 컴포넌트 추가 ([#773](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/773))

### 2026-12-19 (FE)
- 이미지 뷰어 내 제스처 인터랙션 개선: 단일 손가락을 이용한 팬(Pan) 이동 기능 지원을 통해 이미지 확대 시 탐색 편의성 향상 ([#771](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/771))

### 2026-12-19 (BE)
- 게시글 검색 최적화: 검색어 중복 제외 처리 및 결과 추출 범위 10단어 제한 적용 ([#274](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/274))

### 2026-12-18 (FE)
- 공용 UI 패키지 버전 1.2.0 업데이트 및 배포

### 2026-12-18 (FE)
- UI 컴포넌트 시인성 개선 및 스타일 오류 수정 ([#767](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/767))

### 2026-12-18 (FE)
- 실패한 미리보기 재조회 기능을 위해 백엔드 API 변경 사항에 맞춰 문서 및 타입 스펙 동기화

### 2026-12-17 (BE)
- 게시글 미리보기 로직 개선 및 검색어 추출 최적화
  - 실패한 미리보기 재시도 로직 구현 및 검색어 추출 범위를 앞 10단어로 제한하여 성능 최적화 ([#273](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/273))

### 2026-12-17 (FE)
- 신규 설치 환경에서 메뉴 UI가 노출되지 않던 오류 수정 및 앱 최적화 가이드 추가 ([#766](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/766))

### 2026-12-17 (BE)
- 인증 시스템 보안 강화: 비밀번호 재설정 시 기존 활성 세션이 중복 유지되던 문제 해결 및 로그아웃 처리 로직 최적화 ([#272](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/272))

### 2026-12-17 (FE)
- 배포 프로세스 안정성 강화 및 환경 변수 검증 자동화
로그:
- ci(shared): 필수 환경 변수가 비면 배포를 멈추고 빠뜨린 이름을 PR에서 막음 ([#765](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/765))

### 2026-12-17 (FE)
- 문서 내 파일명과 실제 파일 간의 매칭 검증을 수행하는 CI 자동화 로직 추가 ([#763](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/763))

### 2026-12-17 (FE)
- 공용 UI 컴포넌트 생명주기 관리 프로세스 도입 및 폐기(Deprecation) 검증 로직 구현
로그:
- docs(ui): 공용 UI 부품을 들이고 없애는 순서를 정하고 폐기 표시를 검사함 ([#762](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/762))

### 2026-12-17 (BE)
- 비밀번호 보안 정책 강화: 취약한 비밀번호 설정 제한 로직 도입 ([#271](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/271))

### 2026-12-17 (BE)
- 보안 강화: 비밀번호 5회 오류 시 계정 잠금 처리 및 이메일 인증을 통한 잠금 해제 기능 구현 ([#270](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/270))

### 2026-12-17 (FE)
- 인증 보안 강화: 비밀번호 실패 횟수 제한 및 계정 잠금 안내 기능 구현, 보안 취약점 방지를 위한 비밀번호 유효성 검증 로직 추가 ([#760](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/760))

### 2026-12-17 (FE)
- AI 연동을 위한 부품 문서 데이터 공용 UI 패키지 통합 ([#761](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/761))

### 2026-12-17 (FE)
- ESLint 설정을 통한 빈 줄 자동 서식 지정 및 규칙 검사 자동화 ([#758](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/758))

### 2026-12-17 (FE)
- UI 접근성 개선 및 린트 설정 강화
  - 마우스 호버 시 텍스트 대비 이슈 해결 및 접근성 린트 규칙 적용 ([#759](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/759))

### 2026-12-17 (FE)
- 인증 실패 시 차단 사유 및 잔여 시간 안내 기능 구현 ([#757](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/757))

### 2026-12-17 (FE)
- 스토리북 내 부품 문서에 키보드 인터랙션 테스트 케이스 추가 및 검증 로직 구현 ([#756](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/756))

### 2026-12-17 (BE)
- 댓글 삭제 시 데이터 정합성 이슈 해결 및 답글 처리 로직 개선 ([#268](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/268))

### 2026-12-17 (BE)
- 보안 강화: 비밀번호 변경 및 회원 탈퇴 기능에 요청 제한(Rate Limiting) 로직을 적용하고, 로그인 시도 제한 정책을 개선하여 인증 보안성을 강화함.

### 2026-12-16 (FE)
- 모든 페이지의 접근성 검사를 통해 탭 제목 및 화면 구조 개선 ([#752](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/752))

### 2026-12-16 (BE)
- API 응답의 시간 데이터 포맷을 Instant로 표준화하고 표준 시간대(Timezone) 정보를 포함하도록 개선 ([#263](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/263))

### 2026-12-16 (BE)
- 데이터베이스 내 시각 저장 형식을 시간대(timezone)가 포함된 타입으로 표준화하여 데이터 일관성 및 정합성 향상 ([#261](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/261))

### 2026-12-16 (FE)
- 게시글 수정 기능 최적화: 변경된 필드만 서버로 전송하도록 로직 개선 ([#750](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/750))

### 2026-12-16 (FE)
- 다크 모드 가독성 개선 및 테마별 컴포넌트 검증 로직 적용 ([#749](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/749))

### 2026-12-16 (BE)
- 게시글 수정 시 요청 데이터가 포함된 필드만 부분 업데이트되도록 로직 개선 ([#260](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/260))

### 2026-12-16 (BE)
- 데이터베이스 마이그레이션 절차 최적화 및 안정성 강화
로그:
- ci(infra): DB 구조를 바꾸는 SQL을 승인받아 실행한 뒤 코드를 배포함 ([#258](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/258))

### 2026-12-16 (BE)
- 게시글 카테고리 분류 실패 시에도 AI 요약 데이터가 정상적으로 저장되도록 로직 개선 ([#257](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/257))

### 2026-12-16 (FE)
- 공용 UI 패키지 1.0.0 버전 배포 및 내부 모듈 캡슐화 적용 ([#747](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/747))

### 2026-12-16 (BE)
- Flyway를 도입하여 데이터베이스 마이그레이션 스크립트에 버전 관리를 적용함으로써 인프라 안정성 및 배포 효율성 향상 ([#255](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/255))

### 2026-12-16 (FE)
- 모달 종료 및 이미지 제거 시 발생하는 키보드 포커스 유실 문제 해결 ([#746](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/746))

### 2026-12-16 (BE)
- AI 요약 기능의 언어 설정 고정 및 다국어 처리 최적화
  - AI 요약 결과가 항상 한국어로 출력되도록 프롬프트 및 로직 수정 ([#252](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/252))

### 2026-12-16 (FE)
- 댓글 및 프로필 이미지 즉시 업로드 기능 구현 ([#745](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/745))

### 2026-12-16 (BE)
- DB 스키마 일관성 유지를 위한 자동화된 카탈로그 검증 테스트 도입
로그:
- test(common): DB 구조 규칙을 카탈로그로 검사하는 테스트를 추가함 ([#250](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/250))

### 2026-12-16 (FE)
- 공용 컴포넌트 구조 고도화 및 명명 규칙 표준화
  - 1.0.0 버전 릴리스를 대비하여 공용 컴포넌트의 명칭, 타입 정의, 스타일 시스템을 통합 및 리팩토링 ([#744](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/744))

### 2026-12-16 (BE)
- 크롤링 프로세스 중 DB 커넥션 점유 문제를 해결하여 리소스 효율성 및 안정성 개선 ([#248](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/248))

### 2026-12-16 (BE)
- AI 요약 기능 개선: 외부 텍스트 데이터와 시스템 지시문을 분리하고, 보안 및 로그 최적화를 위해 로그 출력에서 데이터 내용을 제외 ([#247](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/247))

### 2026-12-16 (FE)
- UI 컴포넌트 및 레이아웃 시스템 문서화 완료 ([#743](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/743))

### 2026-12-16 (BE)
- 미사용 업로드 이미지 정리를 위한 API 구현 ([#244](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/244))

### 2026-12-16 (BE)
- 로그인 응답 속도 최적화 및 보안 강화 (타이밍 공격 방지)
로그:
- fix(auth): 없는 이메일의 로그인도 비밀번호를 대조해 응답 시간을 맞춤 ([#245](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/245))

### 2026-12-16 (BE)
- AI 분석 프로세스의 동시성 제어 개선을 통해 게시글 수정 사항이 유실되지 않도록 데이터 정합성 확보 ([#243](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/243))

### 2026-12-16 (FE)
- UI 컴포넌트 시스템 고도화: Atom 단위 컴포넌트 21종에 대한 문서화 완료 ([#742](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/742))

### 2026-12-16 (FE)
- 폼 오류 메시지의 접근성을 개선하여 화면 낭독기가 입력 필드에서 즉시 인식하도록 수정 ([#741](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/741))

### 2026-12-16 (BE)
- 이미지 업로드 성능 최적화: 첫 이미지에 대한 S3 사전 동작 처리 및 동시 복사 로직 도입 ([#241](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/241))

### 2026-12-16 (FE)
- 공용 UI 컴포넌트 라이브러리 문서화 프레임워크 구축 및 Button, Dialog, FormInput 컴포넌트 상세 문서 추가 ([#740](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/740))

### 2026-12-16 (FE)
- 사용하지 않는 레거시 이미지 업로드 로직 제거를 통한 코드베이스 최적화 ([#739](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/739))

### 2026-12-16 (BE)
- 파일 업로드 로직 고도화: 확장자 기반의 기존 업로드 API 제거 및 코드 리팩토링 ([#240](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/240))

### 2026-12-16 (FE)
- 공용 UI 패키지 배포 자동화 파이프라인 구축 ([#737](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/737))

### 2026-12-16 (FE)
- 이미지 콘텐츠 검사 로직을 도입하여 부적절한 이미지 필터링 및 검수 후 공개 처리 기능 구현 ([#738](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/738))

### 2026-12-16 (BE)
- 댓글 삭제 시 연관된 검증 완료 이미지의 정리 및 백업 프로세스 구현 ([#239](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/239))

### 2026-12-15 (FE)
- 공용 UI 패키지 배포 파이프라인 구축 및 변경 기록(Changelog) 자동화 강제화 ([#735](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/735))

### 2026-12-15 (BE)
- 파일 콘텐츠 검증 기반의 안전한 업로드 API 구현 ([#238](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/238))

### 2026-12-15 (FE)
- 이미지 업로드 방식 개선을 위한 사전 작업 및 SVG 업로드 제한 처리 ([#734](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/734))

### 2026-12-15 (FE)
- 공용 UI 컴포넌트 상태 관리 로직 구현 및 패키지 문서화 완료 ([#733](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/733))

### 2026-12-15 (FE)
- 공용 UI 패키지 빌드 시스템 구축 및 예제 앱 연동 지원 ([#732](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/732))

### 2026-12-15 (FE)
- 공용 UI 컴포넌트 아키텍처 개선 및 의존성 분리
로그:
- refactor(ui): 대화창·폼 묶음을 공용 UI 패키지로 옮기고 경계를 정리함 ([#730](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/730))

### 2026-12-15 (FE)
- PR 본문 내 계획 외 변경 판정 로직 및 승인 시각 검사 기능 구현 ([#729](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/729))

### 2026-12-15 (FE)
- 공용 UI 컴포넌트 아키텍처 개선: 범용 UI 요소 20개 및 레이아웃 2개를 별도 공용 패키지로 분리하여 코드 재사용성 및 유지보수 효율성 향상 ([#728](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/728))

### 2026-12-15 (FE)
- CI 워크플로우 개선: 이슈 확인 프로세스 최적화 및 오류 보고 상세화 ([#726](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/726))

### 2026-12-15 (FE)
- 공용 UI 컴포넌트 아키텍처 개선
  - 범용 atoms 18개 및 보조 모듈을 독립적인 공용 UI 패키지로 분리하여 코드 재사용성 및 유지보수성 향상 ([#718](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/718))

### 2026-12-15 (BE)
- Gradle 의존성 버전 업데이트 및 빌드 환경 최적화 ([#236](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/236))

### 2026-12-15 (FE)
- 의존성 그룹(npm)의 22개 패키지 버전 업데이트 및 보안 패치 적용 ([#717](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/717))

### 2026-12-15 (FE)
- 모바일 환경에서의 사용자 경험 향상을 위한 입력 필드 제어 로직 개선
로그:
- feat(post): 터치 기기에서 링크를 붙여 넣으면 화면 키보드 닫기 ([#724](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/724))

### 2026-12-15 (FE)
- 의존성 업데이트를 통한 보안 취약점 해결 및 빌드 안정성 강화
로그:
- build(deps): cross-spawn·minimatch를 락에서 올려 Dependabot 알림 4건을 닫음 ([#722](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/722))

### 2026-11-30 (FE)
- 컴포넌트 디자인 시스템 고도화 및 코드 컨벤션 강화
  - 칩, 표면, 틀 컴포넌트를 디자인 토큰 기반으로 리팩토링하여 유지보수성 향상
  - 레거시 색상 속성 사용 방지를 위한 린트 규칙 적용 및 코드 품질 표준화

### 2026-11-30 (FE)
- 디자인 시스템 토큰화 및 토스트 메시지 스타일 개선
  - 알림 및 상태 컴포넌트의 스타일 속성(색상, 크기)을 디자인 토큰 기반으로 리팩토링
  - 토스트 메시지 색상을 정의된 의미론적(semantic) 컬러 체계로 업데이트 ([#711](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/711))

### 2026-11-30 (BE)
- 댓글 내 링크 카드 기능 고도화: 크롤링 중 상태 표시 및 기존 링크 유지 시 카드 데이터 보존 로직 구현 ([#234](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/234))

### 2026-11-29 (BE)
- 댓글 수정 및 삭제 시 링크 카드 데이터가 덮어씌워지는 동시성 및 데이터 정합성 이슈 해결 ([#233](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/233))

### 2026-11-29 (FE)
- UI 디자인 시스템 고도화 및 컴포넌트 레이어 구조 개선
로그:
- refactor(ui): 대화창·메뉴·툴팁의 색·크기 결정을 부품 토큰으로 옮기고 창 바탕을 떠 있는 층으로 바꿈 ([#710](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/710))

### 2026-11-29 (FE)
- 디자인 시스템 토큰화 및 UI 컴포넌트 리팩토링
로그:
- refactor(ui): 폼 조립 부품의 색·글자 결정을 부품 토큰으로 옮기고 옛 색 이름을 새 이름으로 바꿈 ([#709](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/709))

### 2026-11-29 (FE)
- 디자인 시스템 고도화: 입력 컴포넌트의 스타일 속성을 토큰화하고 의미론적 색상 체계로 통합하여 관리 효율성 향상 ([#708](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/708))

### 2026-11-28 (FE)
- 디자인 시스템 고도화를 위한 컴포넌트 토큰 적용 기반 마련 ([#706](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/706))

### 2026-11-28 (FE)
- 버튼 컴포넌트의 색상 및 크기 스타일을 부품 토큰화하고 클래스 기반으로 구조화하여 스타일 관리의 일관성과 유지보수성 향상 ([#705](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/705))

### 2026-11-27 (FE)
- UI 디자인 시스템 내 의미 색상 체계 재구성 및 명칭 변경
  - 당근 색상 명칭을 정식 도입하고, 기존 shadcn 기반의 명칭을 별칭으로 전환하여 네이밍 일관성 확보 ([#702](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/702))

### 2026-11-27 (FE)
- 이슈 답변 작성 시 자리표시자(placeholder) 텍스트가 글자 수 계산에 포함되지 않도록 로직 개선 ([#701](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/701))

### 2026-11-27 (FE)
- 이슈 답변 내 다중 라인 텍스트 파싱 로직 개선 ([#700](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/700))

### 2026-11-27 (FE)
- UI 레이아웃 일관성 강화를 위해 칩 사이 간격을 역할 간격 토큰 기반으로 리팩터링 ([#699](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/699))

### 2026-11-27 (FE)
- 공유하기 기능 개선: URL과 텍스트가 혼합된 공유 문구에서 URL과 제목을 분리하여 파싱하도록 로직 개선 ([#697](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/697))

### 2026-11-27 (FE)
- 디자인 시스템 UI 토큰 기반 그림자 구현 및 기본 클래스 제거 ([#696](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/696))

### 2026-11-27 (FE)
- 클릭 가드 테스트 환경 개선을 통해 테스트의 독립성 및 신뢰성 확보 ([#695](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/695))

### 2026-11-26 (FE)
- 대화상자 및 확인 창의 딤(dim) 애니메이션과 컴포넌트 등장 시점을 동기화하여 UI 상호작용의 일관성 개선 ([#694](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/694))

### 2026-11-26 (FE)
- UI 컴포넌트 내 시간 및 곡선 데이터 생성 로직을 토큰 원본 기반으로 리팩터링하고, 숫자 클래스 직접 접근을 차단하여 타입 안정성 및 코드 유지보수성 향상 ([#693](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/693))

### 2026-11-26 (FE)
- 범용 의미 색상 체계의 디자인 팔레트 의존성 강화 및 리팩토링 ([#692](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/692))

### 2026-11-26 (BE)
- OG 이미지 최적화 로직 적용을 통한 스토리지 효율성 개선
로그:
- perf(post): og 이미지 사본은 줄인 결과가 원본보다 작을 때만 저장함 ([#231](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/231))

### 2026-11-26 (FE)
- 포스트 목록 카드 썸네일 최적화: 서버에서 제공하는 리사이징된 이미지 사본을 사용하도록 개선하여 로딩 성능 향상 ([#690](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/690))

### 2026-11-25 (BE)
- 피드 카드 공유를 위한 OG 이미지 생성 로직 구현 ([#230](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/230))
  - 게시글 작성 시 OG 이미지 사본을 선제적으로 생성하여 응답 데이터에 포함하도록 최적화

### 2026-11-25 (FE)
- 배포 프로세스 최적화 및 리소스 관리 개선
로그:
- ci(deploy): 배포가 BE의 og 썸네일 사본을 지우지 않게 함 ([#689](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/689))

### 2026-11-25 (FE)
- Lighthouse CI 결과 파일 탐색 패턴 수정 및 PR 댓글 리포트 정확도 개선 ([#688](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/688))

### 2026-11-25 (FE)
- DTCG 표준 기반의 디자인 토큰 자동 생성 구조 도입으로 범용 UI 토큰 관리 체계 최적화 ([#687](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/687))

### 2026-11-24 (FE)
- LinkThumbnail 컴포넌트의 스타일 결합 방식 개선을 위해 className 적용 위치를 최상위 요소로 변경하여 스타일 확장성 확보 ([#684](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/684))

### 2026-11-24 (FE)
- 실시간 갱신 로직 개선: 탭 비활성화 시에도 작성 시각이 정상적으로 업데이트되도록 수정 ([#680](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/680))

### 2026-11-24 (FE)
- 백엔드 토큰 없는 범위 필터 401 응답 정책에 따른 API 요청 로직 대응 ([#678](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/678))

### 2026-11-24 (BE)
- 로그인 필터 예외 처리 강화 및 인증 에러 응답 표준화
로그:
- fix(post): 토큰 없이 보낸 로그인 전용 filter를 401 NOT_LOGGED_IN으로 거절 ([#227](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/227))

### 2026-11-24 (FE)
- 공용 UI 패키지 명칭을 `@baechan/ui`로 변경하여 패키지 구조 최적화 및 관리 효율성 개선 ([#676](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/676))

### 2026-11-23 (FE)
- 로그아웃 상태에서 범위 칩이 조건 없이 노출되던 결함 수정 ([#675](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/675))

### 2026-11-23 (FE)
- 공용 UI 패키지 내 Next.js 예제 앱 구축 및 패키지 분리를 위한 사전 환경 구성 완료 ([#673](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/673))

### 2026-11-21 (FE)
- 이미지 미리보기 모달의 레이아웃 깨짐 현상 수정 ([#670](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/670))

### 2026-11-20 (FE)
- 메신저 미리보기 봇 요청 대응을 위해 메타 데이터 전달 방식을 OG HTML 기반으로 개선 ([#669](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/669))

### 2026-11-20 (FE)
- 공용 UI 컴포넌트 구조 개선 및 패키지 모듈화
로그:
- refactor(ui): 공용 UI 대표 묶음을 저장소 안 패키지로 옮김 ([#665](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/665))

### 2026-11-20 (FE)
- 댓글 컴포넌트 레이아웃 최적화
로그:
- fix(comment): 좁은 폰에서 내 댓글이 있으면 글 상세가 가로로 밀리던 문제 ([#666](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/666))

### 2026-11-20 (FE)
- 댓글 입력 폼의 레이아웃을 개선하여 이미지 첨부 및 버튼 UI를 한 줄로 통합함으로써 공간 효율성 및 사용자 편의성 향상 ([#664](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/664))

### 2026-11-20 (FE)
- 댓글 작성 시 링크 삽입 버튼의 포커스 이탈 시 자동 닫힘 기능 구현 ([#663](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/663))

### 2026-11-20 (BE)
- 메신저 미리보기 최적화를 위한 OG 태그 HTML 엔드포인트 구현
로그:
- feat(post): 메신저 미리보기 봇에 줄 글의 OG 태그 HTML 엔드포인트 추가 ([#225](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/225))

### 2026-11-20 (FE)
- 북마크 기능 안정성 개선
  - 뷰포트 전환(768px 브레이크포인트) 시 기존 폴더 이름 및 검색어 상태 유지 로직 적용 ([#662](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/662))

### 2026-11-19 (FE)
- 댓글 입력창 내 링크 클립보드 붙여넣기 기능 구현 ([#659](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/659))

### 2026-11-19 (FE)
- 댓글 목록 내 본문 링크 클릭 시 새 탭이 아닌 앱 내 웹뷰에서 직접 이동하도록 동작 개선 ([#660](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/660))

### 2026-11-19 (FE)
- Chip 컴포넌트의 Storybook 속성 정의를 보완하여 문서화 가독성 개선

### 2026-11-19 (FE)
- 댓글 작성 중 창 크기 변경 시 입력 데이터 유지 기능 개선 ([#658](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/658))

### 2026-11-19 (FE)
- 공용 UI 컴포넌트의 ref 전달 및 속성 인터페이스 표준화와 계약 테스트 도입을 통한 안정성 강화

### 2026-11-19 (FE)
- 댓글 입력 시 한글 조합 중 단축키로 등록할 때 마지막 글자가 유실되지 않도록 수정 ([#653](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/653))

### 2026-11-19 (BE)
- 댓글 내 우리 글 링크 공유 시 제목, 설명, 썸네일을 포함하는 메타데이터 카드 기능 구현 ([#224](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/224))

### 2026-11-19 (FE)
- 공용 UI 컴포넌트의 속성 체계 및 클래스 병합 로직 리팩토링 ([#652](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/652))

### 2026-11-19 (FE)
- 공통 확인창(Confirm) UI 컴포넌트의 버튼 스타일 및 인터랙션 표준화 ([#651](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/651))

### 2026-11-19 (FE)
- 이미지 확대 모달 컴포넌트를 범용 컴포넌트와 앱 비즈니스 로직으로 분리하여 코드 재사용성 및 유지보수성 개선 ([#650](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/650))

### 2026-11-19 (FE)
- 공용 UI 컴포넌트의 결합도 해소 및 의존성 관리 강화
- 공유 모듈 내 앱 특화 로직(라우터, 문구) 분리 및 아키텍처 경계 린트(Lint) 적용을 통한 모듈화 개선

### 2026-11-18 (FE)
- 디자인 토큰 기반의 토스트 메시지 스타일 시스템 구축 및 접근성(명도 대비) 개선 ([#646](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/646))

### 2026-11-18 (FE)
- 좋아요 수 10,000개 초과 시 필터 상단에 범위 안내 UI 추가 ([#645](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/645))

### 2026-11-18 (FE)
- Storybook 스토리 명명 규칙 강제화 린트 도입 ([#644](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/644))

### 2026-11-18 (BE)
- 좋아요 필터 성능 최적화: 최근 좋아요 10,000건 이내로 검색 범위를 제한하여 조회 효율성 개선 ([#222](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/222))

### 2026-11-18 (FE)
- 공유 컴포넌트의 토스트 로직을 추상화하여 특정 상황에 국한되지 않는 범용 안내 토스트로 리팩토링 ([#643](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/643))

### 2026-11-18 (FE)
- 북마크 저장 한도 초과 시 안내 및 해결 방안 가이드 로직 구현 ([#638](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/638))

### 2026-11-18 (FE)
- 모바일 환경에서의 토스트 UI 레이아웃 개선
로그:
- fix(shared): 좁은 화면에서 한 줄 토스트의 버튼이 접힌 문구 옆 가운데에 끼던 문제 수정 ([#642](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/642))

### 2026-11-18 (FE)
- 버튼을 포함한 토스트 컴포넌트의 배치 구조를 래퍼 컴포넌트가 제어할 수 있도록 개선하여 유연성 강화

### 2026-11-18 (FE)
- 프로젝트 설계 결정 및 작업 계획을 체계적으로 관리하고 탐색할 수 있는 색인 생성기 구현 ([#639](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/639))

### 2026-11-18 (FE)
- Storybook 내 Sonner 토스트 컴포넌트 렌더링 범위 이슈 해결 ([#640](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/640))

### 2026-11-18 (FE)
- 검색창 UI 및 모바일 이벤트 처리 로직 최적화
  - 검색창 클리어 버튼 클릭 시 입력값 초기화 로직 수정
  - 모바일 환경에서의 검색 화면 닫기 이벤트 오작동 문제 해결 ([#637](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/637))

### 2026-11-17 (FE)
- 모달 내 토스트 인터랙션 오류 해결
  - 모달 레이어 위에서 토스트 메시지의 버튼 및 닫기 버튼이 클릭되지 않던 z-index 이슈를 수정하였습니다. ([#636](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/636))

### 2026-11-17 (FE)
- 북마크 검색 기능 개선: 검색어 삭제 시 전체 목록 즉시 복원 로직 구현 ([#635](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/635))

### 2026-11-17 (BE)
- @Query 내 엔티티 및 테이블 참조 경로 검증을 위한 아키텍처 테스트 도입 ([#220](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/220))

### 2026-11-17 (BE)
- 북마크 조회 성능 최적화를 위한 데이터 접근 로직 개선 ([#219](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/219))
  - 북마크 목록 조회 시 Post 테이블과의 불필요한 JOIN 제거
  - Post 도메인 직접 참조 방식을 통한 조회 쿼리 최적화

### 2026-11-17 (BE)
- 북마크 및 좋아요 필터 조회 성능 최적화
로그:
- refactor(post): 북마크·좋아요 필터를 서브쿼리 대신 글 id 집합으로 거름 ([#218](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/218))

### 2026-11-16 (BE)
- 게시글 응답 데이터 구조 개선 및 북마크 저장 로직 포트 기반으로 리팩토링 ([#217](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/217))

### 2026-11-16 (BE)
- 댓글, 좋아요, 북마크 기능의 데이터 의존성을 개선하여 post 테이블을 직접 참조하지 않고 post 엔티티를 통해 처리하도록 리팩토링 ([#216](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/216))

### 2026-11-16 (BE)
- 회원 데이터 참조 구조 최적화 ([#215](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/215))
로그:
- refactor(member): 글·댓글·피드·알림이 회원 테이블을 직접 읽지 않고 member에 물음 ([#215](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/215))

### 2026-11-16 (BE)
- 인증 로직 최적화: 회원 테이블 조인을 제거하고 전용 객체 기반의 인증 확인 방식으로 개선 ([#214](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/214))

### 2026-11-16 (BE)
- 회원 탈퇴 로직 리팩토링 및 이벤트 기반의 데이터 삭제 구조 도입 ([#213](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/213))

### 2026-11-16 (FE)
- CloudFront Function 배포 자동화 및 검증 워크플로 구축 ([#632](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/632))

### 2026-11-16 (BE)
- 댓글 좋아요 기능을 interaction 패키지에서 comment 패키지로 이관하여 순환 참조를 제거하고 도메인 간 결합도를 낮춤 ([#211](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/211))

### 2026-11-16 (BE)
- 게시글 엔티티 구조 최적화 및 연관 관계 설계 개선
로그:
- refactor(post): 글이 카테고리 엔티티 대신 id 집합만 들고 이름은 category에 묻게 함 ([#210](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/210))

### 2026-11-16 (FE)
- 정적 리소스(JS/CSS)에 Brotli 사전 압축 방식을 도입하여 서버 부하 감소 및 응답 최적화 ([#630](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/630))

### 2026-11-16 (BE)
- 에러 응답 객체 관리 체계 개선 및 보안 설정의 결합도 완화
로그:
- refactor(global): ErrorResponse를 exception으로 옮기고 SecurityConfig가 auth 필터의 구체 타입을 모르게 함 ([#207](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/207))

### 2026-11-16 (BE)
- 비동기 작업 처리 로직을 인터페이스와 구현체로 분리하여 개발 환경에서의 실행 호환성 확보 ([#206](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/206))

### 2026-11-16 (FE)
- vendor 청크 최적화 및 terser 압축 적용을 통해 초기 로딩 자바스크립트 번들 사이즈 11.8% 감소 ([#628](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/628))

### 2026-11-16 (BE)
- 아키텍처 리팩토링 2단계: 시스템 안정성 보장을 위한 안전망(Safeguard) 3종 추가 구현 ([#204](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/204))

### 2026-11-16 (FE)
- 북마크 폴더 관리 시 비동기 응답 처리 로직을 개선하여, 폴더 창이 다시 열린 상태에서 이전 응답이 창을 강제로 닫던 경합 조건(Race Condition) 문제 해결 ([#627](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/627))

### 2026-11-16 (FE)
- 개발 의존성 패키지 보안 업데이트 및 버전 관리 최적화 ([#626](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/626))

### 2026-11-15 (BE)
- URL 검증, 메타데이터 추출, 미리보기 캐시 로직을 domain/linkpreview 패키지로 모듈화하여 도메인 응집도 향상 ([#203](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/203))

### 2026-11-15 (BE)
- 회원 관리 기능 모듈화 및 API 리팩토링
로그:
- refactor(auth): 계정 조회·수정·닉네임 확인 API를 member로 옮김 ([#202](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/202))

### 2026-11-15 (BE)
- 레이트리밋(Rate Limit) 저장소 구조 개선을 통한 Auth 테이블 의존성 제거 ([#201](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/201))

### 2026-11-15 (FE)
- Zod 의존성 버전 업데이트 및 스키마 경량화
  - Zod 라이브러리 4.6.7 버전 업데이트
  - 스키마 정의를 zod/mini로 이전하여 번들 사이즈 최적화 ([#624](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/624))

### 2026-11-13 (FE)
- 의존성 그룹(npm) 일괄 업데이트 및 빌드 환경 최적화 ([#618](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/618))

### 2026-11-13 (FE)
- 빌드 최적화를 위해 moduleSideEffects 범위를 src 디렉토리로 한정하여 번들 효율 개선 ([#619](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/619))

### 2026-11-12 (FE)
- 의존성 관리 정책 강화 및 Dependabot 자동화 적용
  - 보안 취약점 예방을 위해 운영 의존성 내 High 등급 권고 발생 시 PR 병합을 차단하도록 CI 설정
  - npm Dependabot을 통한 월간 의존성 자동 업데이트 주기 설정 ([#610](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/610))

### 2026-11-12 (FE)
- React Router 버전 업데이트를 통한 보안 취약점(Open Redirect) 해결 ([#607](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/607))

### 2026-11-12 (FE)
- 페이지네이션 API 스펙 변경 대응
로그:
- chore(shared): BE가 page를 무시하게 바뀐 생성 스펙을 다시 받음 ([#604](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/604))

### 2026-11-12 (BE)
- 게시글 조회 시 페이지네이션 로직에서 불필요한 예외 처리 코드를 제거하여 페이지 파라미터 무시 처리 및 코드 간소화 ([#198](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/198))

### 2026-11-12 (FE)
- 사용하지 않는 API 경로 및 타입 정의를 제거하여 코드 베이스 최적화 ([#602](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/602))

### 2026-11-12 (BE)
- 게시글 목록 조회 시 페이징 처리 방식 최적화 및 잘못된 페이지 요청에 대한 예외 처리 강화
로그:
- refactor(post): 세 목록의 옛 page 조회를 지우고 page 요청은 400으로 끝냄 ([#196](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/196))

### 2026-11-12 (FE)
- 빌드 설정 최적화: vite.config.ts 내 불필요한 설정 제거를 통한 빌드 구성 간소화 ([#601](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/601))

### 2026-11-11 (FE)
- 인증 상태 변경 시 기존 게시글 페이지가 오류 또는 안내 화면으로 고정되는 문제 해결 ([#598](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/598))

### 2026-11-11 (FE)
- 상세 페이지 조회수 기능을 서버 데이터 기반으로 동기화하고, 개발 환경에서의 불필요한 조회수 중복 증가 방지 처리 ([#596](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/596))

### 2026-11-11 (BE)
- 조회수 중복 집계 방지 로직 구현 ([#194](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/194))
  - Redis를 활용하여 동일 회원 또는 동일 IP의 게시글 조회 요청을 일일 1회로 제한
  - 조회수 카운트의 정확도 향상 및 어뷰징 방지 처리

### 2026-11-10 (FE)
- 표준 뒤로가기 훅을 도입하여 메뉴, 로그인, 이미지 확대, 폰 검색창의 네비게이션 로직 통합 및 리팩토링 ([#595](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/595))

### 2026-11-10 (FE)
- 폰 세로 모드에서 북마크 폴더 선택 시트의 높이를 폴더 개수와 관계없이 일관된 크기로 개선 ([#594](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/594))

### 2026-11-10 (FE)
- 모바일 및 데스크톱 환경에서 북마크 폴더 선택 창이 뒤로가기 동작을 통해 정상적으로 닫히도록 개선 ([#592](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/592))

### 2026-11-10 (BE)
- 운영 요청 처리 방식을 MockMvc에서 serverless-java-container로 마이그레이션하여 Lambda 환경 최적화 ([#192](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/192))

### 2026-11-07 (FE)
- 공유 테스트 스위트의 불안정성 해결 및 테스트 전제 조건 최적화 ([#587](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/587))

### 2026-11-07 (FE)
- 배럴 파일(barrel files) 사용을 원천 차단하여 번들 사이즈 최적화 및 의존성 관계 단순화
  - 린트 설정을 통해 index 파일을 통한 재내보내기(re-export) 구조를 강제 금지하도록 규칙 강화

### 2026-11-07 (FE)
- 모바일 메뉴의 상태 관리 로직을 개선하여 페이지 이동 후 복귀 시 메뉴가 비정상적으로 유지되던 문제 해결 ([#585](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/585))

### 2026-11-07 (BE)
- 프론트엔드 Orval 제거에 따른 API 문서 및 관련 주석 현행화 ([#184](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/184))

### 2026-11-07 (FE)
- 불필요한 의존성 제거를 통한 번들 사이즈 최적화 ([#582](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/582))

### 2026-11-07 (BE)
- Lambda를 통한 비정상 주소 처리 로직을 이전 상태로 롤백 ([#182](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/182))

### 2026-11-07 (FE)
- useLoginDialog 뮤테이션의 안정성 확보를 위한 테스트 케이스 추가 및 커버리지 강화 ([#578](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/578))

### 2026-11-07 (FE)
- usePostDetail 뮤테이션 테스트 코드 보강을 통한 데이터 일관성 및 안정성 강화

### 2026-11-07 (FE)
- usePostCardBookmarkFolderDialog 뮤테이션의 안정성 확보를 위한 테스트 케이스 추가 ([#575](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/575))

### 2026-11-06 (FE)
- 댓글 수정 시 코드 블록 내 이미지 URL이 첨부 파일로 정상적으로 이전되지 않던 오류 수정 ([#574](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/574))

### 2026-11-06 (FE)
- usePostCard 뮤테이션 커버리지 강화를 위한 테스트 코드 보완 ([#573](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/573))

### 2026-11-06 (BE)
- 쿼리 파싱 로직 개선을 통한 검색 정확도 향상
로그:
- fix(lambda): 쿼리의 +를 공백으로 읽어 두 단어 검색 누락을 고침 ([#177](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/177))

### 2026-11-06 (FE)
- useBookmarkPage 커밋 관련 예외 케이스 커버를 위한 테스트 코드 보강

### 2026-11-06 (FE)
- 코드 블록 내 이미지 요소를 이미지 뷰어 대상 및 인덱스 카운트에서 제외하여 뷰어 기능 최적화 ([#571](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/571))

### 2026-11-06 (BE)
- 인프라 문서화: 스냅샷 워밍업의 대상 범위 및 3회 수행에 대한 기술적 근거 구체화 ([#175](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/175))

### 2026-11-06 (FE)
- 이미지 다중 업로드 시 식별을 위해 확대 및 삭제 버튼에 순번 동적 할당 기능 구현 ([#569](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/569))

### 2026-11-06 (BE)
- LambdaHandler의 MockMvc 테스트 환경 설정 및 문서 기술 내용 최적화
로그:
- docs(infra): LambdaHandler의 MockMvc 경위 주석과 문서의 낡은 값을 바로잡음 ([#173](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/173))

### 2026-11-06 (FE)
- 다국어 지원 대응 및 코드 품질 개선
로그:
- fix(shared): 화면의 영어 글자를 한국어로 바꾸고 린트로 막음 ([#566](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/566))

### 2026-11-06 (FE)
- 뮤테이션을 사용하는 커스텀 훅 테스트 코드 리팩토링 및 안정성 강화 ([#565](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/565))

### 2026-11-06 (FE)
- 글 카드 내 댓글 링크 경로 및 첨부 이미지 파일명 출력 오류 수정 ([#564](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/564))

### 2026-11-06 (FE)
- 접근성 문구 다국어 처리 및 린트 강제화를 통한 코드 품질 개선 ([#561](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/561))

### 2026-11-06 (FE)
- 버튼 컴포넌트의 접근성 및 직관성 개선: 버튼 라벨을 실제 동작 기반으로 수정하여 상태와 수치 정보가 명확히 전달되도록 최적화 ([#560](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/560))

### 2026-11-06 (FE)
- 모바일 메뉴 접근성 및 UI 개선
  - 닫힌 모바일 메뉴의 가시성 처리 및 열린 상태에서의 포커스 제어와 Esc 키 종료 기능 구현 ([#558](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/558))

### 2026-11-06 (FE)
- 공용 컴포넌트 명칭 수정 (Alert → AlertDialog)

### 2026-11-06 (FE)
- 피드 필터 및 폴더 사이드바 명칭 리팩토링 ([#556](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/556))

### 2026-11-06 (FE)
- 컴포넌트 명칭 최적화: 스피너 및 맨 위로(Scroll-to-top) 버튼의 컴포넌트 명칭을 실제 역할과 일치하도록 리팩토링 ([#555](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/555))

### 2026-11-06 (FE)
- 공유 UI 컴포넌트 명칭 최적화 ([#554](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/554))
로그:
- refactor(shared): 실제와 다른 작은 UI 이름 3개를 고침 ([#554](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/554))

### 2026-11-06 (FE)
- 필터 칩의 활성 상태 정보를 스크린 리더에서 인식할 수 있도록 접근성 개선 ([#553](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/553))

### 2026-11-06 (FE)
- ActionChip 컴포넌트 분리 및 UI 용어집 도입을 통한 코드 재사용성 및 유지보수성 향상 ([#552](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/552))

### 2026-11-05 (BE)
- 복원 후 초기 작업 발행 프로세스의 구간별 소요 시간 로깅 도입 ([#168](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/168))

### 2026-11-05 (FE)
- 커서 기반 페이지네이션 도입 및 북마크 정렬 로직 최적화 ([#549](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/549))

### 2026-11-05 (BE)
- 인프라 초기화 성능 개선 및 복원 후 서비스 가용성 최적화
로그:
- perf(infra): 복원 뒤 첫 작업 발행 지연을 줄이려 AWS SDK를 스냅샷 전에 데움 ([#166](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/166))

### 2026-11-05 (BE)
- 의미 검색 기능의 페이징 안정성 개선
로그:
- fix(post): 의미 검색 cursor의 점수 키를 정수로 바꿔 쪽 경계 중복을 없앰 ([#165](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/165))

### 2026-11-05 (BE)
- 게시글 목록 조회 성능 향상을 위한 커서 기반 페이징(Cursor-based Pagination) 도입 및 기존 페이지네이션 호환성 유지 ([#164](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/164))

### 2026-11-05 (FE)
- 인증 이메일 보호 정책 문서 반영 및 API 스펙 최신화

### 2026-11-05 (BE)
- 이메일 평문 저장 정책 수립 및 데이터 유출 보안 강화
로그:
- feat(auth): 이메일 컬럼 평문 유지를 정하고 유출 지점을 막음 ([#161](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/161))

### 2026-11-05 (FE)
- 등록 및 메일 전송 요청 실패 시 동일 키를 사용하여 재요청하도록 로직 개선 ([#546](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/546))

### 2026-11-05 (BE)
- 게시글, 댓글, 메일 요청 시 Idempotency-Key 헤더를 필수값으로 설정하여 중복 요청에 대한 처리 안정성 및 데이터 정합성 강화 ([#158](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/158))

### 2026-11-05 (FE)
- 쓰기 요청 재시도 로직 도입 및 오류 상황에 대한 사용자 안내 고도화 ([#543](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/543))

### 2026-11-05 (FE)
- 삭제된 항목에 대한 중복 삭제 시도 시 사용자 알림 및 화면 갱신 처리 개선 ([#542](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/542))

### 2026-11-05 (FE)
- 북마크 폴더 생성 시 중복 이름 검증 로직 강화: 이미 삭제된 폴더명 재사용 시 발생하는 예외 상황을 처리하고 사용자에게 명확한 가이드를 제공하도록 개선 ([#541](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/541))

### 2026-11-05 (FE)
- 게시물 삭제 시 응답 처리 로직 개선 및 예외 상황 대응 안내 로직 추가 ([#538](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/538))

### 2026-11-05 (BE)
- 조회수 및 열람 기록 처리를 위한 POST /post/{id}/view 엔드포인트 분리 ([#159](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/159))

### 2026-11-04 (FE)
- E2E 테스트 서버의 포트 할당 로직을 개선하여 세션 간 충돌 방지 및 안정성 확보 ([#532](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/532))

### 2026-11-04 (FE)
- 모바일 환경에서의 상세 페이지 리소스 로딩 최적화
  - 피드 내 첫 썸네일 이미지 렌더링 이후로 상세 페이지 청크 로딩 시점을 지연시켜 초기 로딩 성능 개선 ([#529](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/529))

### 2026-11-04 (FE)
- 북마크 폴더명 입력 시 현재 글자 수와 제한 글자 수(15자)를 실시간으로 표시하는 기능 구현 ([#526](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/526))

### 2026-11-04 (FE)
- 피드 상세 페이지 초기 로딩 시 레이아웃 빈 화면 현상 개선 및 렌더링 성능 최적화 ([#525](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/525))

### 2026-11-04 (FE)
- 댓글 및 답글 작성·수정 UI에 실시간 글자 수 표기 기능 추가 ([#521](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/521))

### 2026-11-03 (FE)
- 북마크 폴더 선택 UI 개선 및 레이아웃 최적화 ([#515](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/515))

### 2026-11-03 (FE)
- 북마크 폴더 삭제 로직 최적화 및 상태 처리 개선 ([#511](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/511))

### 2026-11-03 (FE)
- 북마크 페이지 내 폴더 목록 데이터 로드 실패 시 안내 문구 및 재시도 기능 구현 ([#510](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/510))

### 2026-11-03 (FE)
- 모바일 폴더 시트 UI 개선 및 딤 영역 인터랙션 최적화 ([#509](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/509))

### 2026-11-03 (FE)
- 북마크 폴더 선택 시 데이터 로드 실패에 대한 예외 처리 및 재시도 기능 구현 ([#508](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/508))

### 2026-11-03 (FE)
- 이메일 인증 화면의 로그인 상태 판별 로직을 로그인 플래그 기반에서 정상적인 인증 상태 확인 방식으로 개선 ([#503](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/503))

### 2026-11-03 (FE)
- 폼 상태 관리 최적화 및 린트 안정성 확보
  - `watch()`를 `useWatch`와 `subscribe` 방식으로 전환하여 React Hook 규칙 위반 가능성 제거 및 렌더링 성능 개선 ([#501](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/501))

### 2026-11-03 (FE)
- 에러 상태 관리 개선: 조회 실패 화면 이탈 후 재진입 시 이전 에러를 유지하지 않고 데이터를 다시 요청하도록 로직 수정 ([#500](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/500))

### 2026-11-03 (FE)
- 북마크 폴더 선택 UI 성능 최적화: 새 폴더명 입력 시 불필요한 목록 리렌더링 방지 ([#499](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/499))

### 2026-11-03 (FE)
- 카드 Hover 시 데이터 사전 로딩 실패 대응 개선
  - 카드 Hover 시 데이터 사전 로딩이 실패하더라도 에러 토스트를 노출하지 않도록 수정하여 사용자 경험을 개선하고, 상세 페이지 진입 시 데이터를 다시 요청하도록 로직을 변경함 ([#495](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/495))

### 2026-11-02 (FE)
- 요청 실패 시 토스트 메시지 유지 및 재시도 버튼 추가
로그:
- feat(shared): 요청 중 떠난 뒤 실패하면 닫을 때까지 남는 토스트와 돌아갈 버튼 ([#487](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/487))

### 2026-11-02 (FE)
- 토스트 메시지 줄바꿈 처리 및 폰트 설정 최적화 ([#489](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/489))

### 2026-11-02 (FE)
- 회원 가입 및 탈퇴 프로세스 안내 강화
  - 가입 시 중복 계정 발생 경우에 대한 탈퇴 취소 방법 안내 추가
  - 탈퇴 안내 페이지 내 재가입 정책 정보 명시를 통한 사용자 경험 개선

### 2026-11-02 (BE)
- 회원 탈퇴 후 동일 이메일 재가입 정책 수립 및 회귀 테스트 케이스 구현 ([#156](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/156))

### 2026-11-02 (FE)
- API 계층의 Zod 스키마 재수출 및 동적 import를 최적화하고, API 입력 제한 설정을 코드 사양과 일치하도록 정비 ([#483](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/483))

### 2026-11-02 (FE)
- 회원 탈퇴 API 엔드포인트 변경 및 관련 로직 수정 ([#482](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/482))

### 2026-11-02 (BE)
- API 명세 표준화 및 예외 처리 가이드 강화
    - FE 계약 테스트 방식에 맞춰 입력값 유효성 검증 문서 및 주석 규격 동기화
    - 폴더 생성 시 발생하는 400 에러 상황에 대한 상세 설명 및 대응 가이드 보강

### 2026-11-02 (BE)
- 인증 관련 DELETE 요청을 POST /.../deletion으로 변경하여 안정성 및 일관성 확보 ([#154](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/154))

### 2026-11-02 (FE)
- 회원가입 프로세스 개선: 가입 요청 중 이탈 방지 로직 적용 및 요청 중 상태를 명확히 알리는 확인창 문구 도입 ([#481](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/481))

### 2026-11-02 (BE)
- 인증 및 비밀번호 재설정 메일 내 연결 경로를 FE 라우팅 경로(/auth/...)로 최적화하여 사용자 접근성 개선 ([#153](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/153))

### 2026-11-02 (FE)
- Orval과 Zod를 활용하여 백엔드 입력 제약 상수를 자동 생성하고, 이를 기반으로 계약 테스트를 도입하여 데이터 정합성 검증 강화 ([#480](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/480))

### 2026-11-02 (FE)
- 데모 계정 도입 및 계정 설정 접근 제어 로직 구현
  - 데모 계정 로그인 기능 추가
  - 계정 설정 접근 시 권한 거부 안내 모달/메시지 처리 구현 ([#479](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/479))

### 2026-11-02 (BE)
- OpenAPI 명세에 요청 입력 제한 사항을 반영하고, 비밀번호 유효성 검사 정규식을 통합하여 관리 효율성 및 유지보수성을 개선함 ([#152](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/152))

### 2026-11-02 (BE)
- 역할 및 권한 관리 시스템 도입
- 데모 계정 대상 계정 설정 API 접근 제한(403) 적용

### 2026-11-02 (FE)
- 비밀번호 변경 시 모든 기기 재로그인 필요 안내 문구 추가를 통한 보안 정보 가독성 개선

### 2026-11-01 (FE)
- PR 템플릿에 본문 필수 절 검사 로직 및 "의도 대비 결과" 항목 추가 ([#474](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/474))

### 2026-11-01 (FE)
- 최근 검색어 삭제 시 목록이 잔존하는 UI 오류 수정 ([#470](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/470))

### 2026-10-31 (BE)
- 북마크 목록 조회 기능의 데이터 정합성 보장을 위해 PostgreSQL 기반의 통합 테스트 환경 구축 및 검증 완료 ([#144](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/144))

### 2026-10-31 (FE)
- 댓글 강조 UI 개선: 원글 이동 시 적용되던 배경 강조 효과를 부드러운 페이드인 애니메이션으로 변경하여 사용자 경험 최적화 ([#463](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/463))

### 2026-10-30 (BE)
- Lambda 배포용 JAR 파일의 무결성 검증을 위한 verifyShadowJar 태스크 도입 ([#140](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/140))

### 2026-10-30 (BE)
- 빌드 시스템 최적화 및 의존성 업데이트
로그:
- build: Gradle 9.8.2로 올리고 Shadow 플러그인을 com.gradleup.shadow 9.6.1로 옮김 ([#139](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/139))

### 2026-10-30 (BE)
- Google HTTP Client Jackson2 라이브러리 버전 업데이트 및 보안 취약점 보완

### 2026-10-30 (BE)
- CI/CD 파이프라인을 개선하여 읽기 전용 Swagger UI를 GitHub Pages에 자동 배포하도록 설정 ([#134](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/134))

### 2026-10-30 (FE)
- Storybook 배포 환경을 운영 도메인에서 GitHub Pages로 분리하여 인프라 효율성 최적화 ([#459](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/459))

### 2026-10-30 (BE)
- Gradle 의존성 버전 업데이트를 통한 빌드 환경 최적화
  로그:
  - build(deps): Bump the gradle-minor-patch group across 1 directory with 8 updates ([#118](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/118))

### 2026-10-30 (FE)
- Vitest 의존성 버전 업데이트를 통한 보안 취약점 해결
로그:
- build(deps): Vitest를 4.1.12로 올려 보안 권고 2건 해소 ([#458](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/458))

### 2026-10-30 (BE)
- Kotlin 빌드 안정성 개선: ktlint 실행 시 프로젝트 설정과 무관하게 지정된 컴파일러를 사용하도록 빌드 환경 최적화 ([#133](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/133))

### 2026-10-30 (FE)
- Storybook 10.6.5 업데이트를 통한 개발 서버 보안 취약점 해결

### 2026-10-30 (FE)
- API 스펙 경로 및 타입 정의를 specClient로 이관하여 코드 구조 최적화 및 관리 효율성 개선 ([#456](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/456))

### 2026-10-30 (FE)
- MSW 핸들러의 타입 안정성 강화 및 백엔드 API 스펙 연동 검증 로직 도입 ([#455](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/455))

### 2026-10-30 (BE)
- CI 파이프라인에 oasdiff 기반 API 변경 감지 도입 ([#131](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/131))
  - PR 생성 시 운영 환경의 OpenAPI 스펙과 변경 사항을 비교하여, FE에 영향을 주는 하위 호환성 위반(Breaking Changes)을 사전 차단하는 검증 단계 추가

### 2026-10-29 (FE)
- 사용하지 않는 `restoreAuth` 로직 제거를 통한 코드 베이스 최적화 및 유지보수성 개선

### 2026-10-29 (FE)
- 디자인 시스템 유지보수성 향상을 위한 무채색 색상 토큰 구조 최적화 ([#452](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/452))

### 2026-10-29 (FE)
- 인증 만료 상태의 앱 접근 시 사용자 안내 로직 구현 ([#451](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/451))

### 2026-10-28 (FE)
- Supabase 이미지 변환 실패 시 대체 처리를 통한 댓글 이미지 렌더링 오류 수정 ([#447](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/447))

### 2026-10-28 (FE)
- 세로 태블릿 환경에서의 UI 레이아웃 대응 및 터치 버튼 가시성 최적화 ([#446](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/446))

### 2026-10-28 (FE)
- Windows 및 안드로이드 환경의 키보드 입력 오류를 수정하여 Ctrl+Enter 단축키를 통한 댓글 등록 기능을 개선함 ([#445](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/445))

### 2026-10-28 (FE)
- 인증 토큰 만료 시 발생하는 무한 루프 및 요청 대기 현상 해결 ([#444](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/444))

### 2026-10-28 (FE)
- 앱 초기 로딩 성능 최적화: 앱 시작 스크립트에서 불필요한 zod 라이브러리 대기 로직을 제거하여 실행 속도 개선 ([#442](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/442))

### 2026-10-28 (FE)
- `cn()` 유틸리티 함수 로직 개선을 통해 클래스 네임 충돌 및 토큰 매핑 오류 해결 (폰트 크기 및 색상 스타일 정상화)

### 2026-10-28 (FE)
- 터치 환경에서의 사용자 경험 최적화를 위해 키보드 단축키 힌트 노출 로직 개선 ([#438](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/438))

### 2026-10-28 (FE)
- 북마크 폴더 관리 기능 개선 및 모바일 UI 최적화
  - 북마크 폴더 상세 페이지 내 제목 수정 기능 추가
  - 모바일 환경을 위한 정렬 아이콘 UI 추가 및 레이아웃 개선

### 2026-10-28 (FE)
- 북마크 폴더 이름 길이에 따른 UI 레이아웃 불일치 문제 해결 ([#436](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/436))

### 2026-10-28 (FE)
- innerWidth 기반 화면 폭 판정 로직에 대한 린트 규칙 적용으로 코드 안정성 강화 ([#435](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/435))

### 2026-10-28 (FE)
- 공유 컴포넌트의 글꼴 크기 변경에 따른 레이아웃 및 폭 판정 오류 해결 ([#434](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/434))

### 2026-10-27 (FE)
- 초기 로딩 성능 최적화를 위해 폰트 프리로드 개수를 19개에서 5개로 최적화 ([#425](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/425))

### 2026-10-27 (FE)
- 북마크 내 폴더 고정 기능 구현을 통해 자주 사용하는 폴더 접근성 개선 ([#430](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/430))

### 2026-10-27 (FE)
- 글 등록·수정 화면 내 '맨 위로 이동' 버튼 노출 로직 수정 ([#429](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/429))

### 2026-10-27 (FE)
- 게시글 상세 페이지 호출 시, hover 미리 받기 과정에서 발생하는 404 에러에 대한 재시도 로직을 제거하여 불필요한 네트워크 요청 최적화

### 2026-10-27 (FE)
- 공유 라이브러리 및 커맨드 문서 최신화 ([#427](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/427))

### 2026-10-27 (BE)
- 북마크 폴더 이름 최대 글자 수 제한 변경 ([#128](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/128))
로그:
- feat(bookmark): 폴더 이름 상한을 100자에서 15자로 낮춰 FE와 맞춤 ([#128](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/128))

### 2026-10-27 (FE)
- 북마크 폴더명 UI 개선: 텍스트 제한(15자) 및 줄바꿈 처리를 통한 가독성 향상 ([#424](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/424))

### 2026-10-26 (FE)
- 게시글 상세 페이지 접근 시 브라우저 탭 제목이 해당 게시글의 제목으로 동적 변경되도록 개선 ([#422](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/422))

### 2026-10-26 (FE)
- 피드 및 상세 페이지 데이터 요청 시 페이지 청크 단위를 적용하여 네트워크 효율성 개선 ([#421](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/421))

### 2026-10-26 (BE)
- OAuth2 클라이언트 의존성 제거에 따른 보안 강화 및 운영 환경 내 개발용 인증 정보 비활성화
로그:
- fix(auth): oauth2-client 제거로 켜진 Boot 기본 사용자와 운영 로그의 개발용 비밀번호를 끔 ([#126](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/126))

### 2026-10-26 (BE)
- 불필요한 의존성 및 미사용 Repository 메서드 제거와 코드 리팩토링 ([#124](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/124))

### 2026-10-26 (BE)
- SSRF 보안 정책 강화 및 회원 조회와 폴더 생성 로직의 예외 처리 최적화 ([#123](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/123))

### 2026-10-26 (BE)
- 운영 앱 로그 포맷을 요청 ID가 포함된 단일 라인 JSON 형식으로 개선하여 로그 추적성 및 가독성 향상

### 2026-10-26 (FE)
- 검색 엔진 최적화(SEO) 강화를 위해 사이트 메타 설명(meta description) 설정 기능 추가 ([#420](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/420))

### 2026-10-26 (BE)
- Lambda 환경 내 Tomcat 8080 포트 바인딩 최적화 및 멀티값 응답 헤더 처리 이슈 해결 ([#121](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/121))

### 2026-10-26 (FE)
- OpenAPI 3.1 스펙 반영 및 springdoc 2.10.0 업데이트 ([#419](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/419))

### 2026-10-26 (BE)
- 의존성 업데이트를 통한 보안 취약점 해결 및 라이브러리 버전 최적화
로그:
- fix(deps): 보안 권고 3건이 걸린 Spring Boot 3.5.8·springdoc 2.7.0을 3.5.16·2.10.0으로 ([#116](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/116))

### 2026-10-26 (FE)
- 인증 관련 알림 권한 요청 로직 개선
  - 앱 초기 실행 및 비밀번호 변경 시 불필요한 알림 권한 요청 프로세스 제거를 통해 사용자 경험 개선

### 2026-10-26 (FE)
- 백엔드 표준 예외 및 생성 응답 상태코드(201) 정책에 맞춘 OpenAPI 규격 호환성 업데이트 ([#415](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/415))

### 2026-10-26 (FE)
- 외부 리소스 요청 시 보안 강화를 위한 COEP(Cross-Origin-Embedder-Policy) 헤더 적용 ([#414](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/414))

### 2026-10-26 (BE)
- 생성 API의 HTTP 상태 코드 201 적용 및 댓글 좋아요 응답 스키마 구조화 ([#115](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/115))

### 2026-10-26 (BE)
- API 예외 처리 강화: 지원하지 않는 HTTP 메서드, 잘못된 Content-Type, 필수 파라미터 누락 시 발생하는 500 에러를 적절한 클라이언트 에러 응답으로 개선 ([#114](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/114))

### 2026-10-26 (BE)
- 레이어드 아키텍처 가이드라인 정립 및 패키지 의존성 검증 자동화 도입
로그:
- docs(arch): 레이어 골격·패키지 그래프를 문서로 정본화하고 검사로 고정 ([#113](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/113))

### 2026-10-25 (FE)
- OpenApi 명세 및 FCM 응답 데이터 호환성 업데이트를 통해 BE 점검 사항 반영 및 API 연동 안정성 확보

### 2026-10-25 (BE)
- 트랜잭션 경계 최적화 및 안정성 확보
  - 트랜잭션 경계 설정 오류가 의심되던 6개 케이스에 대해 재현 테스트 완료 및 코드 수정 ([#112](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/112))

### 2026-10-25 (BE)
- 인증 계층 리팩토링을 통한 사용자 식별 로직 표준화
로그:
- refactor(auth): 컨트롤러의 사용자 id 추출을 Authentication + getUserId()로 통일 ([#111](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/111))

### 2026-10-25 (BE)
- API 예외 처리 고도화 및 응답 코드 표준화
로그:
- fix(api): IllegalArgumentException 17곳을 의미 있는 예외로 바꿔 응답 코드를 바로잡음 ([#110](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/110))

### 2026-10-24 (BE)
- 스토리지가 응답하지 않을 때 발생하는 업로드 서명 요청의 무한 대기 현상 해결 ([#108](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/108))

### 2026-10-24 (BE)
- 백엔드 아키텍처 및 패턴 표준화 가이드라인 수립 및 자동 검사 로직 도입 ([#107](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/107))

### 2026-10-21 (FE)
- 게시글 저장 및 수정 시 페이지 이탈 방지 모달 로직 수정 ([#411](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/411))

### 2026-10-21 (FE)
- 게시글, 댓글, 북마크 폴더 삭제 기능에 대한 사용자 피드백 개선 및 삭제 성공 알림 토스트 메시지 구현 ([#410](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/410))

### 2026-10-20 (BE)
- 부적절한 Accept 헤더 요청 시 500 에러 대신 406 Not Acceptable 응답을 반환하도록 예외 처리 수정

### 2026-10-20 (BE)
- 인증 및 인가 로직 개선
로그:
- fix(auth): 만료된 토큰으로 피드를 조회하면 401 대신 비로그인 결과를 주던 문제 ([#104](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/104))

### 2026-10-19 (BE)
- 게시글 검색 정확도 개선: 영문 검색어 사용 시 검색어와 일치하는 전체 단어가 포함된 게시글이 우선 노출되도록 검색 알고리즘 최적화 ([#103](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/103))

### 2026-10-16 (FE)
- 인증 동기화 로직 개선: localStorage 접근 제한 환경에서 타 탭의 계정 변경 시 발생하는 요청 충돌 이슈 해결 및 데이터 무결성 강화 ([#406](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/406))

### 2026-10-16 (BE)
- 카테고리 목록 응답에 Cache-Control 헤더를 적용하여 브라우저 캐싱을 통한 성능 최적화 ([#102](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/102))

### 2026-10-16 (FE)
- 봇 글 숨기기 토글 시 피드 레이아웃 흔들림 현상 수정 ([#402](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/402))

### 2026-10-16 (BE)
- Spring Boot 내장 기능과 중복되는 DataSourceCracHook 제거를 통한 코드 구조 최적화 ([#100](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/100))

### 2026-10-16 (BE)
- 워밍 핑 중 발생하는 DB EAUTHTIMEOUT 오류 해결 및 연결 안정성 개선 ([#99](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/99))

### 2026-10-16 (FE)
- 인증 세션 충돌 방지 및 예외 처리 로직 개선 ([#399](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/399))

### 2026-10-16 (FE)
- 링크 등록 화면 진입 시 URL 입력 필드 자동 포커스 기능 추가 ([#400](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/400))

### 2026-10-15 (FE)
- 맨 위로 이동 버튼, 댓글 폼 버튼 인터랙션 및 카드 Hover 애니메이션 복구
로그:
- fix(shared): 맨 위로·댓글 폼 버튼 등장과 카드 hover 들림 애니메이션 되살리기 ([#394](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/394))

### 2026-10-15 (FE)
- 백엔드 리프레시 토큰 및 회원 인증 상태(409 Conflict)에 대한 API 명세 최신화 ([#393](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/393))

### 2026-10-15 (FE)
- 필터링 지연 시 기존 목록을 비활성화(dimmed)하고 로딩 상태를 표시하여 사용자 경험 개선 ([#390](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/390))

### 2026-10-15 (FE)
- 접근성 개선: '동작 줄이기' 설정 활성화 시 화면 전환 효과를 페이드 방식으로 최적화 ([#392](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/392))

### 2026-10-15 (BE)
- 인증 보안 강화: 리프레시 토큰 재발급 시 요청 주체와 토큰 소유자의 일치 여부를 검증하여 비정상적인 토큰 탈취 및 오남용 방지 ([#97](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/97))

### 2026-10-15 (FE)
- 인증 세션 관리 로직 개선: 계정 전환 시 이전 세션 정보가 유지되어 토큰 갱신이 잘못된 계정으로 수행되던 문제 해결 ([#391](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/391))

### 2026-10-15 (BE)
- 댓글 목록 조회 기능에 대한 Postgres 기반 통합 테스트 추가 및 검증 로직 구현 ([#96](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/96))

### 2026-10-15 (FE)
- 내 댓글 카드 호버 시 원글 및 댓글 데이터 프리페칭 기능 구현 ([#387](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/387))

### 2026-10-15 (FE)
- 피드 필터 로딩 시 발생하는 버그 3건 수정 및 안정성 개선 ([#385](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/385))

### 2026-10-15 (BE)
- 실 DB 테스트 환경 관련 주석 현행화 ([#95](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/95))

### 2026-10-14 (FE)
- 인증 상태 동기화 로직 개선을 통해 멀티 탭 환경에서의 세션 충돌 방지 및 요청 무결성 확보 ([#381](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/381))

### 2026-10-14 (FE)
- 피드 범위 필터에 '좋아요한' 옵션을 추가하여 사용자가 좋아요를 누른 게시글만 필터링하여 조회할 수 있도록 개선 ([#382](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/382))

### 2026-10-14 (FE)
- 동작 줄이기(Reduce Motion) 설정 사용자를 위한 즉시 스크롤 이동 기능 적용 ([#379](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/379))

### 2026-10-14 (BE)
- 게시글 목록 조회 API에 `filter=isLiked` 파라미터를 추가하여 사용자가 좋아요한 게시글만 필터링하여 조회하는 기능 구현 ([#94](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/94))

### 2026-10-14 (FE)
- 브라우저 뒤로가기 시 이전 화면을 즉시 복원하도록 HTML 캐시 정책을 no-cache로 설정하여 사용자 경험 개선 ([#377](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/377))

### 2026-10-14 (FE)
- 카드 댓글 인터랙션 최적화: 댓글 아이콘 클릭 시 작성 폼으로 자동 스크롤 및 선제적 데이터 페칭 구현 ([#375](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/375))

### 2026-10-14 (FE)
- Broadcast Channel API를 활용하여 브라우저 탭 간 실시간 인증 상태 동기화 및 뒤로가기 시 로그인 상태 복원 로직 구현 ([#376](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/376))

### 2026-10-14 (FE)
- CloudFront 인프라 설정의 스냅샷 관리 및 변경 사항 추적 기능 도입 ([#374](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/374))

### 2026-10-14 (FE)
- React Query의 기본 동작인 window focus 시 재조회(refetchOnWindowFocus) 설정을 복원하여 탭 복귀 시 데이터 최신성 유지하도록 개선 ([#373](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/373))

### 2026-10-14 (FE)
- 배포 프로세스 개선을 통한 폰트 리소스 관리 최적화
  - 폰트 파일 매 배포 시 재업로드 로직 적용
  - 이전 버전 폰트 파일의 7일 보존 정책 수립 ([#371](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/371))

### 2026-10-14 (FE)
- 폰트 최적화 및 에셋 용량 절감
  - 폰트 경로 버전 관리 적용 및 미사용 폰트(11MB) 제거를 통한 빌드 효율 개선 ([#370](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/370))

### 2026-10-14 (FE)
- 빌드 최적화 및 정적 자산 관리 정책 개선
- 번들 분석 파일 비공개 전환 및 .gz 압축 파일 제거
- 오래된 정적 자산 자동 정리 주기(7일) 설정 적용

### 2026-10-14 (FE)
- 앱 및 탭 전환 시점의 신규 배포 확인 로직 보완을 통해 최신 버전 유지 기능 강화

### 2026-10-14 (FE)
- API 명세 최신화 및 미사용 코드 제거
  - BE의 POST 토글 제거 사항을 OpenAPI 스키마 및 관련 API 문서에 반영하여 기술 부채 해소 ([#367](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/367))

### 2026-10-14 (BE)
- FCM 토큰 관리 로직 내 데이터베이스 스키마 및 주석 일관성 개선
로그:
- docs(fcm): fcm_tokens.user_id에 FK가 없다는 틀린 주석 바로잡기 ([#93](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/93))

### 2026-10-14 (BE)
- 좋아요 및 북마크 관련 레거시 POST 토글 API 제거를 통한 인터랙션 로직 최적화 및 코드 정리 ([#92](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/92))

### 2026-10-14 (FE)
- 배포 프로세스 최적화 및 런타임 안정성 개선
  - 배포 중 발생하는 화이트 아웃 현상 및 Chunk load error 대응을 위한 배포 전략 수정 ([#366](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/366))

### 2026-10-14 (BE)
- PostgreSQL 기반의 데이터베이스 통합 테스트 환경 구축
로그:
- test(infra): 저장소 쿼리를 실제 Postgres로 검증하는 통합 테스트 도입 ([#91](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/91))

### 2026-10-14 (FE)
- 북마크 폴더 삭제 시 동기화 로직을 개선하여 타 기기에서 추가한 폴더 데이터 유지 기능 구현 ([#364](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/364))

### 2026-10-14 (BE)
- 폴더 제거 시 빈 북마크를 함께 처리하는 `removeBookmarkIfEmpty` 옵션 추가 ([#89](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/89))

### 2026-10-14 (BE)
- 사용하지 않는 FCM 토큰 삭제 메서드 제거를 통한 코드 베이스 최적화

### 2026-10-14 (FE)
- 북마크 폴더 이동 시 미분류 저장 로직 및 관련 토스트 메시지 오류 수정 ([#363](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/363))

### 2026-10-14 (FE)
- noindex 메타 태그의 사전 적용을 통해 안내 화면 테스트의 flaky 현상 해결

### 2026-10-14 (FE)
- 북마크 상태 관리 최적화 및 네트워크 요청 효율화
- 로그:
  - fix(interaction): 북마크 저장·해제를 상태 지정형으로 바꾸고 한 줄로 전송 ([#358](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/358))

### 2026-10-13 (BE)
- 게시글 북마크 기능 고도화: 상태 지정형 PUT 및 DELETE 메서드 도입을 통한 북마크 관리 효율화 ([#85](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/85))

### 2026-10-13 (FE)
- 입력 레이어의 가드 처리 로직 개선을 통해 E2E 테스트의 안정성 확보 및 Flaky 현상 해결

### 2026-10-13 (BE)
- 데이터 정합성 보장을 위해 연관 데이터 삭제 로직을 일괄 DELETE 쿼리로 최적화하여 동시성 제어 실패 문제 해결

### 2026-10-13 (FE)
- API 요청 최적화: 불필요한 빈 본문(empty body) 전송을 제거하여 네트워크 페이로드 개선 ([#352](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/352))

### 2026-10-13 (FE)
- Playwright 테스트 환경 안정성 강화 및 린트 설정 개선
  - 테스트 코드 내 `.only` 사용을 금지하는 `forbidOnly` 설정 추가
  - 린트 규칙을 통해 테스트 건너뛰기 및 단독 실행 방지 ([#350](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/350))

### 2026-10-13 (BE)
- 게시글 및 댓글 좋아요 기능 개선: 상태 지정형 PUT 및 DELETE 메서드 도입을 통한 API 명세 최적화 ([#80](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/80))

### 2026-10-13 (FE)
- PR 단위 뮤테이션 테스트 도입 및 결과 비차단 보고 기능 구현 ([#349](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/349))

### 2026-10-13 (BE)
- 좋아요 및 북마크 토글 기능의 동시 요청 처리 로직을 개선하여 500 에러 발생 문제를 해결 ([#79](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/79))

### 2026-10-13 (FE)
- 좋아요 기능의 안정성 확보를 위한 낙관적 업데이트(Optimistic Update) 응답 전 상태 처리 및 롤백 로직 테스트 코드 보강

### 2026-10-13 (FE)
- Playwright 버전 1.64.0 업데이트를 통한 Ubuntu 26.04 러너 환경 대응 및 E2E 테스트 안정성 확보 ([#343](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/343))

### 2026-10-12 (BE)
- 게시글 좋아요 토글 API 응답에 현재 좋아요 개수(`likeCount`) 필드 추가 ([#74](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/74))

### 2026-10-12 (BE)
- 게시글, 댓글, 상호작용 조회 시 created_at 값이 동일할 경우 발생하는 비결정적 정렬 문제를 식별자(ID) 기반 정렬을 추가하여 해결 ([#75](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/75))

### 2026-10-12 (FE)
- API 요청 제한 시 적절한 보안 정책 차단 안내 메시지 노출 기능 구현 ([#336](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/336))

### 2026-10-12 (FE)
- 인증 토큰 갱신 시 탭 간 충돌 방지를 위한 백엔드 10초 유예 로직 적용 및 운영 환경 스펙 문서 현행화 ([#334](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/334))

### 2026-10-12 (BE)
- 인증 시스템의 동시성 제어 개선 및 세션 유지 안정화
로그:
- fix(auth): 여러 탭 동시 토큰 갱신 시 전부 로그아웃되던 문제에 10초 유예 ([#71](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/71))

### 2026-10-12 (FE)
- 토큰 갱신 로직의 경쟁 상태(Race Condition)를 해결하여 인증 안정성 강화
  - 토큰 갱신 중 발생하는 401 에러에 대한 예외 처리 로직 보완 및 세션 유지 오류 수정 ([#333](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/333))

### 2026-10-06 (FE)
- 댓글 등록 및 수정 실패 시, 이미지 형식·용량·글자 수 제한·서버 연결 등 오류 원인을 버튼 상단에 안내하여 사용자 경험 개선 ([#330](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/330))

### 2026-10-05 (FE)
- 로그아웃 프로세스 내 불필요한 FCM 서버 삭제 요청 로직 제거 및 코드 리팩토링 ([#329](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/329))

### 2026-10-05 (FE)
- 이미지 업로드 처리 로직 개선 및 에러 핸들링 최적화
  - SVG 파일 업로드 시 링크로 표시되던 이슈 해결
  - 지원하지 않는 이미지 형식 업로드 시 서버 오류 대신 적절한 안내가 이루어지도록 예외 처리 개선 ([#325](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/325))

### 2026-10-05 (BE)
- 업로드 확장자 제한 및 댓글 관련 예외 처리 고도화
- 로그:
- feat(upload): 업로드 확장자 거부·댓글 없음·삭제된 댓글 수정에 원인별 에러 코드 ([#68](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/68))

### 2026-10-05 (BE)
- 미사용 이미지 리소스 자동 정리 스케줄러 도입
로그:
- feat(upload): 아무도 쓰지 않는 업로드 이미지를 4일마다 자동 정리 ([#67](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/67))

### 2026-10-05 (BE)
- 댓글 삭제 시 외부 이미지 URL과 연동된 파일이 함께 삭제되던 버그 수정 및 로직 최적화 ([#66](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/66))

### 2026-10-05 (FE)
- 잘못된 경로 접근 시 404 상태 코드 반환하도록 인프라 설정 개선
로그:
- feat(infra): 없는 경로(/oops, /.git/config 등)가 200 대신 404 상태로 응답하게 함 ([#324](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/324))

### 2026-10-05 (FE)
- 에러 페이지(403, 404, 500) 내 홈 버튼을 `<Link>` 컴포넌트로 리팩토링하여 사용자 경험 및 라우팅 효율 개선 ([#323](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/323))

### 2026-10-04 (FE)
- 가상 스크롤 훅의 렌더링 단계 내 ref 및 setState 호출 문제를 수정하여 컴포넌트 안정성 확보 ([#320](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/320))

### 2026-10-04 (FE)
- 드롭다운 컴포넌트의 상태 관리 구조를 ref 객체 전달 방식에서 상태 제어 함수를 제공하는 context 기반으로 리팩토링하여 결합도 개선 ([#319](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/319))

### 2026-10-04 (FE)
- 렌더링 중 발생하는 ref 부수 효과를 제거하고, 테스트 환경의 전역 변수 재할당 문제를 해결하여 코드 안정성 및 테스트 신뢰성 확보 ([#318](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/318))

### 2026-10-04 (FE)
- React effect 내 직접적인 상태 업데이트 패턴을 렌더링 중 계산(Render-time computation) 방식으로 최적화하여 렌더링 효율성 개선 ([#317](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/317))

### 2026-10-04 (FE)
- shared 훅 내의 부작용을 제거하고 렌더링 단계에서 값을 계산하도록 로직을 최적화하여 렌더링 안정성 향상 ([#316](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/316))

### 2026-10-04 (FE)
- React 공식 Hooks 규칙 도입 및 코드 정적 분석 강화
- ESLint 설정 업데이트를 통해 Hooks 사용 규칙(`react-hooks/rules-of-hooks`, `react-hooks/exhaustive-deps`)을 활성화하고, 기존 위반 사항에 대한 일괄 억제(suppression)를 적용하여 향후 코드 품질 유지 기반 마련 ([#315](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/315))

### 2026-10-04 (FE)
- useAlert 훅의 알림 스토어 구독 방식을 전체 상태에서 특정 액션으로 최적화하여 불필요한 리렌더링 방지 ([#314](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/314))

### 2026-10-04 (FE)
- 게시글 등록 폼 레이아웃 개선 및 링크 미리보기 UI 오류 수정
로그:
- fix(post): 등록 폼에서 링크 미리보기가 뜰 때 데스크톱 등록 버튼이 밀리지 않게 함 ([#313](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/313))

### 2026-10-03 (FE)
- 포스트 등록 및 수정 폼 내 URL 링크 미리보기 기능 구현 ([#310](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/310))

### 2026-10-03 (FE)
- 게시글 등록 및 수정 시 실패 원인을 UI 내 직관적인 가이드 메시지로 제공하여 사용자 경험 개선 ([#309](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/309))

### 2026-10-03 (BE)
- 게시글 작성 시 링크 미리보기 기능 구현 및 성능 최적화
  - 외부 URL 메타데이터 파싱 및 미리보기 API 개발
  - 10분 단위 캐싱 전략 적용을 통한 응답 속도 개선
  - URL 접근 실패 원인별 세분화된 에러 코드 정의를 통한 예외 처리 강화

### 2026-10-03 (FE)
- 게시글 등록 및 수정 시 비동기 응답 대기 로직 적용 및 에러 처리 최적화
로그:
- feat(post): 게시글 등록·수정이 응답을 기다렸다가 이동, 실패하면 입력 유지 ([#308](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/308))

### 2026-10-03 (BE)
- 인증 시스템 안정화 및 오류 수정
로그:
- fix(auth): 로그인 실패 한도가 롤백에 지워지던 문제와 없는 이메일 재발송 500 수정 ([#62](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/62))

### 2026-10-03 (FE)
- API 요청 한도 초과(429) 및 WAF 차단 시 예외 처리 로직 개선
로그:
- fix(api): 요청 한도 초과(429) 안내 토스트, 429·WAF 차단은 쿼리 재시도 안 함 ([#300](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/300))

### 2026-10-03 (BE)
- 게시글 API 성능 최적화 및 안정성 강화 ([#61](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/61))
  - 고비용 엔드포인트 요청 한도 설정 및 검색 랭킹 강등 로직 구현
  - 검색 결과 페이지네이션 size 파라미터 상한 제한 추가
  - Redis를 활용한 레이트 리미트(Rate Limit) 원자적 처리 적용으로 동시성 이슈 해결

### 2026-10-02 (FE)
- 폴더 선택 컴포넌트의 계층 구조를 상위로 이전하고, 동일 계층 간 import를 제한하여 모듈 의존성 규칙을 강화함 ([#304](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/304))

### 2026-10-02 (FE)
- 위젯 의존성 분리 및 컴포넌트 구조 개선
  - 목록 위젯과 PostCard 간의 직접적인 의존성을 제거하여 결합도를 낮추고 페이지 단위의 제어 구조로 리팩토링 ([#303](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/303))

### 2026-10-02 (FE)
- 알림 서비스 워커 내 Firebase 설정값의 환경 변수 주입 방식 도입을 통해 보안성 및 배포 유연성 강화

### 2026-10-02 (FE)
- API 통신 경로를 CloudFront를 경유하도록 변경하여 엔드포인트 일관성 확보 및 로컬 개발 환경 로그인 기능 복구

### 2026-10-02 (FE)
- Storybook 스토리 제목 컨벤션 표준화 및 ESLint를 통한 규칙 강제 적용 ([#293](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/293))

### 2026-10-02 (FE)
- 댓글 및 답글 알림 클릭 시 해당 위치로 자동 스크롤 이동 기능 구현 ([#297](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/297))

### 2026-10-02 (FE)
- 댓글 내 첨부 이미지 렌더링 오류 수정 ([#296](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/296))

### 2026-10-02 (FE)
- 게시글 삭제 후 뒤로가기 시 데이터 노출 문제 해결 및 좋아요 기능의 동기화 최적화를 통한 깜빡임 현상 개선 ([#295](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/295))

### 2026-10-01 (FE)
- 의존성 시각화 도구 기능 강화: 그래프 내 특정 노드 집중 보기(graph:focus) 및 전체 구조 조망(graph:archi) 기능 추가 ([#289](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/289))

### 2026-10-01 (FE)
- 사용하지 않는 export 제거 및 불필요한 파일 정리로 코드베이스 최적화 ([#288](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/288))

### 2026-10-01 (FE)
- 존재하지 않는 테마 참조를 제거하여 styled-components 타입 안정성 개선 ([#284](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/284))

### 2026-10-01 (FE)
- 의존성 관리 도구인 dependency-cruiser를 도입하여 모듈 간 의존성 시각화 및 분석 환경을 구축하고, pnpm graph 명령어를 통해 의존 그래프를 생성할 수 있도록 개선 ([#283](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/283))

### 2026-10-01 (FE)
- 회원가입 및 프로필 수정 페이지 내 중복확인 메시지 출력 시 발생하는 레이아웃 밀림 현상 수정

### 2026-10-01 (FE)
- 토글 버튼의 더블클릭 방지 로직을 `ToggleButton` 컴포넌트로 통합 및 비밀번호·미리보기 기능에 일괄 적용하여 중복 코드 제거 및 안정성 강화 ([#281](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/281))

### 2026-10-01 (FE)
- 사이드바 햄버거 메뉴 더블클릭 시 발생하는 토글 이벤트 중첩 오류 수정 ([#279](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/279))

### 2026-09-30 (FE)
- 비밀번호 실시간 유효성 검사 및 일치 여부 표시 기능 구현 ([#278](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/278))

### 2026-09-30 (FE)
- 북마크 모달 내 스켈레톤 UI 적용을 통한 로딩 경험 개선 ([#275](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/275))

### 2026-09-30 (FE)
- Storybook a11y 테스트의 간헐적 실패 원인을 해결하고 안정적인 재발 감시 체계 구축 ([#276](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/276))

### 2026-09-30 (FE)
- 포스트 상세 페이지 뒤로가기 버튼 문구 관리 최적화 및 공용 상수 통합 ([#277](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/277))

### 2026-09-30 (FE)
- Radix AlertDialog 도입을 통한 UI 접근성 및 일관성 개선 ([#274](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/274))

### 2026-09-30 (FE)
- 게시글 상세 페이지 모달 활성화 시 '목록으로' 버튼 텍스트가 비정상적으로 변경되던 UI 버그 수정 ([#273](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/273))

### 2026-09-30 (FE)
- Modal 컴포넌트 및 관련 경로 명칭을 Dialog로 리팩토링 ([#269](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/269))

### 2026-09-30 (FE)
- 등록 폼 내 북마크 폴더 선택 모달에 브라우저 뒤로가기 이벤트를 통한 닫기 기능 구현 ([#272](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/272))

### 2026-09-30 (FE)
- virtual-core 복제본의 보정 판정 로직을 원본과 동기화하고, 정합성 검증을 위한 테스트 케이스 추가 ([#270](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/270))

### 2026-09-30 (FE)
- 북마크 모달 UX 개선 및 데이터 프리페칭 최적화
  - 모달 가드 로직 복구 및 뒤로가기 시 모달 닫기 기능 구현
  - 북마크 목록 데이터 프리페칭 적용을 통한 응답성 개선

### 2026-09-30 (FE)
- URL 변경 시 가상 스크롤 위치를 최상단으로 초기화하도록 개선 ([#261](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/261))

### 2026-09-30 (FE)
- 게시글 카드 내 카테고리 배지를 활용한 피드 카테고리 필터링 기능 구현 ([#258](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/258))

### 2026-09-30 (FE)
- 게시글 카드 UI의 클릭 가능 영역을 전체로 확장하여 사용자 경험(UX) 개선 ([#256](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/256))

### 2026-09-29 (FE)
- 계정 관리 효율성 개선을 위해 프로필 수정 모달을 계정 설정 페이지 내 섹션으로 통합 리팩토링 ([#253](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/253))

### 2026-09-29 (FE)
- 사이트 전반의 버튼 배치 및 문구 가이드라인 표준화 적용 ([#249](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/249))

### 2026-09-29 (FE)
- 인증 토큰 유효성 검증 로직 최적화: Opaque 토큰 검증 시 항상 true를 반환하던 `isTokenExpired` 로직 제거 및 토큰 상태 관리 개선 ([#252](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/252))

### 2026-09-29 (BE)
- Swagger 설정 최적화 및 레거시 JWT 관련 주석 현행화 ([#56](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/56))

### 2026-09-29 (BE)
- 커스텀 도메인 CORS 설정 오류 수정 및 인증 환경 개선
로그:
- fix(auth): 커스텀 도메인 CORS 허용 목록 누락으로 로그인 막히는 문제 수정 ([#52](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/52))

### 2026-09-29 (FE)
- 인증 처리 및 FCM 토큰 동기화 로직 개선
  - 비밀번호 변경 및 세션 복원 시 FCM 토큰 재등록 로직을 추가하여 푸시 알림 안정성 확보

### 2026-09-29 (BE)
- FCM 알림 최적화 및 세션 바인딩 처리
로그:
- feat(fcm): 댓글 푸시를 세션 생명주기에 바인딩, 알림 문구 최소화 ([#50](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/50))

### 2026-09-28 (FE)
- 회원탈퇴 14일 유예 정책 적용 및 복구 안내 토스트 UI 구현 ([#244](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/244))

### 2026-09-28 (BE)
- 회원 탈퇴 시 14일 유예 기간 및 로그인 시 계정 복구 기능 구현 ([#48](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/48))

### 2026-09-28 (FE)
- 회원가입 프로세스 개선 및 로그인 폼 자동 완성 기능 구현 ([#243](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/243))

### 2026-09-28 (FE)
- confirm 다이얼로그의 버튼 강조 방향을 호출부에서 제어할 수 있도록 `emphasis` 옵션 추가

### 2026-09-28 (BE)
- CloudFront OAC 전환을 위한 인증 토큰 수신 방식 개선 (X-Access-Token 헤더 우선 읽기 적용)

### 2026-09-28 (FE)
- 공통 다이얼로그 UI 개선: confirm 다이얼로그의 취소 버튼 위치를 우측으로 재배치하여 사용자 경험 최적화

### 2026-09-28 (FE)
- 회원가입 프로세스 최적화: 이메일 중복 시에만 Sign In 링크 확인창이 노출되도록 로직 개선 ([#238](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/238))

### 2026-09-28 (FE)
- confirm 다이얼로그 버튼 스타일 최적화 (취소: 채움, 확인: Outline 강조 적용)

### 2026-09-28 (FE)
- Navbar의 로그아웃 및 모바일 검색 로직을 각각의 커스텀 훅으로 분리하여 코드 재사용성 및 유지보수성 향상 ([#235](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/235))

### 2026-09-28 (FE)
- 회원가입 프로세스 이탈 방지 확인 알림 구현 ([#225](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/225))

### 2026-09-28 (FE)
- 인증 시스템 강화: 비밀번호 찾기 및 재설정 기능 구현
로그:
- feat(auth): 비밀번호 찾기/재설정 화면 추가 (Phase 3) ([#223](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/223))

### 2026-09-28 (BE)
- 인증 시스템 고도화: 이메일 발송 및 인증 기능 구현 및 비밀번호 찾기 기능 추가, 글쓰기 권한 제어를 위한 이메일 인증 게이트 도입 (Phase 6) ([#45](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/45))

### 2026-09-28 (BE)
- 로그인 실패 및 가입 시도에 대한 레이트 리밋(Rate Limit) 정책을 적용하여 보안성 강화 ([#43](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/43))

### 2026-09-28 (BE)
- 인증 시스템 구축을 위한 세션, 회원 탈퇴, 이메일 인증 관련 데이터베이스 스키마 및 마이그레이션 SQL 추가 ([#41](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/41))

### 2026-09-28 (FE)
- 인증 시스템 강화 및 로그인 프로세스 안정화
- 비밀번호 확인 입력 필드 구현 및 로그인 에러 처리 로직 개선 ([#220](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/220))

### 2026-09-27 (FE)
- 게시물 데이터 로딩 실패 안내 UI의 텍스트 스타일 수정 ([#219](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/219))

### 2026-09-27 (FE)
- 의미 검색 결과 UI에 매칭 이유 배지 컴포넌트 추가 및 관련 로직 구현 ([#217](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/217))

### 2026-09-27 (FE)
- 크롤링 실패 게시물에 대한 예외 처리 UI 및 안내 문구 추가 ([#216](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/216))

### 2026-09-27 (BE)
- 검색 기능 고도화 및 게시글 정보 확장
  - 키워드 매칭과 의미론적 검색을 결합한 하이브리드 검색 엔진 적용
  - 검색 결과 내 매칭 근거 확인을 위한 배지 필드 추가 ([#38](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/38))

### 2026-09-27 (BE)
- 게시글 크롤링 안정성 최적화: 무료 공개 프록시를 통한 재시도 로직 제거 및 크롤링 프로세스 구조 개선 ([#36](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/36))

### 2026-09-27 (BE)
- 게시글 임베딩 요청 규격 정정 및 백필(backfill) 작업 시 Gemini API가 불필요하게 호출되던 결함 수정 ([#35](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/35))

### 2026-09-27 (FE)
- 글 수정 요청 시에도 글 등록과 동일한 keepalive 설정을 적용하여 네트워크 안정성 확보 ([#215](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/215))

### 2026-09-27 (BE)
- 게시글 검색 품질 향상을 위한 의미 기반 임베딩 시스템 도입 (등록, 재수집 및 백필 프로세스 최적화) ([#32](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/32))

### 2026-09-27 (BE)
- 클라우드 IP 차단으로 인한 링크 메타데이터 수집 실패 문제를 해결하기 위해 무료 공개 프록시를 활용한 재시도 로직 구현 ([#30](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/30))

### 2026-09-27 (BE)
- 검색 엔진 고도화: 기호 정규화 및 AI 요약본 검색 지원, 검색 로깅 시스템 도입을 통한 정확도 향상 ([#29](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/29))

### 2026-09-27 (BE)
- 일본어 오염 게시글 전수조사를 위한 읽기 전용 스캐너 모듈 구현 ([#28](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/28))

### 2026-09-27 (BE)
- 일본어 오염 게시글 대응을 위한 강제 재수집 도구 구현 ([#27](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/27))

### 2026-09-27 (BE)
- 게시물 링크 수집 시 서버 리전(도쿄)에 따른 언어 설정 문제를 해결하여 제목 및 설명을 올바르게 수집하도록 수정 ([#26](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/26))

### 2026-09-27 (FE)
- 폼 UI 개선: 필수 입력 항목에 * 표시 추가 및 선택 항목 라벨 명칭 통일 ([#212](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/212))

### 2026-09-27 (FE)
- 글 등록 화면 내 URL 입력 시 불필요한 키보드 '전송' 힌트 제거 ([#210](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/210))

### 2026-09-27 (FE)
- 인증 토큰 갱신 및 이미지 리사이즈 로직의 모듈화 및 지역 함수 추출을 통한 코드 구조 개선 ([#211](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/211))

### 2026-09-27 (FE)
- 복잡한 조건식 및 다단계 로직 블록을 지역 함수로 분리하여 코드 가독성 및 유지보수성 향상 ([#209](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/209))

### 2026-09-27 (FE)
- 단일 입력 필드에 모바일 키보드 최적화를 위한 inputMode 및 enterKeyHint 속성 적용 ([#208](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/208))

### 2026-09-27 (FE)
- RUM(Real User Monitoring) 관련 문서를 독립적인 가이드(docs/RUM.md)로 구조화 및 분리하여 문서 관리 효율성 개선 ([#205](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/205))

### 2026-09-27 (FE)
- TooltipWrapper: 하이브리드 입력 환경에서 툴팁과 토스트 메시지가 동시에 노출되는 현상 수정 ([#204](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/204))

### 2026-09-25 (FE)
- 게시글 작성 시 disabled 버튼의 예외 규칙을 명시하고, URL 검증 메시지를 통합하여 사용자 피드백 일관성 개선

### 2026-09-25 (FE)
- 크롤링 불가 URL(file:// 등) 입력 시 예외 처리 및 에러 피드백 로직 개선 ([#202](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/202))

### 2026-09-25 (FE)
- AWS CloudWatch RUM을 도입하여 실사용자 환경의 성능 지표 모니터링 및 에러 추적 체계 구축 ([#200](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/200))

### 2026-09-25 (FE)
- 모바일 LCP 성능 최적화: 핵심 폰트 서브세트 사전 로드(preload) 적용을 통한 렌더링 속도 개선

### 2026-09-25 (FE)
- 게시글 등록 화면 내 특정 팀을 지칭하는 부적절한 안내 문구 수정 ([#193](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/193))

### 2026-09-24 (FE)
- 백엔드 운영 스펙 스냅샷 갱신을 통한 빌드 환경 동기화

### 2026-09-24 (FE)
- 검색창 UI 및 인터랙션 개선: X 버튼 클릭 시 포커스 유실 문제 해결 및 헤더 검색 해제 로직 통합 ([#187](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/187))

### 2026-09-24 (FE)
- 입력창 내 placeholder 텍스트의 드래그 선택 및 하이라이트 효과 방지 적용 ([#186](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/186))

### 2026-09-24 (FE)
- 북마크 폴더 모달 내 더블클릭 이벤트 처리 최적화 및 오탭 방지 로직 구현 ([#182](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/182))

### 2026-09-24 (FE)
- E2E 테스트 환경 안정성 강화를 위해 전용 포트 분리
  - E2E 테스트용 webServer를 dev 서버와 독립된 포트로 구성하여 빌드 및 테스트 환경 충돌 방지

### 2026-09-24 (FE)
- 드롭다운 메뉴의 UX 개선: 클릭 직후 스크롤 및 연속 클릭 시 메뉴가 의도치 않게 닫히는 현상 수정 ([#184](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/184))

### 2026-09-24 (FE)
- Select 컴포넌트 활성화 시 트리거 아이콘(화살표) 회전 애니메이션 적용 ([#185](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/185))

### 2026-09-24 (FE)
- 공유 컴포넌트 및 서비스 내 텍스트 상수 한국어 현지화 적용

### 2026-09-21 (FE)
- React Query 전역 에러 핸들러 중복 제거 및 리팩토링 ([#175](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/175))

### 2026-09-21 (FE)
- ESLint 규칙 도입 및 문서화를 통한 순환 의존성 관리 체계 강화 ([#174](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/174))

### 2026-09-21 (FE)
- 브랜드 컬러 적용을 철회하고 디자인 시스템의 무채색 체계로 원복

### 2026-09-21 (FE)
- 브랜드 컬러 시스템 업데이트: 기존 블루 계열에서 틸(Teal) 계열로 색상 팔레트 변경 및 적용

### 2026-09-21 (FE)
- 파비콘 디자인을 브랜드 틸(Teal) 색상으로 업데이트하여 브랜드 아이덴티티 일관성 강화

### 2026-09-21 (FE)
- 디자인 시스템 고도화를 위한 색상, 타이포그래피, 입체감 디자인 토큰 전면 개편

### 2026-09-21 (FE)
- 최근 검색 드롭다운 내 화살표 키 내비게이션 로직 개선 및 스크롤 추적 기능 추가
- 계획 스냅샷 문서화 및 업데이트

### 2026-09-21 (FE)
- 데스크톱 헤더 검색 기능 내 최근 검색어 드롭다운 UI 구현

### 2026-09-21 (FE)
- FSD(Feature-Sliced Design) 아키텍처의 레이어 간 교차 참조 규칙을 준수하기 위해 @x 표기법 도입 및 리팩토링 진행

### 2026-09-21 (BE)
- ArchUnit을 도입하여 계층 간 의존성 규칙(Controller-Repository, Service 순환 의존 방지)을 강제하고 코드 품질 관리 체계 강화

### 2026-09-21 (BE)
- 인증 실패 시 발생하는 예외 타입을 `IllegalArgumentException`에서 `IllegalStateException`으로 변경하여 예외 처리 일관성 확보

### 2026-09-20 (FE)
- 중복 클릭 방지 임계값 최적화 (400ms 적용)

### 2026-09-20 (FE)
- 새 폴더 생성 기능 내 취소 버튼 추가 및 ESC 키 입력 시 모달이 즉시 닫히도록 동작 개선 ([#151](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/151))

### 2026-09-20 (FE)
- 성능 최적화 및 의존성 관리: framer-motion을 CSS transition으로 교체하여 번들 사이즈를 최적화하고, 불필요한 의존성(@tanstack/react-table) 및 미사용 훅·헬퍼를 정리하여 코드베이스를 경량화함.
- 안정성 개선: 토큰 갱신 재시도 로직에 상한을 설정하여 무한 루프 가능성을 제거함.
- 빌드 최적화: Vite 청크 분기 설정을 최적화하여 빌드 효율성 개선.

### 2026-09-20 (BE)
- 게시글 목록 조회 시 발생하던 categories N+1 쿼리 최적화
- PostService의 타 도메인 의존성을 PostResponseAssembler로 분리하여 결합도 개선
- 댓글 삭제 및 수정 권한 예외 시 403 Forbidden 응답으로 표준화
- 미사용 스케줄링 설정 및 로거 제거를 통한 코드 베이스 정리
- 인프라 배포 문서 및 워크플로 주석 최신화와 OpenAPI 결합 문서화 완료

### 2026-09-20 (FE)
- 카드 UI 레이아웃 최적화: 제목과 액션 아이콘 간 간섭을 방지하여 텍스트 가독성 향상 ([#150](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/150))

### 2026-09-20 (FE)
- 공개범위 토글 기능에 따른 상태별 성공 토스트 메시지 알림 로직 구현 ([#149](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/149))

### 2026-09-20 (FE)
- 폴더 선택 모달 내 행 선택 시 카운트 수치가 어긋나는 UI 동기화 문제 해결 ([#148](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/148))

### 2026-09-20 (FE)
- 사이드바 폴더 라벨 고정 및 새 폴더 생성 위치 상단 배치로 UI/UX 개선 ([#147](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/147))

### 2026-09-20 (FE)
- 사이드바 최근 저장 폴더 데이터 갱신 로직 보완 및 스크롤 영역 레이아웃 최적화 ([#145](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/145))

### 2026-09-20 (FE)
- MSW 기본 핸들러 설정 최적화 및 API 요청 경로 오류 수정 ([#141](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/141))

### 2026-09-20 (FE)
- 포스트 응답 데이터 타입을 백엔드 API 스펙 정의 타입으로 표준화하여 타입 안정성 강화 ([#140](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/140))

### 2026-09-20 (FE)
- comment 및 account 엔티티 응답 타입을 백엔드 API 명세와 일치하도록 최적화 (Phase 5)

### 2026-09-20 (FE)
- 유닛 테스트 내 nprogress 모킹 적용을 통해 배포 CI 환경의 간헐적 테스트 실패 이슈 해결 ([#138](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/138))

### 2026-09-20 (BE)
- OpenAPI 스펙 생성 시 Kotlin의 nullable 타입이 정확히 반영되도록 컨버터 설정 추가 ([#19](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/19))

### 2026-09-20 (FE)
- auth 및 bookmark-folder 엔티티 응답 타입을 백엔드 명세 기반 타입으로 동기화하여 데이터 일관성 강화 (Phase 3-4)

### 2026-09-20 (FE)
- 배포 버전 확인을 위한 `/version` 페이지 신설 및 CI 배포 자동 검증 파이프라인 구축 ([#134](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/134))

### 2026-09-20 (FE)
- 다크모드 상태 관리 최적화 및 `next-themes` 동기화 이슈 해결

### 2026-09-20 (FE)
- Storybook S3 및 CloudFront 배포를 통한 공개 호스팅 환경 구축

### 2026-09-20 (FE)
- og:image 썸네일 재요청 로직 개선을 통해 불필요한 네트워크 요청 및 콘솔 에러 누적 문제 해결 ([#130](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/130))

### 2026-09-19 (FE)
- 피드 및 북마크 목록에 가상 스크롤(Virtual Scrolling)을 도입하여 대량의 데이터 렌더링 성능 최적화

### 2026-09-16 (FE)
- 모바일 오버레이 활성화 시 배경 스크롤 방지 기능 구현 ([#125](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/125))

### 2026-09-16 (FE)
- 검색 플레이스홀더 텍스트 일관성 개선 및 불필요한 말줄임표 제거를 통한 UI 가독성 향상

### 2026-09-16 (FE)
- 모바일 헤더 레이아웃 최적화: 좌측 아이콘 위치를 컨테이너 가장자리에 맞추어 시각적 정렬 개선 ([#124](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/124))

### 2026-09-16 (FE)
- 모바일 검색 오버레이 UX 개선 (댓글 작성바 숨김 및 배경 요소 inert 처리)

### 2026-09-16 (FE)
- 모바일 검색 헤더 내 아이콘 버튼 3곳의 좌우 정렬 레이아웃 수정 ([#121](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/121))

### 2026-09-16 (FE)
- 내 댓글 카드 UI 스타일 통일 ([#122](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/122))

### 2026-09-16 (FE)
- 조회수 반응형 UI 일관성 확보 및 검색 필터 컴포넌트 추상화 ([#120](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/120))

### 2026-09-16 (FE)
- 빈 상태(EmptyState) 컴포넌트 신설을 통한 UI 일관성 확보 및 간격(spacing) 로직 통합 ([#119](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/119))

### 2026-09-16 (FE)
- ErrorLayout 컴포넌트 내 하드코딩된 예외 주석을 역할 토큰으로 대체하여 코드 가독성 및 유지보수성 개선 ([#117](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/117))

### 2026-09-16 (FE)
- ESLint 커스텀 룰 도입 및 역할 토큰 추가를 통한 코드 품질 개선 및 타입 시스템 강화 ([#116](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/116))

### 2026-09-16 (FE)
- Select 콤보박스 트리거의 접근성 레이블(accessible name) 누락 문제 해결 ([#114](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/114))

### 2026-09-16 (FE)
- 공유 색상 토큰 4종의 라이트 모드 가독성 개선 (WCAG AA 기준 충족)

### 2026-09-16 (FE)
- Storybook a11y 검사를 CI 파이프라인에 통합하여 접근성 게이트키핑 강화 (PR-4)

### 2026-09-16 (FE)
- CI 스택 내 PR 빌드 검증 프로세스 최적화 및 타이포 가시성 개선을 통한 개발 환경 안정성 강화 ([#111](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/111))

### 2026-09-16 (FE)
- 타이포그래피 역할 토큰 도입을 통한 디자인 시스템 기반 마련 및 12개 컴포넌트 스타일 리팩토링 ([#110](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/110))

### 2026-09-16 (FE)
- 타이포그래피 디자인 시스템 구축 및 스타일 토큰 적용 ([#108](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/108))

### 2026-09-15 (FE)
- 상세 페이지 내 '돌아가기' 버튼의 레이아웃을 gap 속성 기반으로 재구현하여 UI 간격 정밀도 개선

### 2026-09-15 (FE)
- 게시글 상세 페이지 내 '뒤로 가기' 버튼과 카드 컴포넌트 간의 레이아웃 간격 최적화 ([#106](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/106))

### 2026-09-15 (FE)
- /post 목록 내 요소 간 세로 간격 축소 및 레이아웃 최적화

### 2026-09-14 (FE)
- 게시글 상세 페이지 UI 개선: 모바일 환경에서 돌아가기 버튼을 제거하고, 데스크톱 환경의 sticky 속성을 해제하여 레이아웃 최적화

### 2026-09-14 (FE)
- 상세 페이지 내 돌아가기 버튼 sticky 레이아웃 적용 및 유입 경로에 따른 라벨 표시 로직 최적화 ([#100](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/100))

### 2026-09-14 (FE)
- 로그아웃 시 불필요한 데이터 재요청 방지를 통한 성능 최적화

### 2026-09-14 (FE)
- 댓글 영역 스크롤 위치 보정을 위한 navbar 여백 24px 적용 ([#95](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/95))

### 2026-09-14 (FE)
- 재로그인 시 이전 로그아웃 과정에서 발생한 에러 캐시가 남아있던 문제를 해결하여 인증 흐름 안정화

### 2026-09-14 (FE)
- 댓글 내 이미지 로딩 시 레이아웃 시프트가 발생하던 문제를 수정하여 UI 안정성 개선 ([#93](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/93))

### 2026-09-14 (FE)
- 댓글 아바타 정렬 이슈 해결 및 레이아웃 최적화 ([#92](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/92))

### 2026-09-14 (FE)
- 공유 모듈 내 dev 서버 포트 하드코딩 제거 및 설정 최적화 ([#91](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/91))

### 2026-09-14 (FE)
- 내 댓글 모아보기 기능 구현 ([#90](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/90))

### 2026-09-14 (BE)
- 내 댓글 목록 조회 API 기능 구현
- 댓글 히스토리 조회 기능을 위한 기반 로직 추가 및 명세 정리

### 2026-09-14 (BE)
- Spring Security 설정 최적화를 통해 permitAll 경로에서 정적 리소스 요청 시 발생하는 500 에러를 404 상태 코드로 정상 반환하도록 예외 처리 로직 개선

### 2026-09-14 (BE)
- Swagger API 문서화 도입 및 관리 체계 구축
    - OpenAPI/Swagger 기반의 API 문서화 환경 구축 (developmentOnly 의존성 설정)
    - 주요 컨트롤러(8개) 및 엔드포인트(39개)에 `@Tag`, `@Operation` 어노테이션 적용
    - OpenAPI 설정에 공통 응답 규격 및 HTTP 상태 코드(200/201) 규칙 명시
    - 엔드포인트 문서 누락 방지를 위한 가드 테스트(Guard Test) 도입
    - 배포 효율화를 위해 shadowJar 패키징 기준을 productionRuntimeClasspath로 최적화

### 2026-09-14 (FE)
- Playwright E2E 테스트 리포트 확인을 위한 스크립트 명령어를 pnpm 스크립트로 등록하여 개발 생산성 향상 ([#89](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/89))

### 2026-09-14 (FE)
- 필터, 정렬, 검색 기능의 URL 파라미터가 로딩 중 중복 요청 시 유실되던 문제를 수정하여 데이터 일관성 확보 ([#88](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/88))

### 2026-09-14 (BE)
- 게시글 관련 응답 데이터 최적화
  - post(category, comment, auth, bookmark) 응답 객체에서 프론트엔드 미사용 필드를 제거하여 API 페이로드 경량화 및 불필요한 데이터 노출 방지

### 2026-09-14 (FE)
- category, comment, account, bookmark-folder 엔티티 응답 데이터 최적화를 위해 UI에서 사용하지 않는 불필요한 필드 제거

### 2026-09-14 (FE)
- E2E 테스트 티어 3 시나리오 5건 추가 및 모바일 프로젝트 배선 작업 완료

### 2026-09-14 (BE)
- PostResponse 응답 객체 구조 최적화 및 중복 필드 제거를 통한 데이터 효율성 개선

### 2026-09-14 (FE)
- UI/UX 일관성 개선 및 인증 페이지 레이아웃 최적화
  - 아이콘, 제목, 여백, 필터칩 스타일 및 인증 화면 시각 요소 수정 반영 ([#85](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/85))

### 2026-09-14 (FE)
- Post 응답 데이터 구조 최적화 및 타입 중복 제거를 통한 코드 유지보수성 향상

### 2026-09-13 (FE)
- 디자인 시스템 체계화 및 프로젝트 품질 관리 강화
  - 디자인 토큰(z-index, 색상) 도입을 통한 스타일 일관성 확보
  - ESLint 규칙 강제화로 코드 품질 표준화
  - 컴포넌트 구조 리팩토링을 통한 유지보수성 향상

### 2026-09-11 (FE)
- 북마크 '미분류' 탭 제거 및 보관함 모달 레이아웃 최적화 ([#82](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/82))

### 2026-09-11 (FE)
- 북마크 관리 로직 최적화: 마지막 폴더 해제 시 '미분류'로 이동하지 않고 북마크가 즉시 삭제되도록 동작 개선 ([#79](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/79))

### 2026-09-11 (FE)
- 비로그인 상태에서 북마크 시도 후 로그인 시 해당 동작이 자동으로 재개되도록 워크플로우 개선
- 공유 아이콘 렌더링 오류 수정 및 CHANGELOG 데이터 무결성 복구

### 2026-09-11 (FE)
- 마우스 고정(pointer lock) 상태에서 커서 스타일이 반복적으로 변경되던 이슈 수정 및 UI 깜빡임 현상 해결

### 2026-09-10 (FE)
- E2E 테스트 커버리지 확대 및 폴더 삭제 시 발생하는 오탐지 확인창 버그 수정 ([#76](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/76))

### 2026-09-10 (FE)
- E2E 테스트 자동화 인프라 구축 및 핵심 비즈니스 로직(Tier 1) 시나리오 4종 도입 ([#75](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/75))

### 2026-09-10 (FE)
- 인증 에러 처리 개선 및 문서화 오류 수정
  - 로그인 실패 시 서버 원문 에러 메시지 노출 현상 수정
  - 프로젝트 내 잔여 문서 오류 4건 현행화

### 2026-09-10 (FE)
- API 클라이언트 리프레시 토큰 헤더 주석 현행화 ([#73](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/73))

### 2026-09-10 (FE)
- 문서화 체계 정비 및 자동화 검사 범위 확대
  - 레포지토리 전반의 주석 및 문서 오류 현행화
  - check-docs.js 검사 로직 개선을 통한 문서 품질 관리 범위 확장 ([#70](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/70))

### 2026-09-10 (FE)
- 북마크 mutation 실패 시 목록 캐시 데이터 정합성 유지를 위한 롤백 로직 추가 ([#69](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/69))

### 2026-09-10 (FE)
- 조회 로딩 인디케이터에 지연 게이트(delay gate)를 적용하여 일관된 사용자 경험 제공 ([#61](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/61))

### 2026-09-09 (FE)
- 카테고리 옵션 데이터 관리 로직을 UI 컴포넌트에서 공용 엔티티 훅으로 분리하여 코드 재사용성 및 유지보수성 개선 ([#55](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/55))

### 2026-09-09 (FE)
- 인증 시스템 구조 개선 및 엔티티 분리 ([#52](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/52))

### 2026-09-09 (FE)
- 배포 후 새 버전 감지 시 페이지 이동 시점에 자동 새로고침 로직 구현

### 2026-09-09 (BE)
- YouTube AI 요약 기능 복구 및 장애 대응 기록
- Data API v3를 활용한 YouTube 본문 확보 폴백 로직 구현
- 백필(backfill) 검증 결과 및 dry-run 운영 가이드 현행화
- CHANGELOG 폴백 순서 문서 오기 수정 및 장애 상황 문서화 완료

### 2026-09-09 (FE)
- 링크 등록 및 수정 폼의 URL 입력란 내 브라우저 자동완성 기능을 비활성화하여 사용자 경험 개선 ([#50](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/50))

### 2026-09-08 (FE)
- QueryClient 의존성 관리 최적화 및 React Query import 구조 개선 ([#48](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/48))

### 2026-09-08 (FE)
- 북마크 도메인 코드 구조 개선 및 파일명 표준화 반영

### 2026-09-08 (FE)
- 핵심 로직 및 인증 경로 안정성 강화를 위한 선별적 테스트 코드 도입
로그:
- test: 고위험 공백에 선별적 테스트 추가 (순수 함수·인증 경로·folder-tree 훅) ([#45](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/45))

### 2026-09-08 (FE)
- 북마크 엔티티 명칭 변경을 통한 코드 가독성 및 일관성 개선 ([#46](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/46))

### 2026-09-08 (FE)
- 북마크 기능 내 폴더 배열 변수(folderList) 명명 통일 및 불필요한 코드 제거를 통한 코드베이스 최적화 ([#44](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/44))

### 2026-09-08 (FE)
- 북마크 엔티티 폴더 내 선택 엔진 컴포넌트 명칭 변경 (Picker → Select)

### 2026-09-08 (FE)
- 북마크 폴더 선택 컴포넌트 리팩토링 및 설정 파일 명명 규칙 통일 ([#42](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/42))

### 2026-09-08 (FE)
- bookmark 도메인 구조 최적화 및 코드베이스 리팩토링
  - 기존 post/bookmark 액션 슬라이스를 bookmark 전용 도메인 그룹으로 승격하여 관리 효율성 및 모듈화 개선 ([#41](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/41))

### 2026-09-08 (FE)
- shared 패키지 내 유틸리티 함수들을 클래스 및 정적 메서드 패턴으로 리팩토링하여 코드 구조 및 유지보수성 개선 ([#39](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/39))

### 2026-09-08 (FE)
- 공통 스키마 및 타입 구조 최적화: `common.schema.ts`를 `entities/category`와 `shared/types`로 분리하여 모듈 의존성 개선 및 유지보수성 향상 ([#38](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/38))

### 2026-09-08 (FE)
- 프로젝트 구조 개선 및 리팩토링 진행
  - `entities/upload` 모듈을 `shared` 계층으로 이동하여 아키텍처 의존성 재정립 ([#37](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/37))

### 2026-09-08 (FE)
- 테스트 파일 명명 규칙 표준화: *Queries.test.tsx 파일을 소스 파일과 일치하는 dot-case .ts 형식으로 리팩터링 ([#36](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/36))

### 2026-09-08 (FE)
- 북마크 폴더 선택 로직 모듈화 및 네이밍 리팩토링 ([#35](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/35))

### 2026-09-08 (FE)
- 북마크 엔티티 폴더 구조 그룹화 및 훅 세그먼트 재배치를 통한 코드 리팩토링 ([#34](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/34))

### 2026-09-08 (FE)
- shared 아키텍처 내 entities 세그먼트 규칙 명문화 및 dayjs 사용 규격화를 위한 ESLint 규칙 강제 적용 ([#33](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/33))

### 2026-09-08 (FE)
- 게시글 제목 수정 시 링크로부터 제목을 재추출한다는 안내 문구를 추가하여 사용자 경험 개선 ([#31](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/31))

### 2026-09-08 (BE)
- 게시글 수정 시 제목 필드가 비어있을 경우 YouTube 영상 제목으로 자동 저장되던 오류 수정

### 2026-09-07 (FE)
- Storybook 설정 파일이 tsconfig 프로젝트에 포함되도록 빌드 설정 수정 ([#29](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/29))

### 2026-09-07 (FE)
- 문서 정합성 강화 및 아키텍처 기술 부채 정리
- CI 파이프라인에 문서-코드 참조 정합성 검사 단계 추가
- 아키텍처 패턴 서술을 FE-ARCHITECTURE 문서로 단일화 및 최신 FSD 구조 반영
- ESLint 규칙 참조 방식 개선 및 낡은 코드 구조/경로 서술 정정

### 2026-09-07 (BE)
- YouTube 자막 크롤링 최적화 및 AI 요약 기능 개선
- YouTube 영상 설명의 인라인 JSON에서 본문 데이터를 추출하도록 기능 구현
- AI 요약 백필(Backfill) 기능에 도메인 지정 재분석 및 분할 처리 로직 도입
- 크롤링 데이터 무결성 검증 강화 (유효하지 않은 본문 데이터 null 처리 및 폴백 경로 확보)
- 관련 기술 검토 결과 및 변경 사항 문서화 보완

### 2026-09-07 (FE)
- 검색 기능 개선: 검색 실행 후 헤더 검색창 내 검색어 유지 상태를 유지하도록 수정 ([#24](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/24))

### 2026-09-06 (FE)
- WAF 차단 시 발생하는 오류 응답을 명확히 식별할 수 있도록 에러 핸들링 로직 개선

### 2026-09-06 (FE)
- 게시글 상세 페이지 폰트 Preload 설정 최적화 및 댓글 작성 UI 레이아웃 이슈 수정

### 2026-09-06 (FE)
- 필터 초기화 버튼의 활성화 로직 개선을 통한 사용자 경험 최적화

### 2026-09-06 (FE)
- PWA 매니페스트 아이콘 경로 수정 및 댓글 썸네일 폴백 로직 구현
- Og-image 썸네일 생성 워크트리 기능 통합 및 예외 처리 강화

### 2026-09-06 (BE)
- og:image 메타 태그의 상대 경로를 절대 URL로 변환하여 소셜 공유 시 이미지 표시 오류 해결

### 2026-09-06 (FE)
- 댓글 전송 시 개행 및 이미지 데이터로 인한 페이로드 과다 문제를 해결하여 WAF 차단 이슈 재발 방지 및 전송 안정성 확보

### 2026-09-06 (FE)
- 댓글 본문 길이 제한 기능 구현 및 입력 실패 시 텍스트 복원 로직 추가
- WAF(Web Application Firewall) 정책 최적화 및 상한 재조정
- 댓글 입력 초과 안내 문구 노출 버그 수정 및 관련 문서 현행화

### 2026-09-06 (BE)
- WAF 설정 원복 및 댓글 본문 길이 제한 정책 최적화
- 댓글 본문 길이를 UTF-8 기준 12,000바이트로 재조정하여 WAF 8KB 제한 대응 및 시스템 안정성 확보

### 2026-09-06 (FE)
- 북마크 위젯 4종에 Headless Hook 패턴 적용 및 Container/Presentational 구조 분리로 로직과 UI 분리 최적화

### 2026-09-06 (FE)
- 봇 글 숨기기 기능의 로직을 초기화 행으로 재배치하여 안정성을 높이고, 게시글 텍스트 크기를 통일하여 UI 일관성 개선

### 2026-09-06 (FE)
- 필터 카드 초기화 버튼 비활성 상태에 대한 안내 툴팁 추가를 통해 사용자 인터페이스 피드백 강화

### 2026-09-06 (FE)
- shared 아키텍처 내 entities 및 widgets 세그먼트의 구조적 관례를 다수 관례로 통합하여 코드 일관성 및 유지보수성 개선

### 2026-09-06 (FE)
- 필터 카드 UI 최적화: 봇 숨기기 및 초기화 영역 간격 제거, 터치 타깃 28px 통일로 사용자 경험 개선

### 2026-09-06 (FE)
- ESLint 설정 최적화 및 불필요한 의존성 제거를 통한 코드베이스 관리 효율화

### 2026-09-06 (FE)
- 봇 게시글 숨기기 스위치 UI 개선 및 정렬 로직 최적화

### 2026-09-06 (FE)
- 검색 기능의 헤더 통합 및 모바일 UI 레이아웃 최적화
- 문서 가독성 개선을 위한 DECISIONS.md 마크다운 구문 오류 수정

### 2026-09-06 (BE)
- 봇 피드 발행 최적화를 통한 리소스 사용 효율 개선
로그:
- fix(feed): 봇 피드 발행 주기를 4일 1회·배치당 5건으로 축소

### 2026-09-06 (BE)
- AI 요약 백필 도구 개선: 분석 상태가 FAILED인 게시물도 재분석 대상으로 포함하도록 로직 확장

### 2026-09-06 (FE)
- 검색 필터 UI 레이아웃 개선 (간격 및 구분선 정렬 보정)

### 2026-09-06 (BE)
- AI 요약 시스템 안정화 및 문서화
    - AI 요약 실패 사례에 대한 원인 분석 및 백필(Backfill) 절차 문서화
    - 크롤링 차단된 RSS 봇 게시물에 대해 피드 본문을 활용한 요약 생성 로직 보완
    - 요약 데이터 누락 시에도 태그, 제목, 카테고리 정보가 정상적으로 저장되도록 예외 처리 로직 개선

### 2026-09-06 (FE)
- 게시글 검색 필터 UI 구조 최적화 및 기능별 그룹화 리팩토링

### 2026-09-06 (FE)
- 봇 글 숨기기 설정을 localStorage 기반의 사용자 개인 설정으로 전환하여 상태 유지 기능 구현

### 2026-09-03 (FE)
- Node LTS 버전을 24로 업그레이드하여 빌드 및 런타임 환경 최적화 ([#17](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/17))

### 2026-09-03 (FE)
- pnpm check 빌드 검증 로직 최적화 및 CI 파이프라인 배포 게이트 도입

### 2026-09-03 (BE)
- RSS 피드 자동 수집 봇 기능 추가

### 2026-09-03 (FE)
- 게시글 상세 페이지 내 뒤로가기 버튼의 클릭 가능 영역을 확대하여 사용자 경험(UX) 개선

### 2026-09-03 (FE)
- 클릭 가능한 모든 요소의 커서 스타일을 pointer로 통일하여 사용자 경험 및 인터랙션 일관성 개선

### 2026-08-25 (FE)
- 로그인 모달이 보호된 라우트(Protected Route) 진입 시 정상적으로 닫히지 않던 버그를 수정하여 인증 흐름의 안정성을 개선했습니다.

### 2026-08-12 (FE)
- 북마크 등록 폼 내 폴더 선택기 UI를 보관함 모달과 통일하고, 폴더 개수 업데이트 시 발생하던 stale 상태를 `isFetching`을 활용하여 수정하였습니다.

### 2026-08-12 (BE)
- 로컬 개발 환경의 워크트리별 포트 충돌 및 CORS 이슈 해결을 위한 설정 최적화

### 2026-08-12 (FE)

- 게시글 삭제 시 북마크 페이지의 폴더 내 게시글 카운트가 즉시 반영되지 않는 버그 수정
- CHANGELOG.md 문서의 렌더링 오류 수정 및 마크다운 태그 최적화

### 2026-08-12 (BE)

- 북마크 목록 조회 시, 최근 열람순 정렬에서 미열람 데이터 간의 우선순위 로직을 보완하여 정렬 안정성 확보

### 2026-08-12 (FE)

- 북마크 폴더 선택 UI 개선 및 헤더 구획화
  - 북마크 폴더 선택 목록 내 "내 폴더" 구획 헤더를 추가하여 사용자 경험 개선

### 2026-08-12 (FE)

- 북마크 목록 정렬 로직 최적화 및 실시간 동기화 개선

### 2026-08-12 (FE)

- 북마크 게시글 목록 내 최근 열람순 정렬 기능 구현

### 2026-08-12 (BE)

- 북마크 게시글 목록 정렬 기능에 '최근 열람순' 옵션 추가 및 릴리스 노트 현행화

### 2026-08-12 (FE)

- 폴더 선택기(FolderSelector) UI 개선 및 게시글 작성 관련 버그 수정
  - FolderSelector 내 최근 저장한 폴더 구획의 구분선 레이아웃 최적화
  - 모바일 환경에서 게시글 등록/수정 배지의 줄바꿈 문제 해결
  - 게시글 등록 직후 피드에 데이터가 즉시 반영되지 않던 동기화 문제 해결

### 2026-08-12 (FE)

- 북마크 폴더 관리 및 링크 등록 편의성 개선
- 댓글 작성 폼 기능 향상 및 데스크톱/모바일 접근성 최적화
- 모달 z-index 조정을 통한 사이드바 드로어와의 레이어 간섭 문제 해결

### 2026-08-11 (FE)

- 모바일 환경의 UI 안정성 개선 및 회원가입 UX 고도화
  - 모바일 뷰에서의 검증 메시지 UI 및 레이아웃 시프트(CLS) 문제 해결
  - 실시간 중복 확인 기능을 통한 회원가입 프로세스 최적화 및 관련 결함 수정

### 2026-08-11 (BE)

- 회원가입 프로세스 강화 및 실시간 중복 검증 기능 구현
- 이메일 정규화 및 닉네임 유효성 검사 로직 고도화에 따른 중복 예외 처리 세분화

### 2026-08-11 (FE)

- 댓글 컴포넌트 레이아웃 최적화 및 모바일 가로 스크롤 이슈 해결

### 2026-08-11 (FE)

- 게시글 등록 및 수정 시 URL에 포함된 공백으로 인해 요청이 실패하던 이슈 해결

### 2026-08-10 (FE)

- 댓글 수정 폼 RHF 마이그레이션 및 UI/UX 인터랙션 개선
- 주요 변경 사항:
  - CommentEditForm을 React Hook Form 구조로 표준화하여 등록 폼과 일관성 확보
  - 오버레이 사용 시 ESC 키 입력에 따른 배경 페이지 전파 이벤트 차단
  - 비활성 버튼 툴팁의 포커스 이슈 및 커서 깜빡임 현상 보완
  - 프로필 변경 시 관련 게시물 및 댓글 작성자 정보에 대한 캐시 갱신 로직 추가

### 2026-08-10 (FE)

- 비활성 버튼에 대한 사용자 피드백 개선 (툴팁 및 토스트 메시지 기능 추가)

### 2026-08-10 (FE)

- 댓글 기능 고도화 및 오버레이 스크롤 이슈 해결
  - 댓글 내 이미지 다중 첨부 지원 (최대 5장, 드래그앤드롭 및 붙여넣기 기능 포함)
  - 라이트박스 내 다중 이미지 네비게이션 기능 추가
  - 댓글 수정 모드 시 불필요한 액션 버튼 UI 숨김 처리
  - 오버레이 활성화 시 메인 스크롤 위치가 비정상적으로 이동하던 오류 수정

### 2026-08-06 (FE)

- 폼 이탈 방지 가드 도입 및 레이아웃, 링크 미리보기 UI 오류 수정

### 2026-08-04 (BE)

- 크롤링 실패 시 게시글 제목 처리 로직 개선 및 예외 대응 강화

### 2026-08-04 (FE)

- 사용자 경험 개선 및 UI 레이아웃 최적화
- 공유 컴포넌트 내 텍스트 톤앤매너 통일 및 토스트 메시지 중복 로직 제거
- 게시글 상세 페이지 내 제목 텍스트 가독성 개선 및 레이아웃 버그 수정

### 2026-08-04 (FE)

- 사용자 경험 개선 및 프로필 관리 기능 강화
- 프로필 아바타 원본 보기 라이트박스 기능 구현 및 마이페이지 프로필 저장 비동기 처리 최적화
- 닉네임 유효성 검증 로직 고도화 및 프로젝트 개발 원칙(CLAUDE.md) 명문화

### 2026-08-04 (BE)

- 인증 시스템 개선 및 개발 가이드라인 명시화
  로그:
- docs: CLAUDE.md에 "Precedent Before Invention" 원칙 추가
- feat(auth): 닉네임 가용성 사전 조회 엔드포인트 추가

### 2026-08-03 (FE)

- 댓글 및 답글 수정 시 데이터 바인딩 시점 최적화를 통해 렌더링 깜빡임 현상 해결

### 2026-08-03 (FE)

- 댓글 및 답글 등록 로직에 낙관적 업데이트(Optimistic Update)를 적용하여 사용자 인터랙션 즉시 반영 및 응답성 개선

### 2026-08-03 (FE)

- GIF 및 SVG 리사이즈 제외 조건에 파일 크기 상한 제한을 추가하여 최적화 로직 개선

### 2026-08-03 (BE)

- 게시글 삭제 로직 최적화 및 연관 관계 처리 개선
  - 게시글 삭제 시 발생하는 Hibernate TransientObjectException 예외 처리 로직 수정 및 영속성 컨텍스트 동기화 개선

### 2026-08-03 (FE)

- 프로필 이미지 로딩 성능 최적화 및 아바타 폴백 UI 렌더링 안정성 개선

### 2026-08-03 (BE)

- 게시글 삭제 시 연관된 좋아요 및 댓글 데이터 삭제 로직 보완을 통한 데이터 정합성 개선

### 2026-08-02 (FE)

- 댓글 내 이미지 뷰어 및 업로드 로직 개선
  - 댓글 첨부 이미지 클릭 시 전체 화면으로 볼 수 있는 라이트박스 기능 추가
  - 이미지 업로드 시 용량 초과 건에 대한 즉각적인 차단 처리로 업로드 최적화
  - 댓글 수정 모드 진입 시 기존 첨부 이미지가 썸네일 형태로 정상 표시되도록 보완

### 2026-08-02 (FE)

- 댓글 이미지 및 사용자 아바타 업로드 로직을 서버 경유 방식에서 스토리지 직접 업로드 방식으로 변경하여 서버 부하 감소 및 처리 효율 개선

### 2026-08-02 (BE)

- 댓글 이미지 및 아바타 업로드 방식을 Presigned URL 직접 업로드로 전환하여 서버 부하 감소
- Lambda 환경에서 멀티파트 요청 시 @RequestParam이 null로 바인딩되던 데이터 바인딩 오류 수정
- AI 비동기 처리 결과 확인을 위한 재조회 방식 API 명세 보완

### 2026-08-02 (FE)

- 스토리지 키 네이밍 규칙 정립 및 일관성 확보
  - localStorage 및 sessionStorage 사용 시의 키 네이밍 체계 통일 (Refactor)

### 2026-08-02 (FE)

- 검색 및 인터랙션 사용자 경험 개선
- 게시글 검색 로딩 상태 표시 및 카테고리 필터링 시 검색어 초기화 로직 수정
- 모바일 환경을 위한 전체화면 검색 인터페이스 도입
- 토스트 메시지 카테고리별 위치 정책 적용 및 북마크 저장 시 ‘보기’ 액션 추가

### 2026-08-01 (FE)

- 폰트 최적화 및 로딩 성능 개선
  - `@font-face` 인라인화를 통한 스타일 로딩 지연 최소화
  - CDN 캐시 헤더 설정을 통한 정적 자원 전송 효율 향상

### 2026-08-01 (FE)

- 폰트 최적화 및 북마크 그리드 레이아웃 개선
  - 본문 폰트를 가변 폰트에서 굵기별 정적 서브셋 방식으로 전환하여 렌더링 성능 최적화
  - 북마크 3열 그리드 브레이크포인트를 xl 사이즈로 조정하여 레이아웃 대응력 강화

### 2026-08-01 (BE)

- 히스토리 자동화 빌드 파이프라인 검증을 위한 종단간(E2E) 테스트 환경 구축 및 테스트용 주석 추가

제공해주신 커밋 로그를 바탕으로 작성한 릴리스 노트입니다.

### 2026-07-31

- **쿼리 무효화 로직 고도화**: 크로스 엔티티 쿼리 무효화 방식을 'Named Handler' 패턴으로 통일하여 코드 구조를 최적화하고 유지보수성을 개선했습니다.
- **기술 문서화**: 크로스 엔티티 쿼리 무효화 패턴에 대한 가이드를 문서화하여 개발 생산성을 높였습니다.

제공해주신 커밋 로그를 바탕으로 작성한 `HISTORY.md` 형식의 릴리스 노트입니다.

### 2026-07-31

- **인증 및 통신 안정성 개선**
  - 새로고침 시 인증 상태 복원 전 게시글 목록이 호출되는 레이스 컨디션(Race Condition) 문제 해결
  - 게시글 등록 API 요청 시 `keepalive` 옵션을 적용하여 네트워크 안정성 및 데이터 전송 보장 강화

제공해주신 커밋 로그를 바탕으로 작성한 릴리스 노트입니다.

### 2026-07-31

- **북마크 기능 개선**: 미분류 항목 자동 이동 시 사용자 안내 로직을 추가하고, 작업 성공 토스트 메시지의 톤앤매너를 일관되게 조정하였습니다.

제공해주신 커밋 로그를 바탕으로 작성한 릴리스 노트입니다.

### 2026-07-30

- **북마크 기능 개선**: 폴더 내 전체 북마크 해제 시 노출되는 토스트 메시지를 일반 저장 동작과 명확히 구분하여 사용자 경험을 개선했습니다.

제공해주신 커밋 로그를 바탕으로 작성한 릴리스 노트입니다.

### 2026-07-30

- **북마크 시스템 개선**: 하나의 북마크가 여러 폴더에 동시에 소속될 수 있도록 다중 폴더 매핑 기능을 지원합니다.

요청하신 커밋 로그를 바탕으로 작성한 릴리스 노트입니다.

### 2026-07-28

- **게시글 접근 제어 및 인증 보안 강화**
  - 비공개 게시글 접근 시 에러 페이지가 정상적으로 노출되도록 예외 처리 로직을 개선하였습니다.
  - 로그아웃 시 잔존하는 캐시 문제를 해결하여 인증 상태의 데이터 무결성을 확보하였습니다.

요청하신 내용을 바탕으로 작성한 릴리스 노트입니다.

### 2026-07-28

- **검색 기능 개선**: 한/영 키보드 오타 자동 보정 알고리즘을 적용하여 검색 정확도 및 사용자 경험 향상

요청하신 내용을 바탕으로 작성한 릴리스 노트입니다.

### 2026-07-28

- **[Post]** 링크 수정 화면 진입 시 관심 분야 데이터가 초기화되던 버그 수정 및 상태 유지 로직 개선

제공해주신 커밋 로그를 바탕으로 작성한 릴리스 노트입니다.

### 2026-07-25

- 사용자 인증 초기화 로직 최적화: 불필요한 `useAuthInitialization` 훅을 제거하여 코드 베이스 경량화 및 유지보수성 향상

제공해주신 커밋 로그를 바탕으로 작성한 릴리스 노트입니다.

### 2026-07-25

- **초기 로딩 성능 최적화**
  - 초기 로딩 시 적용되던 인증 게이팅(Authentication Gating)을 제거하고, 셸(Shell)을 즉시 렌더링하도록 개선하여 사용자 체감 로딩 속도를 향상했습니다.
  - 셸 렌더링과 동시에 스켈레톤 UI를 도입하여 초기 로딩 경험을 최적화했습니다.

### 2026-07-20

- 로고 클릭 시 발생하던 불필요한 리다이렉트 왕복을 제거하여 UI 화면 깜박임 현상을 해결했습니다.

### 2026-07-20

- 프런트엔드 타입체크 명령 안내 및 tsconfig 설정 관련 기술 문서화
- 모바일 홈 피드에 '당겨서 새로고침' 기능 추가

### 2026-07-19

- 사용자의 북마크 관리 효율성 증대를 위해 미분류 북마크와 전체 북마크의 개수를 화면에 표시하는 기능을 구현했습니다.

### 2026-07-19

- 북마크 폴더 선택기에서 북마크 상태 스냅샷 기능을 도입하여 데이터 일관성을 강화했습니다.
- 북마크 폴더 삭제 후 발생할 수 있는 404 오류를 방지하고, 폴더 내 게시글 삭제 시 목록 및 개수가 즉시 반영되도록 수정하여 시스템 안정성과 사용자 경험을 개선했습니다.
- 전반적인 코드 스타일 컨벤션을 적용하고, 특히 인라인 `if` 문을 중괄호 블록으로 전환하며 `curly` 규칙을 도입하여 코드 가독성 및 유지보수성을 향상했습니다.

### 2026-07-18

- 로그인 및 회원가입 화면에 피드 진입 브랜드 링크를 추가하여 사용자 접근성을 개선했습니다.

### 2026-07-18

- 인증(auth) 모듈을 리팩토링하여 상단바 로그인 버튼과 로그인 모달을 통합했습니다.

```
### 2026-07-18
- 비로그인 사용자도 콘텐츠를 열람할 수 있도록 접근성을 확장하고, 사용자 편의를 위한 인라인 로그인 유도 UX를 도입했습니다.
- 모바일 환경의 사용자 경험을 개선하기 위해, ⌘ + Enter 단축키 힌트를 숨겨 UI 일관성을 확보했습니다.
```

### 2026-07-18

- 북마크 폴더 및 게시글에 대한 프리페치 기능 추가로 로딩 성능 향상

### 2026-07-15

- 브라우저 확대/축소 설정 시 발생하던 레이아웃 문제를 해결하기 위해 모바일 감지 진단 코드를 원복하여 레이아웃 안정성을 개선했습니다.

### 2026-07-15

- 모바일 환경에서 뷰포트의 `minimum-scale=1.0` 설정을 적용하여 화면이 의도치 않게 축소 렌더링되는 현상을 해결했습니다.

### 2026-07-15

- 모바일 환경 레이아웃 진단을 위한 뷰포트 오버레이 기능 추가

### 2026-07-14

- 데이터 갱신 시 발생하는 이전 데이터 잔상 현상을 제거하여 데이터 일관성 개선
- 모바일 환경에서 경로 이동 시 검색창이 자동으로 닫히도록 상태 관리 로직 개선

```
### 2026-07-14
 - TS7 deprecation에 대응하기 위해 빌드 설정에서 `baseUrl`을 제거하고 `paths`를 상대경로로 전환하여 빌드 안정성 및 미래 호환성을 개선했습니다.
```

### 2026-07-14

- 보관함 폴더 이동 시, 원본 폴더의 항목 건수가 정확하게 반영되도록 수정

### 2026-07-14

- 북마크 폴더 선택 팝업의 중복된 닫기 버튼을 제거하여 UI 안정성을 개선했습니다.
- 프로젝트 빌드 설정 파일(tsconfig.app.json)의 잘못된 `include` 및 `references` 항목을 정리하여 빌드 환경의 안정성을 강화했습니다.
- 북마크 취소 시 북마크 화면에 변경 사항이 즉시 반영되도록 로직을 개선하여 사용자 경험을 향상했습니다.

```
### 2026-07-14
 - 모바일 내비게이션을 하단 탭바 방식으로 개편하고, 기존 스와이프 전환 기능을 철회했습니다.
```

### 2026-07-14

- 모바일 환경에서 스와이프 제스처를 이용한 메뉴 전환 기능을 구현하여, 사용자 내비게이션 편의성을 향상시켰습니다.

### 2026-07-11

- 비밀번호 표시/숨김 토글 기능을 추가하고, `PasswordInput` 컴포넌트를 공통 컴포넌트로 분리하여 재사용성을 향상했습니다.
- 북마크 페이지 내 검색 기능을 추가하여 사용자 편의성을 높였습니다.

### 2026-06-28

- 토스트 메시지 단일 소유 원칙에 대한 개발 가이드 추가
- 에러 토스트가 중복 표시되는 문제 수정

### 2026-06-28

- 인앱 브라우저 환경에서 프로필 이미지 업로드 시 발생할 수 있는 비정상 응답에 대한 처리 로직을 강화하여 시스템 안정성을 향상시켰습니다.

### 2026-06-28

- 한글 UI 문자열을 중앙에서 관리하도록 구조를 개선하고, 하드코딩을 방지하는 규칙을 도입하여 코드의 유지보수성과 일관성을 크게 향상시켰습니다.

### 2026-06-28

- 북마크 폴더 API의 비정상 응답 발생 시에도 전체 피드가 안정적으로 동작하도록 에러 처리 로직을 개선하여 애플리케이션 안정성을 강화했습니다.

### 2026-06-28 - 북마크 폴더 관리 기능 도입

- 북마크를 효율적으로 분류하고 관리할 수 있도록 북마크 폴더 페이지 및 폴더 선택 사용자 경험(UX)을 추가했습니다.

### 2026-05-23

- 재배포 이후 발생하는 동적 청크 로드 실패 문제를 해결하고 시스템의 안정성을 개선했습니다.

### 2026-05-23

- 로그인 폼에서 이메일 저장 기능의 초기값이 올바르게 반영되지 않던 버그를 수정했습니다.

```
### 2026-05-17
 - AppLayout의 메인 콘텐츠 영역 패딩을 조정하여 전체적인 레이아웃 일관성을 개선했습니다.
```

### 2026-05-17

- 모바일 사이드바 및 검색창 백드롭 사용자 경험 개선
- Cmd+B (Mac) / Ctrl+B (Windows) 단축키 추가
- YouTube Music 스타일의 새로운 사이드바 레이아웃 추가

### 2026-05-17

- 네비게이션 바 모바일 검색 토글 기능을 `useToggle` 훅으로 리팩토링하여 코드 재사용성 및 유지보수성 증대.

### 2026-03-28

- 보호 경로 접근 시 토큰 유효성 검증 로직을 즉시 실행하도록 개선하여, 초기 로딩 성능을 향상시켰습니다.

### 2026-03-28

- 공통 텍스트 상수(TEXTS)를 분리하고 중복을 제거하여 코드 유지보수성과 일관성을 향상했습니다.

### 2026-03-22

- 댓글 내 포함된 링크에 대해 미리보기 카드를 표시하는 기능을 추가하여, 정보 접근성을 높이고 사용자 경험을 개선했습니다.

### 2026-03-22

- 포스트 삭제 시 낙관적 업데이트를 적용하여 UI 반응성 및 성능을 개선했습니다.

네, 요청하신 형식에 맞춰 릴리스 노트를 작성해 드립니다.

```
### 2026-03-22
- API 기본 URL의 폴백(fallback) 로직을 개선하여, 항상 올바른 기본값이 적용되도록 보장합니다.
```

### 2026-03-22

- API 클라이언트의 오류 처리 로직을 개선하여 처리되지 않은 rejection(거부)들을 안정적으로 처리하고, 애플리케이션의 전반적인 안정성을 향상했습니다.
- 배포 워크플로우에서 `VITE_API_BASE_URL` 환경 변수를 제거하여 배포 과정을 최적화하고 설정의 명확성을 높였습니다.

```
### 2026-03-22
- 배포 환경에서 `/api` 접두사를 사용하는 API 경로에 대한 설정 대응
```

### 2026-03-22

- 코드 변경 및 React Query 생명주기 관리에 대한 기술 지침을 추가하여 개발 일관성을 높였습니다.
- 포스트 카드에 원본 링크 복사 버튼 기능을 추가했습니다.

```markdown
### 2026-03-15

- 필터 칩에 낙관적 업데이트를 적용하여 UI 응답성을 향상시키고, 불필요한 hover 스타일을 제거하여 시각적 일관성을 개선했습니다.
```

### 2026-03-15

- 인증 토큰 갱신 시 발생할 수 있는 경쟁 조건(Race Condition) 문제를 수정하여 시스템 안정성을 강화하고, 댓글 기능의 사용자 경험을 개선했습니다.

### 2026-03-15

- 댓글 기능에 다중 이미지 첨부 및 관리 기능을 추가하고, 첨부된 이미지를 손쉽게 제어할 수 있도록 삭제 버튼 UI를 개선했습니다.

### 2026-03-15

- 마이페이지에 닉네임 및 아바타 프로필 수정 기능을 구현했습니다.
- 로그인 시 이메일 저장에 사용되는 `localStorage` 키 명칭을 수정하여 안정성을 개선했습니다.
- `auth.keys` 목 관련 테스트 실패를 수정하여 테스트 환경의 안정성을 높였습니다.

### 2026-03-14

- CloudFront 배포 환경에서 동적 청크 로드 실패 발생 시, 이를 감지하고 자동으로 페이지를 새로고침하여 사용자 경험 안정성을 확보했습니다.

### 2026-03-14

- 로그인 시 불필요한 최소 로딩 지연을 제거하여 성능을 최적화했습니다.

### 2026-03-14

- 애플리케이션 전반의 로딩 및 에러 처리 로직을 Suspense 패턴으로 일원화하여 사용자 경험을 개선하고 코드 복잡도를 낮췄습니다.
- UI 일관성 및 재사용성 향상을 위해 기존의 raw HTML 버튼들을 `atoms/elements` 컴포넌트 시스템으로 통합했습니다.

```
### 2026-03-14
- 게시물 수정 폼에 URL 복사 기능이 추가되었으며, CLAUDE 관련 문서가 보강되었습니다.
```

### 2026-03-14

- UI 시맨틱 컬러 토큰 정의 및 텍스트 전역 변수화를 통해 유지보수성과 확장성을 개선했습니다.

### 2026-03-14

- 인증 모듈의 로그인 폼에서 이메일 및 비밀번호 필드값이 기본적으로 빈 문자열로 초기화되도록 수정하여, 사용자 경험과 폼 데이터 관리의 일관성을 개선했습니다.

```markdown
### 2026-03-14

- 게시물 생성 시 로딩 뱃지 컴포넌트 기능 개선 및 `usePostCard` 훅 업데이트
```

### 2026-03-12

- 프론트엔드 도메인 구조를 FSD(Feature-Sliced Design) 아키텍처로 성공적으로 마이그레이션했습니다. (entities, features, widgets 등의 명확한 계층 분리) 이를 통해 코드의 모듈성, 확장성 및 유지보수성을 크게 향상시켰습니다.

### 2026-03-11

- 게시글 작성 기능을 비동기 방식으로 전환하여 사용자 경험(UX)의 응답성을 개선했습니다. 또한, 작업 진행 상태를 시각적으로 전달하기 위해 네비게이션 로딩 뱃지를 추가했습니다.

```markdown
### 2026-03-10

- PostCard 컴포넌트의 핵심 로직을 `usePostCard` 훅으로 분리하여 코드의 재사용성과 유지보수성을 향상시켰습니다.
```

### 2026-03-06

- AI 이벤트 처리를 위한 기존 SSE(Server-Sent Events) 훅인 `usePostAIEvents`를 제거하고, `ProtectedLayout`에서 관련 호출을 정리하여 코드베이스를 효율화했습니다.

### 2026-03-06

- **댓글 정렬 순서 결정: 오래된순(ASC) 유지**
  - BE `CommentService`의 `findAllByPostIdOrderByCreatedAtAsc` 정렬 방식을 유지하기로 확정.
  - 소셜 피드 특성상 대화 흐름이 위→아래로 이어지는 오래된순이 자연스럽고, Instagram·YouTube 등 주요 SNS 레퍼런스와도 일치.
  - 루트 댓글 및 답글(replies) 모두 동일하게 ASC 적용.

### 2026-03-02

- Service Worker 배포 안정성 및 신뢰성 개선:
  - `firebase-messaging-sw.js` 파일이 `vite-plugin-compression`에 의해 잘못 `.gz` 압축되어 브라우저에서 MIME 타입 불일치 오류로 Service Worker 등록이 실패하던 문제를 해결했습니다. (압축 플러그인에서 해당 파일 제외)
  - Service Worker 파일이 CloudFront에 캐시되어 새 버전 배포 시 브라우저가 이전 버전을 계속 사용하는 문제를 방지하기 위해, `deploy.yml`에서 SW 파일을 `no-cache` 및 `text/javascript` Content-Type으로 개별 업로드하도록 수정했습니다.
- 빌드 프로세스 성능 및 안정성 최적화:
  - `mkcert()` 함수가 CI 환경을 포함한 프로덕션 빌드에서 불필요하게 실행되어 빌드 속도를 저하시키거나 실패를 유발할 수 있던 문제를 해결했습니다. 이제 `localhost` 개발 모드에서만 활성화됩니다.

### 2026-03-02

- 배포 시 발생하던 흰 화면 문제를 성공적으로 해결하여, 서비스가 정상적으로 표시되도록 개선했습니다.

### 2026-03-02

- 전역 에러 처리 기능을 구현하여 애플리케이션의 안정성을 높였으며, 500 서버 오류 발생 시 사용자에게 적절한 안내 페이지를 제공하도록 개선했습니다.

### 2026-03-02

- 댓글 및 답글에 대한 FCM(Firebase Cloud Messaging) 기반 푸시 알림 기능이 추가되었습니다.

### 2026-03-02

- 프로젝트의 `package.json` 스크립트 및 README 테스트 문서화를 개선하여 코드 구조의 명확성과 유지보수성을 높였습니다.

```markdown
### 2026-03-02

- 안정적인 코드 품질 관리를 위한 테스트 인프라를 성공적으로 구축하였습니다.
```

### 2026-03-02

- 공유 UI 컴포넌트의 Storybook 스토리를 추가하여 개발 편의성 및 문서화를 강화하고, 타입 에러를 수정하여 코드 안정성을 개선했습니다.

### 2026-03-01

- 포스트 좋아요 및 북마크 기능이 추가되었습니다.
- 포스트 도메인의 기능 및 API 구조가 대폭 개선되었으며, 댓글 기능과 Interaction API가 독립적인 feature 단위 및 도메인으로 분리되었습니다.
- 공유 유틸리티(useImagePaste) 및 재사용 가능한 액션 버튼(ActionButton) 컴포넌트가 추가되었습니다.
- PostList, PostDetailPage 등 포스트 관련 UI 및 공통 UI 설정이 정리되고 PostCard 컴포넌트의 위치가 최적화되었습니다.

### 2026-03-01

- 애플리케이션 아키텍처 및 코드 품질 강화를 위한 대규모 리팩토링을 완료했습니다. `app/layouts` 기반으로 레이아웃 구조를 표준화하고, 인증 도메인 관련 로직(훅, 스키마, 스토어, 유틸)을 도메인 및 공유 레이어로 재배치하여 모듈 간 응집도와 재사용성을 높였습니다. 더불어, 아키텍처 및 안티패턴 방지를 위한 ESLint 규칙을 설정하여 코드 일관성과 유지보수성을 대폭 향상시켰습니다.

### 2026-03-01

- 네비게이션 바 검색 기능 전체 구현 및 사용자 경험 향상

### 2026-03-01

- `usePostList` 훅의 무한 스크롤 `rootMargin` 값을 3000px로 조정하여 다음 페이지 콘텐츠 로딩 시점을 앞당겼습니다.

```markdown
### 2026-02-28

- 무한 스크롤 다음 페이지 로딩 성능 개선을 위해 `rootMargin` 값을 600px에서 1000px로 조정했습니다.
```

### 2026-02-28

- Intersection Observer의 `rootMargin`을 600px로 설정하여 무한 스크롤의 다음 페이지 로딩 시점을 앞당기고 성능을 향상했습니다.

### 2026-02-28

- 게시물 수정 기능 도입을 위해 관련 UI, API, 라우팅 등 필수 기술 스택을 추가하고 통합했습니다.

### 2026-02-26

- 게시글 상세 페이지로 직접 접속 시, 뒤로가기 동작이 유효하지 않은 페이지로 이동하는 문제를 해결하여 내비게이션의 안정성을 향상했습니다.

### 2026-02-26

- 댓글 제출 및 파싱 과정에서 줄바꿈 처리 방식을 통일하여 콘텐츠 표시의 일관성과 정확성을 향상했습니다.

### 2026-02-25

- 모바일 환경에서 링크 복사 시 불필요한 토스트 알림을 방지하여 사용자 경험을 최적화했습니다.

### 2026-02-25

- 댓글 입력 및 수정 기능에 마크다운(Markdown) 실시간 미리보기 기능을 추가하여 사용자 작성 편의성과 최종 콘텐츠 정확도를 향상시켰습니다.

### 2026-02-24

- 댓글 기능 고도화:
  - 이미지 붙여넣기 업로드 기능
  - 링크 등록 시 링크 클릭 활성화 ( anchor 태그로 생성 )
  - 링크는 모바일에서는 현재 탭에서 열리도록, 웹에서는 새 탭에서 열리도록 하여, 기기 별로 대처
  - 작성자 식별 뱃지 시스템 구현

### 2026-02-24

- CSS 파일 내 Pretendard 폰트 경로 문제를 해결하여 안정적인 폰트 로딩을 보장하고, 사용자 인터페이스의 시각적 일관성을 개선했습니다.

### 2026-02-24

- 가변 폰트(Pretendard)를 도입하여 렌더링 성능을 최적화하고, 불필요한 정적 폰트 설정 및 프리로드를 제거하여 웹 애플리케이션의 로딩 효율을 개선했습니다.
- 댓글 작성자에게 '작성자' 배지를 시각적으로 표시하는 기능을 구현하여, 사용자 경험(UX)을 향상시키고 정보 식별성을 높였습니다.

---

### [YYYY-MM-DD]

- 인증 시스템의 안정성과 오류 처리 능력을 향상시키기 위해 누락 및 유효하지 않은 리프레시 토큰에 대한 전용 에러 코드를 추가하여, 보다 예측 가능하고 견고한 API 응답을 제공합니다.

### 2023-11-20

- **Gemini 기반 자동 히스토리 업데이트 워크플로우 구축 및 개발 프로세스 최적화**
  최신 AI 기술(Google Generative AI)을 활용하여 프로젝트 히스토리 문서를 자동으로 생성하고 업데이트하는 워크플로우를 성공적으로 구축했습니다. 이를 통해 수동 문서화 작업에 소요되는 시간을 대폭 절감하고 개발 생산성을 향상시켰습니다.
  - 기존 pre-push 훅을 제거하여 개발자의 커밋 및 푸시 과정을 간소화하고 전체 개발 워크플로우의 효율성을 증대시켰습니다.
  - 자동 생성된 커밋이 기존 pre-commit 훅과 충돌하지 않도록 예외 처리 로직을 구현하여 시스템 안정성 및 통합성을 확보했습니다.
  - `@google/generative-ai` 패키지 통합을 통해 실질적인 AI 적용 역량을 입증하고, 개발 환경에서의 AI 활용 가능성을 확장했습니다.

```markdown
### [날짜] v[버전명]

- 사용자 경험 및 브랜드 아이덴티티 강화를 위해 기본 Vite 아이콘을 사용자 정의 파비콘 및 웹 매니페스트로 교체하여 애플리케이션의 시각적 통일성과 완성도를 높였습니다. 이는 PWA(Progressive Web App) 기능의 초기 기반을 마련하고, 사용자가 홈 화면에 앱을 추가했을 때의 경험을 개선하는 데 기여합니다.
```

# Link Sphere Project History

이 문서는 프로젝트의 개발 내역을 시간 순서대로 기록합니다.

## 10단계: 검색 기능 확장 및 UX 편의성 개선 (Search Expansion & UX Improvements)

- `feat`: 게시물 목록 검색에 닉네임 필터링 기능 추가 및 연동
  - 닉네임 `#` 프리픽스를 인식하는 파서 구조 추가 및 백엔드 API 검색 연동
- `feat`: 목록과 상세 페이지 간 이동 시 이전 스크롤 위치 보존 기능 구현
- `feat`: 게시물 목록 최초 로딩 시 상단 NProgress 바를 표시하여 응답성 시각화
- `fix`: PostCard 컴포넌트 내부 드롭다운 메뉴 사용 시 `pointer-events: none` 속성이 해제되지 않던 버그 수정 (비모달 방식 변경)
- `chore`: GitHub Actions History 워크플로우를 위한 패키지 및 SHA 환경변수 전달 로직 수정

## 초기 설정 (Initial Setup)

### Backend

- `29acbd2` feat: 초기 프로젝트 설정 및 전체 소스코드 커밋
- `db8638b` docs: create initial README.md file

### Frontend

- `7ce4c30` design: atoms mvp to restart

## 1단계: 프론트엔드 UI/UX 기초 및 컴포넌트 (Frontend Basics)

- `7f196b5` feat: Storybook 환경 구성 및 UI 컴포넌트 스토리 추가, 스타일 시스템 개선
- `50eea61` feat: 폰트 최적화, 테마 시스템 도입 및 빌드 환경 개선
- `08dd0ae` fix: Vite public 경로 관련 폰트 로드 경고 해결
- `42b4432` feat: ScrollToTop 컴포넌트 추가 및 React Query Devtools 위치 조정
- `270e59e` test: ScrollToTop 컴포넌트 스토리 추가

## 2단계: 핵심 기능 구현 (Post & Auth Features)

- `b6920b2` feat: 게시글 관련 페이지 추가 및 라우팅 구조 변경
- `7d8a1a6` feat: 게시글 생성 API 및 관련 훅, UI 컴포넌트 추가
- `0413473` feat: Supabase 인증 기능 추가 및 라우팅 보호 구현
- `0d95703` refactor: 공유 설정 및 타입 리팩토링
- `ed35eec` feat: 공통 API 모듈 추가 (카테고리 옵션)
- `2bb44b4` feat: FormCheckboxGroup 공통 UI 컴포넌트 추가

## 3단계: 리팩토링 및 최적화 (Refactoring)

- `0122ec6` refactor: Member 도메인 스키마 간소화
- `654effa` refactor: Auth 도메인 리팩토링 - 역할(role) 기반 인증 제거

## 4단계: 백엔드 AI 분석 및 비동기 처리 (Backend AI & Async)

- `80d8861` feat: Add Async, SSE, and Gemini AI infrastructure
  - 비동기 처리를 위한 설정 (AsyncConfig)
  - SSE(Server-Sent Events) 서비스 구현
  - Gemini AI 연동 서비스 구현
- `55b2bcc` feat: Implement async post creation with AI analysis
  - 게시글 생성 로직 비동기화
  - AI 분석 및 태그/요약 자동 생성
- `c9de0f5` feat: Implement asynchronous AI post processing for posts and enhance JWT token resolution to support SSE.
  - JWT 토큰 처리 개선 및 SSE 지원 강화

## 5단계: 프론트엔드 리팩토링 및 프로필 연동 (Frontend Refactoring & Profile)

- `feat`: 사용자 프로필 연동 및 Navbar UI 개선
  - `fetchAccount` API 연동 (`useFetchAccountQuery`, `useAccount` hook 추가)
  - Navbar에 로그인한 사용자 아바타 및 이름 표시
- `refactor`: Auth 도메인 API 구조 개선
  - `auth.api.ts`, `auth.keys.ts`, `auth.queries.ts` 외 파일 구조 정리
  - `account` 관련 로직을 `auth` 도메인으로 통합

## 6단계: UI/UX 개선 및 아키텍처 문서화 (UI/UX Improvement & Architecture)

- `fix`: 툴팁 텍스트 사이즈 조정 (모바일/데스크탑 분기 처리)
- `fix`: 모바일 화면 스크롤 방지를 위한 패딩 조정
- `docs`: 에러 핸들링 아키텍처 문서 추가 및 개발 이력 업데이트

## 7단계: Form 리팩토링 및 회원가입 구현 (Form Refactoring & Signup)

### Form 컴포넌트 구조 개선

- `a6593dd` refactor: Form 컴포넌트 구조 개선 및 form 디렉토리로 이동
  - `FormField`, `FormInput`, `FormInputPassword`, `FormCheckboxGroup`을 `form/` 디렉토리로 재구조화
  - `FormField` 기본 컴포넌트 추가 (레이블, 설명, 에러 메시지 통합 관리)

### 회원가입 기능 및 UI 개선

- `2a23878` feat: 회원가입 기능 추가 및 인증 폼 개선
  - 회원가입 페이지(`SignUpPage`), 폼(`SignUpForm`), hooks(`useSignUp`) 추가
  - 로그인 폼 및 페이지 개선
- `d8d1026` feat: TooltipWrapper 컴포넌트 추가 및 Button 컴포넌트 개선
  - Tooltip 기능을 제공하는 래퍼 컴포넌트 추가
  - Button 컴포넌트 개선

### 설정 및 에러 핸들링

- `9936f4f` chore: 라우트 경로, 텍스트 설정 및 React Query 에러 핸들링 개선
  - 라우트 설정, 텍스트 상수 업데이트
  - React Query 에러 핸들링 로직 개선

### Auth 도메인 리팩토링

- `6000f79` refactor: Auth API 및 스키마 구조 개선
  - Account 중심의 스키마 구조로 통일 (LoginRequest → Login, Member → Account)
  - `useCreateAccountMutation` 추가 및 409 Conflict 에러 핸들링 구현
  - 로그인/회원가입 스키마 및 hooks 개선

### API 및 도메인 정리

- `b13d88e` refactor: API 클라이언트 에러 처리 개선 및 Member 도메인 제거
  - API 에러 응답 JSON 파싱 개선 (텍스트 응답 처리)
  - signup 엔드포인트 추가
  - 미사용 Member 도메인 스키마 및 유틸 제거

### Post 스키마 통일

- `42c9da5` refactor: Post 스키마 개선 및 의존성 업데이트
  - Post 스키마를 Account 기반으로 통일
  - 앱 라우팅 업데이트 (SignUpPage 추가)
  - shadcn/ui sonner 패키지 추가 (Toast 알림용)

### 백엔드 테스트

- `f942091` test: MemberService 테스트 추가
  - MemberService 단위 테스트 구현

## 8단계: 배포 자동화 및 기능 개선 (Deployment & Features)

### 배포 (Deployment)

- `feat`: S3 및 CloudFront 배포를 위한 GitHub Actions 워크플로우 추가
  - 빌드, S3 업로드, CloudFront 캐시 무효화 자동화
  - OIDC 인증 방식 적용 및 보안 강화
- `fix`: 배포 환경 변수 및 권한 설정 수정
  - Vite API URL 환경 변수 업데이트
  - GitHub Pages 권한 제거 및 AWS OIDC 권한 명시
- `chore`: GitHub Actions 배포 워크플로우 최적화 (`paths` 허용 리스트 방식 적용)

### 기능 (Features)

- `feat`: 게시글 상세 페이지 및 삭제 기능 구현
  - 게시글 상세 조회 및 삭제 로직 추가
  - 공통 모달 시스템 도입
- `feat`: 날짜 유틸리티 개선
  - `DateUtil` 도입으로 타임스탬프 포맷팅 표준화 (Asia/Seoul 기준)
- `refactor`: 로그인 훅 리팩토링
  - 불필요한 기본값 및 useEffect 제거로 로직 간소화

## 9단계: 댓글 상호작용 및 UI 고도화 (Comment Interactions & UI Enhancement)

- `feat`: 댓글 수정 기능 구현 및 UI 개선
  - `CommentItem` 수정 모드(textarea) 및 저장/취소 기능 구현
  - 댓글 내용 줄바꿈(`whitespace-pre-wrap`) 및 단어 끊김 방지 적용
  - `useUpdateCommentMutation` 추가 및 실시간 목록 무효화 연동
  - 버튼 타입 명시 및 시맨틱 마크업 보완
