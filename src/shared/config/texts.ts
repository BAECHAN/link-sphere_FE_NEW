/**
 * UI 텍스트 상수
 *
 * 애플리케이션 전역에서 사용되는 UI 텍스트들을 중앙에서 관리합니다.
 * 다국어 지원을 위한 기반이 될 수 있습니다.
 */

// 여러 곳에서 재사용되는 공통 텍스트

const COMMON_TEXT = {
  saving: '저장 중...',
  submitting: '등록 중...',
  updating: '수정 중...',
  confirm: '확인',
  cancel: '취소',
  keepWriting: '계속 쓰기',
} as const;

// post 폼 create/update 공통 필드
const POST_FORM_COMMON = {
  titleLabel: '제목 (선택사항)',
  memoLabel: '메모 (선택사항)',
  memoPlaceholder: '예: 부모님 생신 때 갈 곳',
  memoDescription: '나만 볼 수 있어요. 여기 적은 말로 이 글을 검색할 수 있어요.',
  categoryLabel: '관심 분야 (선택사항)',
  privateLabel: '나만 보기 (비공개)',
  privateDescription: '체크하면 다른 사람에게 공개되지 않고 나만 볼 수 있는 게시물로 저장돼요.',
} as const;

// 브라우저 탭 제목. 뒤쪽 이름은 index.html의 기본 탭 제목(<title>Link Sphere</title>)에 맞춘다
const SITE_NAME = 'Link Sphere';
const withSiteName = (name: string) => `${name} - ${SITE_NAME}`;

// 숨기거나 신고한 대상. 두 이름 모두 ㄹ 받침으로 끝나 뒤에 붙는 조사가 같다
const CONTENT_NAME = { POST: '글', COMMENT: '댓글' } as const;

type ContentTarget = keyof typeof CONTENT_NAME;

export const TEXTS = {
  common: { ...COMMON_TEXT },
  pages: {
    home: '홈',
    post: {
      ROOT: '링크',
      SUBMIT: '링크 등록',
    },
  },
  // 화면마다 다른 브라우저 탭 제목. 화면 이름은 라우트의 handle에 적는다(AppRoutes.tsx)
  documentTitle: {
    site: SITE_NAME,
    screen: withSiteName,
  },
  labels: {
    nickname: '닉네임',
    email: '이메일',
    password: '비밀번호',
    currentPassword: '현재 비밀번호',
    newPassword: '새 비밀번호',
    confirmPassword: '비밀번호 확인',
    message: '메시지',
  },
  placeholders: {
    nickname: '한글/영문 2~20자 이내',
    email: 'example@email.com',
    password: '비밀번호 입력',
    confirmPassword: '비밀번호를 다시 입력하세요',
    message: '메시지를 입력하세요.',
    postSearch: '키워드나 @카테고리, #닉네임으로 검색',
    bookmarkSearch: '북마크 내 검색',
    folderNameSearch: '폴더 이름 검색',
  },
  buttons: {
    retry: '다시 시도',
    refresh: '새로고침',
    home: '홈으로 이동',
    back: '뒤로가기',
    login: '로그인',
    myComments: '내 댓글',
    accountSettings: '계정 설정',
    logout: '로그아웃',
    excelDownload: '엑셀 다운로드',
    reset: '초기화',
    bookmarkOnly: '북마크한',
    likedOnly: '좋아요한',
    myPosts: '내가 작성한',
    privateOnly: '나만 볼 수 있는',
    hideBots: '봇 글 숨기기',
    search: '검색',
    delete: '삭제',
    confirm: COMMON_TEXT.confirm,
    cancel: COMMON_TEXT.cancel,
    // 떠난 뒤 실패 토스트의 버튼 - 그 폼으로 돌아가 입력을 되살린다(messages.error.leftPageFailure)
    signUpAgain: '다시 가입하기',
    createPostAgain: '다시 등록하기',
    updatePostAgain: '다시 수정하기',
  },
  auth: {
    title: '로그인',
    description: '아이디와 비밀번호를 입력해주세요.',
    guard: {
      title: '로그인이 필요한 서비스예요',
      // 로그인이 풀렸는데 쓰던 화면에 그대로 두고 연 로그인 창 - 이유(auth.store SignedOutInPlaceReason)별 제목·설명
      expired: {
        title: '로그인이 만료됐어요',
        description: '다시 로그인하면 하던 작업을 이어서 할 수 있어요.',
      },
      signedOutElsewhere: {
        title: '다른 탭에서 로그아웃했어요',
        description: '다시 로그인하면 작성 중인 내용을 이어서 쓸 수 있어요.',
      },
    },
    login: {
      title: 'LinkSphere에 오신 걸 환영해요',
      subtitle: '링크를 공유하고 발견해보세요.',
      signingIn: '로그인 중...',
      signIn: '로그인',
      noAccount: '계정이 없으신가요?',
      signUp: '회원가입',
      forgotPassword: '비밀번호를 잊으셨나요?',
    },
    signup: {
      title: '계정 만들기',
      subtitle: 'LinkSphere에 가입하고 링크 공유를 시작해보세요.',
      signingUp: '가입 중...',
      signUp: '회원가입',
      alreadyAccount: '이미 계정이 있으신가요?',
      // 앞의 "운영 원칙"은 새 탭으로 여는 링크다(TEXTS.guidelines.pageTitle)
      agreeToGuidelines: '을 읽었고 동의해요. (필수)',
      signIn: '로그인',
      // 이메일·닉네임 실시간 중복확인 문구 - 프로필 수정 섹션(TEXTS.mypage.*)과 별개
      // 화면이라 키를 공유하지 않는다
      checking: '확인 중이에요...',
      emailAvailable: '사용 가능한 이메일이에요.',
      // 탈퇴 유예 중인 이메일도 가입이 막혀 이 문구가 뜬다 - 그 이메일이 탈퇴 중인지는 드러내지 않고
      // 복구 방법만 함께 알린다(재가입 정책: link-sphere_BE_NEW docs/ACCOUNT-DELETION.md §5-3)
      emailDuplicate: '이미 가입된 이메일이에요. 탈퇴를 신청했다면 로그인해서 취소할 수 있어요.',
      nicknameAvailable: '사용 가능한 닉네임이에요.',
      // 확인 문구가 없을 때 그 줄을 채우는 평소 안내 - 닉네임은 account.schema.ts의
      // nicknameValidationSchema 규칙과 맞춘다
      emailHint: '가입 인증 메일을 받을 주소예요.',
      nicknameHint: '2~20자, 한글·영문·숫자·_ . - 가능해요.',
      checkEmailTitle: '가입을 완료했어요',
      checkEmailDescription:
        '입력하신 이메일로 인증 메일을 보냈어요. 메일함에서 링크를 확인해주세요.',
      goToLogin: '로그인하러 가기',
    },
    forgotPassword: {
      title: '비밀번호를 잊으셨나요?',
      subtitle: '이메일을 입력하면 재설정 링크를 보내드려요.',
      submitting: '전송 중...',
      submit: '재설정 링크 보내기',
      backToLogin: '로그인으로 돌아가기',
      checkEmailTitle: '메일함을 확인해주세요',
      // "비밀번호 재설정"을 한 덩어리로 읽히게 하려고 여기서 줄을 바꾼다(CardDescription에서
      // <br/>로 연결 - CreatePostForm.tsx의 description1/2와 같은 패턴)
      checkEmailDescription1: '해당 이메일로 가입된 계정이 있다면 비밀번호 재설정',
      checkEmailDescription2: '링크를 보내드렸어요.',
      checkSpamHint: '스팸함이나 프로모션함도 확인해보세요.',
      resendPrompt: '메일이 안 왔나요',
      resend: '다시 보내기',
    },
    resetPassword: {
      title: '비밀번호 재설정',
      subtitle: '새 비밀번호를 입력해주세요.',
      submitting: '재설정 중...',
      submit: '비밀번호 재설정',
      invalidTokenTitle: '유효하지 않은 링크예요',
      invalidTokenDescription: '이 재설정 링크는 유효하지 않거나 만료됐어요.',
      // "다시 요청해주세요"가 문장 끝에서 잘려 다음 줄로 넘어가면 뜻이 끊겨 보여 별도
      // 키로 분리했다 - 컴포넌트에서 whitespace-nowrap으로 묶어 렌더링한다
      // (docs/DECISIONS.md 2026-08-13, "등록 중..." 배지가 "등록"/"중..."으로 쪼개졌던
      // 사고와 같은 이유 - 짧은 행동 유도 문구는 중간에 끊기면 안 된다).
      invalidTokenRetryPrompt: '다시 요청해주세요.',
      requestNewLink: '새 링크 요청하기',
    },
    verifyEmail: {
      // 제목(h1)은 인증 결과에 따라 바뀌어, 탭 제목에는 화면 이름을 쓴다
      screenName: '이메일 인증',
      pendingTitle: '이메일을 확인하고 있어요',
      successTitle: '이메일 인증이 완료됐어요',
      successDescription: '이제 글쓰기와 댓글 작성을 자유롭게 이용할 수 있어요.',
      errorTitle: '인증에 실패했어요',
      errorDescription: '링크가 유효하지 않거나 이미 사용됐어요.',
      // 응답을 못 받아 인증됐는지 모르는 경우 - 토큰이 이미 쓰였을 수 있어 "실패"라고 하지 않는다
      unknownTitle: '인증됐는지 확인하지 못했어요',
      unknownDescription: '연결을 확인한 뒤 계정 설정에서 인증 상태를 확인해주세요.',
      goToFeed: '홈으로 이동',
      goToLogin: '로그인하러 가기',
      goToAccountSettings: '계정 설정으로 이동',
    },
    // 비밀번호를 새로 만드는 폼(가입·재설정·변경) 공통 - 입력칸 아래 조건 체크리스트와
    // 확인 칸 일치 문구(entities/auth/ui/PasswordRequirementList·PasswordConfirmMessage)
    password: {
      requirements: {
        minLength: '8자 이상',
        letter: '영문',
        digit: '숫자',
        special: '특수문자',
      },
      confirmMatch: '비밀번호가 일치해요.',
      capsLockOn: 'Caps Lock이 켜져 있어요.',
    },
  },
  nav: {
    brand: 'LinkSphere',
    feed: '홈',
    submit: '링크 공유',
    bookmark: '북마크',
    logIn: '로그인',
    logOut: '로그아웃',
    loggingOut: '로그아웃 중...',
    openMenu: '메뉴 열기',
    collapseMenu: '메뉴 접기',
    expandMenu: '메뉴 펼치기',
    openSearch: '검색 열기',
    switchToDark: '다크 모드로 전환',
    switchToLight: '라이트 모드로 전환',
    saving: COMMON_TEXT.saving,
  },
  mypage: {
    title: '프로필 수정',
    description: '닉네임과 프로필 이미지를 변경할 수 있어요.',
    save: '저장하기',
    changeImage: '이미지 변경',
    checkingNickname: '확인 중...',
    nicknameAvailable: '사용 가능한 닉네임이에요.',
    // 확인 문구가 없을 때 그 줄을 채우는 평소 안내 - auth.signup.nicknameHint와 같은 규칙
    nicknameHint: '2~20자, 한글·영문·숫자·_ . - 가능해요.',
  },
  accountSettings: {
    title: '계정 설정',
    emailVerificationNeeded:
      '이메일 인증이 필요해요. 글쓰기·댓글쓰기를 하려면 인증을 완료해주세요.',
    emailVerificationResend: '인증 메일 다시 보내기',
    emailVerificationResending: '보내는 중...',
    passwordSectionTitle: '비밀번호 변경',
    changePasswordSubmit: '비밀번호 변경',
    changePasswordSubmitting: '변경 중...',
    logoutAllSectionTitle: '로그인된 기기',
    logoutAllSectionDescription:
      '기기를 잃어버렸거나 공용 PC에서 로그아웃을 잊었다면 모두 끊을 수 있어요. 이 기기도 로그아웃돼요.',
    logoutAllSubmit: '모든 기기에서 로그아웃',
    logoutAllSubmitting: '로그아웃 중...',
    logoutAllConfirmMessage: '모든 기기에서 로그아웃할까요? 이 기기에서도 다시 로그인해야 해요.',
    logoutAllConfirmSubmit: '로그아웃',
    deleteSectionTitle: '회원 탈퇴',
    // 14는 BE AccountDeletionService.GRACE_PERIOD(link-sphere_BE_NEW)와 반드시 같은 값이어야
    // 한다 - 자동 동기화 장치는 없으므로 그쪽을 바꾸면 이 문구도 같이 바꾼다.
    // 마지막 문장은 재가입 정책(BE docs/ACCOUNT-DELETION.md §5-3) - 정리 배치가 4일마다 돌아 실제로는
    // 최대 18일까지 같은 이메일이 막히므로 "14일 뒤"라고 날짜를 약속하지 않는다.
    // 삭제된다고 적은 목록은 BE가 탈퇴 정리 때 지우는 것과 같아야 한다 - 회원 개인 데이터가 새로 생기면 함께 더한다.
    deleteSectionDescription:
      '탈퇴를 신청하면 바로 로그아웃되고, 작성한 글과 댓글은 "탈퇴한 사용자"로 표시돼요. 14일 안에 다시 로그인하면 탈퇴가 취소돼요. 14일이 지나면 북마크·좋아요·조회 기록·메모·받은 알림이 삭제되고 되돌릴 수 없어요. 탈퇴가 끝난 뒤 같은 이메일로 다시 가입하면 새 계정이 되고, 이전 글·댓글과는 연결되지 않아요.',
    deleteSubmit: '회원 탈퇴',
    deleteSubmitting: '탈퇴 중...',
    deleteConfirmMessage: '정말 탈퇴하시겠어요? 14일 안에 다시 로그인하면 취소할 수 있어요.',
  },
  version: {
    title: '배포 확인',
    description: '지금 이 탭이 실행 중인 빌드와 서버에 배포된 빌드를 비교해요.',
    loadedBuild: '이 탭이 실행 중인 빌드',
    deployedBuild: '서버에 배포된 빌드',
    entryScript: '진입 스크립트',
    deployedAt: '배포 시각',
    runNumber: '워크플로우 실행 번호',
    devModeNotice: '개발 서버에는 /version.json이 없어 서버 빌드를 확인할 수 없어요.',
    checkFailedNotice: '서버 빌드 정보를 불러오지 못했어요.',
    bannerMatch: '최신 배포와 동기화됐어요.',
    bannerMismatch: '배포와 달라요. 새로고침하면 최신으로 바뀌어요.',
    viewChanges: '변경된 커밋 보기',
    viewChangelog: '변경 이력 보기',
    reload: '새로고침',
  },
  recentSearch: {
    title: '최근 검색',
    clearAll: '모두 지우기',
    empty: '최근 검색어가 없어요.',
    removeItem: '검색어 삭제',
    // 드롭다운 맨 아래 단축키 안내 줄의 설명(키 글자는 TEXTS.shortcuts)
    keyboardHint: {
      move: '이동',
      remove: '삭제',
      search: '검색',
      close: '닫기',
    },
  },
  post: {
    list: {
      heading: '최근 링크',
      submit: '링크 공유',
      // 로그아웃 상태에서 주소에 로그인 전용 범위 필터가 남아 있을 때 목록 자리에 띄우는 안내
      loginRequired: {
        title: '로그인하면 볼 수 있어요',
        description:
          '북마크·좋아요·내가 작성한 글처럼 내 활동으로 고르는 조건은 로그인한 뒤에 적용돼요.',
      },
    },
    form: {
      create: {
        title: '링크 공유하기',
        description1: '공유하고 싶은 유용한 아티클이나 리소스의 URL을 입력하세요.',
        description2: '자동으로 제목과 이미지를 가져오고 태그를 생성해요.',
        urlLabel: 'URL',
        urlPlaceholder: 'https://example.com/amazing-article',
        titleLabel: POST_FORM_COMMON.titleLabel,
        titlePlaceholder: '제목 (비워두면 자동으로 가져와요)',
        memoLabel: POST_FORM_COMMON.memoLabel,
        memoPlaceholder: POST_FORM_COMMON.memoPlaceholder,
        memoDescription: POST_FORM_COMMON.memoDescription,
        categoryLabel: POST_FORM_COMMON.categoryLabel,
        bookmarkLabel: '북마크',
        bookmarkSelect: '폴더를 탭하면 선택돼요.',
        bookmarkNone: '북마크 안 함',
        privateLabel: POST_FORM_COMMON.privateLabel,
        privateDescription: POST_FORM_COMMON.privateDescription,
        submit: '링크 공유하기',
      },
      update: {
        title: '링크 수정하기',
        description: 'URL, 제목, 메모, 관심 분야, 공개 설정을 수정할 수 있어요.',
        urlLabel: 'URL',
        urlPlaceholder: 'https://example.com/amazing-article',
        urlChangedNotice: 'URL을 바꾸면 제목·설명·이미지·AI 요약을 새 링크에서 다시 가져와요.',
        // 제목만 비운 경우는 제목만 다시 가져온다(설명·태그·AI 요약은 그대로) - BE updatePost 참고.
        titleClearedNotice:
          '제목을 비우면 링크에서 제목을 다시 가져와요. 가져오지 못하면 기존 제목이 유지돼요.',
        titleLabel: POST_FORM_COMMON.titleLabel,
        titlePlaceholder: '제목 (비워두면 자동으로 가져와요)',
        memoLabel: POST_FORM_COMMON.memoLabel,
        memoPlaceholder: POST_FORM_COMMON.memoPlaceholder,
        memoDescription: POST_FORM_COMMON.memoDescription,
        categoryLabel: POST_FORM_COMMON.categoryLabel,
        privateLabel: POST_FORM_COMMON.privateLabel,
        privateDescription: POST_FORM_COMMON.privateDescription,
        update: '수정하기',
      },
      // 작성 중 링크 미리보기 카드(LinkPreviewCard) - 등록·수정 폼 공용
      preview: {
        placeholder: 'URL을 입력하면 미리보기가 여기 보여요.',
        loading: '링크 정보를 가져오는 중이에요.',
        failed: '미리보기를 불러오지 못했어요. 그래도 등록할 수 있어요.',
        ariaLabel: '링크 미리보기',
      },
      // URL 앞에 글자가 붙은 공유 문구를 나눈 뒤 URL 칸 아래 안내(useSharedTextUrlSplit) - 등록·수정 폼 공용
      sharedText: {
        movedToTitle: 'URL 앞 글자를 제목으로 옮겼어요.',
        urlOnly: '제목이 이미 있어서 URL 앞 글자는 지웠어요.',
      },
    },
    // 나만 보는 메모 창과 그 창을 여는 버튼. 카드 상자의 이름표는 card.memo
    memo: {
      title: '메모',
      description: '나만 볼 수 있어요.',
      placeholder: POST_FORM_COMMON.memoPlaceholder,
      save: '저장',
      add: '메모 추가',
      edit: '메모 수정',
      // 북마크 저장 안내(토스트)의 버튼
      write: '메모 쓰기',
    },
    card: {
      // 댓글(CommentAuthor, BE가 채워주는 "탈퇴한 사용자")과 표시를 통일한다 - 예전엔
      // 게시글만 "Anonymous"로 따로 표시됐다(2026-09-29 발견한 불일치).
      withdrawnAuthor: '탈퇴한 사용자',
      visitWebsite: 'Visit Website',
      aiSummary: 'AI 요약',
      memo: '내 메모',
      semanticMatch: '검색어와 의미가 비슷한 글이에요',
      makePublic: '전체 공개로 전환',
      makePrivate: '비공개로 전환',
      edit: '수정',
      publicLabel: '전체 공개',
      privateLabel: '나만 보기',
      saving: COMMON_TEXT.saving,
      metadataUnavailable: '이 링크의 정보를 가져오지 못했어요.',
      copyOriginalLink: '원본 링크 복사',
      share: '게시글 공유',
      visibilityConfirmTitle: '공개 설정 변경',
      visibilityToPublic: '전체 공개로',
      visibilityToPrivate: '나만 보기(비공개)로',
      visibilityConfirmMessage: (action: string) => `이 게시물을 ${action} 전환할까요?`,
      // 확인창 버튼 전용 짧은 문구 - 메시지의 action(괄호 설명 포함)과 달리 버튼은 좁아서
      // 괄호 없이 결과만 말한다. "확인"만으로는 버튼을 안 보고 메시지를 읽어야만 무엇을
      // 확정하는지 알 수 있었다(2026-09-29, 버튼 문구 규칙 정립).
      visibilityConfirmButtonToPublic: '전체 공개로 전환',
      visibilityConfirmButtonToPrivate: '나만 보기로 전환',
    },
    detail: {
      // BE가 삭제·비공개를 같은 404로 응답해 둘을 함께 덮는다
      notFound: {
        title: '삭제됐거나 볼 수 없는 포스트예요',
        description: '작성자가 지웠거나 나만 보기로 바꿨을 수 있어요.',
      },
      // 운영자가 숨긴 글을 남이 열었을 때
      hidden: {
        title: '운영자가 숨긴 포스트예요',
        description: '운영 원칙에 맞지 않아 지금은 볼 수 없어요.',
        descriptionForRights: '권리를 침해했다는 요청을 받아 지금은 볼 수 없어요.',
      },
      // 유입 경로별로 실제 목적지가 달라 라벨을 그때그때 고른다 (usePostDetail.ts의 resolveBackLabel 참고).
      // backToList: 피드·검색 유입, 앱 안 이력 없이 연 경우(공유링크 등) — 실제로 /post로 감,
      //   이름 있는 화면(포스트 목록)이라 약속할 수 있다.
      // 그 외(북마크 - 폴더마다 화면이 달라 하나로 이름 붙일 수 없음, 상세 자기 링크 등
      //   출처 불명)는 목적지를 약속하지 않는 공용 문구 buttons.back을 쓴다.
      backToList: '목록으로',
      // 브라우저 탭 제목
      documentTitle: withSiteName,
    },
    search: {
      corrected: (query: string) => `'${query}'(으)로 검색한 결과예요.`,
      appliedCount: (count: number) => `조건 ${count}개 적용 중`,
      likedFilterLimited: (limit: number) =>
        `최근 좋아요 ${limit.toLocaleString('ko-KR')}개까지 보여요`,
      applying: '결과를 불러오는 중이에요.',
    },
  },
  comment: {
    list: {
      loadError: '댓글을 불러오지 못했어요.',
      heading: '댓글',
      empty: '첫 번째 댓글을 남겨보세요!',
      // 알림으로 온 댓글이 화면의 목록에 아직 없을 때 뜨는 버튼. 답글도 함께 센다(docs/COMMENT.md §5)
      showNew: (count: number) => `새 댓글 ${count}개 보기`,
    },
    form: {
      replyPlaceholder: '답글을 작성하세요...',
      commentPlaceholder: '댓글을 작성하세요...',
      editPlaceholder: '수정할 내용을 입력하세요...',
      preview: '미리보기',
      removeImageAt: (order: number) => `이미지 ${order} 삭제`,
      attachImage: '이미지 첨부',
      dropHere: '이미지를 여기에 놓으세요',
      attachHint: '클릭·드래그·붙여넣기로 이미지 첨부',
      cancel: '취소',
      save: '저장',
      saving: COMMON_TEXT.saving,
      submitReply: '답글 등록',
      submitComment: '댓글 등록',
      showPreview: '미리보기 펼치기',
      hidePreview: '미리보기 접기',
      mobileBarTrigger: '댓글을 작성하세요...',
      // 글자 수(0 / 2,000) 뒤에 붙는다 - 상한이 UTF-8 바이트라 한글 1자 = 3바이트로 환산해 센다(CommentUtil.countHangulEquivalentChars)
      contentCountSuffix: '자 · 한글 기준',
      // 글 카드의 공유 버튼으로 복사해 둔 다른 글의 링크를 빈 입력칸에 넣는 버튼(docs/COMMENT.md §5).
      // 제목이 길면 화면에서 뒤가 잘리므로 동작을 앞에 둔다. 제목이 빈 글은 제목 없는 문구를 쓴다
      insertCopiedLink: (title: string) => `링크 넣기 · ${title}`,
      insertCopiedLinkUntitled: '복사한 글 링크 넣기',
    },
    item: {
      authorBadge: '작성자',
      reply: '답글 달기',
      edit: '수정',
      like: '좋아요',
    },
    myList: {
      pageTitle: '내 댓글',
      empty: '아직 작성한 댓글이 없어요.',
      loadError: '내 댓글을 불러오지 못했어요.',
      // 이미지만 있는 댓글은 본문이 비므로 카드 본문 자리에 대신 보여준다
      imageOnly: (count: number) => `사진 ${count}장`,
    },
  },
  bookmark: {
    empty: {
      all: '아직 북마크가 없어요.',
      uncategorized: '미분류 북마크가 없어요.',
      folder: '이 폴더는 비어있어요.',
      searchNoResult: '검색 결과가 없어요.',
    },
    folder: {
      all: '전체',
      uncategorized: '미분류',
      fallbackName: '폴더',
      pageTitle: '북마크',
      myFolders: '내 폴더',
      new: '새 폴더',
      create: '새 폴더 만들기',
      createSubmit: '생성',
      rename: '이름 수정',
      renameSubmit: '저장',
      namePlaceholder: '새 폴더 이름',
      sortPlaceholder: '정렬',
      // 폴더 화면 머리의 등록 화면 입구 - 메뉴·피드의 같은 화면 입구(nav.submit, post.list.submit)와 같은 이름. 폰에서는 ＋
      // 아이콘만 보여 이 글자가 버튼 이름(aria-label)이 된다
      submitLink: '링크 공유',
      selectorTitle: '북마크에 저장',
      selectorDescription: '폴더를 탭하면 바로 저장돼요.',
      recentSection: '최근 저장한 폴더',
      // 폴더 이름 검색 결과가 없을 때 - 받침에 따라 바뀌는 조사(와/과)를 피해 "에"를 쓴다
      searchNoMatch: (query: string) => `"${query}"에 맞는 폴더가 없어요.`,
      listLoadFailed: '폴더 목록을 불러오지 못했어요.',
      pin: '고정',
      unpin: '고정 해제',
      removeBookmark: '북마크 제거',
      viewAction: '보기',
      undoAction: '되돌리기',
      // 북마크 저장 한도 안내 토스트의 버튼 - 정리하러 북마크함 전체로 보낸다
      viewBookmarksAction: '북마크 보기',
      deleteConfirmTitle: (name: string) => `"${name}" 폴더 삭제`,
      deleteConfirmMessage:
        '이 폴더를 삭제할까요? 이 폴더에만 있던 북마크는 미분류로 이동해요. (다른 폴더에도 있으면 그대로 유지돼요)',
      sort: {
        latest: '최신 북마크순',
        oldest: '오래된순',
        title: '제목순',
        viewed: '최근 열람순',
      },
    },
  },
  errors: {
    notFound: {
      title: '페이지를 찾을 수 없어요',
      description: '요청하신 페이지가 존재하지 않거나 삭제됐어요.',
    },
    forbidden: {
      title: '접근 권한이 없어요',
      description: '요청하신 페이지에 접근할 수 없어요.',
    },
    serverError: {
      // 화면 제목(h1)은 "500"이라 탭 제목에는 이 이름을 쓴다
      screenName: '서버 오류',
      description: '서버에 문제가 발생했어요. 잠시 후 다시 시도해주세요.',
    },
    unexpected: {
      title: '문제가 발생했어요',
      description: '일시적인 오류로 화면을 표시하지 못했어요. 잠시 후 다시 시도해주세요.',
    },
  },
  notification: {
    defaultTitle: '새로운 알림',
    viewAction: '보러가기',
    pageTitle: '알림',
    commentTitle: (nickname: string) => `${nickname}님이 댓글을 남겼어요`,
    replyTitle: (nickname: string) => `${nickname}님이 답글을 남겼어요`,
    // 점과 굵은 글씨로만 보이는 상태를 화면 낭독기에 알린다
    unread: '읽지 않음',
    viewAll: '전체 보기',
    empty: '아직 알림이 없어요.',
    loadError: '알림을 불러오지 못했어요.',
    pushUnsupported:
      '이 브라우저는 새 댓글을 바로 알려드리지 못해요. 새 소식은 이 화면에서 확인해주세요.',
    // 운영자가 내 글·댓글이나 내가 신고한 것을 처리했을 때의 알림
    contentHidden: (target: ContentTarget) =>
      `운영 원칙에 맞지 않아 ${CONTENT_NAME[target]}을 숨겼어요`,
    contentHiddenForRights: (target: ContentTarget) =>
      `권리를 침해했다는 요청을 받아 ${CONTENT_NAME[target]}을 숨겼어요`,
    contentRestored: (target: ContentTarget) =>
      `숨겼던 ${CONTENT_NAME[target]}을 다시 보이게 했어요`,
    contentDeleted: (target: ContentTarget) =>
      `불법촬영물로 확인돼 ${CONTENT_NAME[target]}을 완전히 지웠어요`,
    contentDeletedNote: '되돌릴 수 없어요.',
    appealRejected: (target: ContentTarget) =>
      `다시 확인했지만 ${CONTENT_NAME[target]}을 그대로 숨겨 두기로 했어요`,
    appealRejectedNote: (target: ContentTarget) =>
      `${CONTENT_NAME[target]} 위에서 운영자의 답을 볼 수 있어요.`,
    reportHidden: (target: ContentTarget) => `신고한 ${CONTENT_NAME[target]}을 확인하고 숨겼어요`,
    reportDeleted: (target: ContentTarget) => `신고한 ${CONTENT_NAME[target]}을 확인하고 지웠어요`,
    reportThanks: '알려 줘서 고마워요.',
    reportNoViolation: (target: ContentTarget) => `신고한 ${CONTENT_NAME[target]}을 확인했어요`,
    reportNoViolationNote: '살펴보고 그대로 두기로 했어요.',
    reportAlreadyGone: (target: ContentTarget) =>
      `신고한 ${CONTENT_NAME[target]}은 이미 지워졌어요`,
    reportRestored: (target: ContentTarget) =>
      `신고한 ${CONTENT_NAME[target]}을 다시 확인하고 보이게 했어요`,
  },
  // 운영자가 숨긴 내 글·댓글 위의 안내. 쓴 사람에게만 보인다
  hiddenContent: {
    label: (target: ContentTarget) => `숨긴 ${CONTENT_NAME[target]}`,
    title: '운영 원칙에 맞지 않아 숨긴 글이에요',
    titleForRights: '권리를 침해했다는 요청을 받아 숨긴 글이에요',
    reasonLabel: {
      SPAM: '광고·도배',
      ABUSE: '욕설·괴롭힘·혐오',
      SEXUAL: '음란물',
      PRIVACY: '개인정보 노출',
      FRAUD: '사기·불법 정보',
      SELF_HARM: '자살·자해',
      RIGHTS: '권리 침해 요청',
    },
    reason: (label: string) => `이유: ${label}`,
    onlyMe: '나에게만 보여요.',
    onlyMeNow: '지금은 나에게만 보여요.',
    viewGuidelines: '운영 원칙 보기',
  },
  // 숨긴 글·댓글을 다시 봐 달라고 하기
  appeal: {
    available: '잘못됐다고 생각하면 다시 봐 달라고 할 수 있어요.',
    open: '다시 봐 달라고 하기',
    sent: '다시 봐 달라고 했어요. 확인하는 대로 알려 드려요.',
    rejected: '다시 확인했지만 그대로 두기로 했어요.',
    answer: (answer: string) => `운영자 답: ${answer}`,
    title: '다시 봐 달라고 할까요?',
    description: (target: ContentTarget) =>
      `잘못 숨겼다고 생각하는 이유를 적어 주세요. ${CONTENT_NAME[target]}이 숨겨져 있는 동안 한 번만 보낼 수 있어요. 운영자가 한 명이라 같은 사람이 다시 봐요.`,
    message: '이유',
    placeholder: '예: 파는 물건이 아니라 써 보고 좋아서 올렸어요.',
    submit: '보내기',
    submitting: '보내는 중...',
  },
  // 남의 글·댓글 신고하기
  report: {
    open: '신고하기',
    // 처리 전인 내 신고가 있을 때. 누를 수 없다
    pending: '신고함',
    title: (target: ContentTarget) => `이 ${CONTENT_NAME[target]}을 신고할까요?`,
    description: (target: ContentTarget) =>
      `누가 신고했는지는 ${target === 'POST' ? '글쓴이' : '댓글 쓴 사람'}에게 알리지 않아요.`,
    reason: '신고 이유',
    reasons: {
      SPAM: {
        label: '광고·도배',
        description: (target: ContentTarget) =>
          `홍보만 하거나 같은 내용을 되풀이한 ${CONTENT_NAME[target]}이에요.`,
      },
      ABUSE: {
        label: '욕설·괴롭힘·혐오',
        description: () => '사람이나 집단을 모욕하거나 깎아내리거나 괴롭혀요.',
      },
      SEXUAL: {
        label: '음란물',
        description: () => '성적인 내용이나 청소년에게 해로운 내용이에요.',
      },
      NONCONSENSUAL_IMAGE: {
        label: '불법촬영물',
        description: () => '동의 없이 찍었거나 퍼뜨린 성적인 사진, 영상이에요.',
      },
      PRIVACY: {
        label: '개인정보 노출',
        description: () => '전화번호, 주소, 얼굴 사진을 허락 없이 올렸어요.',
      },
      FRAUD: {
        label: '사기·불법 정보',
        description: () => '가짜 로그인 화면, 악성 파일, 도박, 불법 복제물이에요.',
      },
      SELF_HARM: {
        label: '자살·자해',
        description: () => '스스로를 해치겠다는 말이거나 그런 행동을 부추겨요.',
      },
      RIGHTS: {
        label: '내 권리 침해',
        description: () => '내 저작물, 명예, 사생활을 침해했어요.',
      },
      OTHER: {
        label: '기타',
        description: () => '어떤 점이 문제인지 적어 주세요.',
      },
    },
    selfHarmNotice: '지금 위험해 보이면 112나 119에 먼저 알려 주세요. 자살예방 상담전화는 109예요.',
    detail: '설명',
    detailPlaceholder: {
      RIGHTS: '예: 내 블로그 글을 허락 없이 그대로 옮겨 왔어요.',
      OTHER: '예: 다른 사람의 글을 그대로 옮겨 왔어요.',
    },
    submit: '신고하기',
    submitting: '신고하는 중...',
  },
  // 화면의 글은 첫 로딩에 싣지 않으려고 whats-new-entries.ts에 따로 둔다
  whatsNew: {
    pageTitle: '새로운 기능',
    fixesTitle: '고친 문제',
    // 점으로만 보이는 상태를 화면 낭독기에 알린다
    unseen: '새로 올라옴',
  },
  // 화면의 글은 whatsNew와 같은 이유로 guidelines.ts에 따로 둔다
  guidelines: {
    pageTitle: '운영 원칙',
    effectiveDate: (date: string) => `시행일: ${date}`,
  },
  validation: {
    urlFormat: 'http:// 또는 https://로 시작하는 웹 주소만 등록할 수 있어요.',
    urlRequired: 'URL을 입력해주세요.',
    contentRequired: '내용을 입력해주세요.',
    titleRequired: '제목을 입력해주세요.',
    idRequired: '아이디를 입력해주세요.',
    passwordRequired: '비밀번호를 입력해주세요.',
    passwordRegex: '비밀번호는 8자 이상, 영문, 숫자, 특수문자 조합으로 입력해주세요.',
    passwordMaxLength: '비밀번호는 64자 이하로 입력해주세요.',
    passwordAsciiOnly:
      '비밀번호에는 한글이나 이모지를 사용할 수 없어요. 영문 자판인지 확인해주세요.',
    passwordWeak: '추측하기 쉬운 비밀번호예요. 연속된 글자, 이메일, 흔한 단어는 피해주세요.',
    passwordMismatch: '비밀번호가 일치하지 않아요.',
    tokenRequired: '유효하지 않은 링크예요. 다시 요청해주세요.',
    emailRegex: '올바른 이메일 형식(예: user@mail.com)인지 확인해주세요.',
    // "닉네임" 레이블 바로 옆(같은 줄, 오른쪽 정렬)에 뜨는 메시지라 "닉네임은" 주어를 반복하지
    // 않고 짧게 쓴다 - 길면 라벨과 한 줄에 안 들어가 줄바꿈되면서 레이아웃이 밀린다.
    nicknameLength: '2자 이상 20자 이하로 입력해주세요.',
    nicknameCharset: '한글·영문·숫자·_ . -만 사용해주세요.',
    appealMessageRequired: '이유를 적어 주세요.',
    appealMessageTooLong: (max: number) => `이유는 ${max}자까지 쓸 수 있어요.`,
    reportReasonRequired: '신고하는 이유를 골라 주세요.',
    reportDetailRequired: '설명을 적어 주세요.',
    reportDetailTooLong: (max: number) => `설명은 ${max}자까지 쓸 수 있어요.`,
    guidelinesAgreementRequired: '운영 원칙에 동의해야 가입할 수 있어요.',
    memoTooLong: (max: number) => `메모는 ${max}자까지 쓸 수 있어요.`,
    folderNameRequired: '폴더 이름을 입력해주세요.',
    folderNameTooLong: (max: number) => `폴더 이름은 ${max}자까지 쓸 수 있어요.`,
    categoryNameRequired: '카테고리 이름을 입력해주세요.',
    invalidIdFormat: '유효하지 않은 ID 형식이에요.',
    commentOrImageRequired: '내용 또는 이미지를 추가해주세요.',
    commentRequired: '댓글에 내용 또는 이미지를 추가해주세요.',
    replyRequired: '답글에 내용 또는 이미지를 추가해주세요.',
    commentContentTooLong: '댓글은 한글 2,000자까지 작성할 수 있어요.',
    commentPayloadTooLarge:
      '댓글 용량이 너무 커요. 줄바꿈을 줄이거나 이미지를 줄여서 다시 시도해주세요.',
    noChanges: '변경한 내용이 없어요.',
    imageTooLarge: (maxSizeMB: number) => `이미지 용량은 ${maxSizeMB}MB를 초과할 수 없어요.`,
    imageCountExceeded: (max: number) => `이미지는 최대 ${max}장까지 첨부할 수 있어요.`,
    // 나열한 형식은 config/image-format.ts의 허용 목록과 같아야 한다
    imageFileOnly: 'JPG·PNG·GIF·WEBP·AVIF 이미지만 올릴 수 있어요.',
  },
  messages: {
    info: {
      noData: '조회할 데이터가 없어요.',
      noPosts: '등록된 링크가 없거나 검색 결과가 없어요.',
      // 첫 조회에 실패한 화면이 스스로 다시 시도하는 동안(QueryErrorFallback)
      reconnecting: '다시 연결하고 있어요.',
      // 다른 탭에서 다른 계정으로 로그인해 refresh가 거절됨(SESSION_MISMATCH) - 이 탭만 로그아웃했을 때
      signedOutForOtherAccount:
        '다른 탭에서 다른 계정으로 로그인해서 이 탭은 로그아웃했어요. 새로고침하면 그 계정으로 이어서 쓸 수 있어요.',
      // 같은 경우, 다른 탭의 로그인 이벤트를 받아 이 탭도 그 계정으로 바꿨을 때(useAuthEpochSync)
      switchedToOtherAccount: '다른 탭에서 로그인한 계정으로 바뀌었어요.',
      // 보기만 하던 공개 화면에서 로그인이 만료됐을 때 - 닫을 때까지 남는 토스트(AuthUtil.applySessionExpired)
      sessionExpired: '로그인이 만료됐어요. 다시 로그인하면 이어서 이용할 수 있어요.',
      // 삭제 요청이 404로 끝났을 때 - 응답이 끊겨 다시 보내 보니 첫 요청이 지웠거나, 다른 탭에서 지웠거나, 글 작성자가
      // 글을 지워 댓글이 함께 사라진 경우다. 마지막 경우엔 "삭제했어요"가 사실이 아니라 이 문구를 쓴다. 항목이 사라지는 화면은
      // 삭제 성공 때와 같아 내 요청이 지운 것처럼 보이므로 화면을 갱신했다고 함께 알린다(docs/POST.md "삭제")
      postAlreadyDeleted: '이미 삭제된 포스트라 화면을 갱신했어요.',
      commentAlreadyDeleted: '이미 삭제된 댓글이라 화면을 갱신했어요.',
      // 폴더 삭제가 404로 끝났을 때 - 다른 탭·기기에서 이미 지운 경우다(docs/BOOKMARK.md §5)
      folderAlreadyDeleted: '이미 삭제된 폴더라 화면을 갱신했어요.',
      // 숨긴 글·댓글을 다시 봐 달라고 보냈는데 그 사이 운영자가 되돌렸거나 지워졌을 때
      contentAlreadyRestored: '이미 다시 보이게 됐어요.',
      hiddenContentAlreadyDeleted: (target: ContentTarget) =>
        `이미 지워진 ${CONTENT_NAME[target]}이에요.`,
      // 신고했는데 그 사이 지워지거나 숨겨지거나 비공개가 됐을 때
      reportTargetGone: (target: ContentTarget) =>
        `이미 지워졌거나 볼 수 없는 ${CONTENT_NAME[target]}이에요.`,
    },
    warning: {
      memberDeleteConfirm: '정말 이 회원을 삭제할까요? 삭제된 데이터는 복구할 수 없어요.',
      postDeleteConfirm: '정말 이 포스트를 삭제할까요? 삭제된 데이터는 복구할 수 없어요.',
      commentDeleteConfirm: '정말 이 댓글을 삭제할까요? 삭제된 데이터는 복구할 수 없어요.',
    },
    success: {
      postCreated: '포스트를 생성했어요.',
      postUpdated: '포스트를 수정했어요.',
      postDeleted: '포스트를 삭제했어요.',
      postSetToPrivate: '이 게시물을 나만 보기로 전환했어요.',
      postSetToPublic: '이 게시물을 전체 공개로 전환했어요.',
      commentDeleted: '댓글을 삭제했어요.',
      folderDeleted: '폴더를 삭제했어요.',
      // 새 폴더는 목록 맨 끝에 생겨 화면 밖일 수 있다 - 사이드바와 등록 화면 폴더 창에서만 띄운다(docs/BOOKMARK.md §5)
      folderCreated: (folderName: string) => `${folderName} 폴더를 만들었어요.`,
      // 가입 응답 전에 회원가입 화면을 떠났을 때만 띄운다 - 머물렀으면 완료 화면이 보여준다(useSignUp.ts)
      signUpCompleted: '가입을 완료했어요. 메일함에서 인증 링크를 확인해주세요.',
      // 고정·해제하면 행이 내 폴더 맨 위로(또는 원래 자리로) 옮겨 가 화면 밖으로 사라질 수 있다(docs/BOOKMARK.md §5)
      folderPinned: (folderName: string) => `${folderName} 폴더를 고정했어요.`,
      folderUnpinned: (folderName: string) => `${folderName} 폴더 고정을 해제했어요.`,
      accountUpdated: '프로필을 수정했어요.',
      linkCopied: '링크를 복사했어요.',
      originalLinkCopied: '원본 링크를 복사했어요.',
      bookmarkSavedTo: (folderName: string) => `${folderName}에 저장했어요.`,
      // 낡은 화면에서 미분류로 저장했는데 서버엔 이미 폴더 소속이 있던 경우(저장은 기존 소속을 유지한다)
      bookmarkAlreadyInOtherFolders: '이미 다른 폴더에 저장돼 있어요.',
      bookmarkRemovedFromFolder: (folderName: string) => `${folderName} 폴더에서 제거했어요.`,
      bookmarkClearedAllFolders: '모든 폴더에서 제거했어요.',
      bookmarkRemovedWithLastFolderDescription: '마지막 폴더라서 북마크도 함께 제거했어요.',
      bookmarkRemoved: '북마크를 제거했어요.',
      passwordResetConfirmed: '비밀번호를 재설정했어요.',
      passwordChanged: '비밀번호를 변경했어요. 다른 기기에서는 다시 로그인해야 해요.',
      accountDeleted: '탈퇴를 신청했어요. 14일 안에 다시 로그인하면 취소돼요.',
      // 유예 중(탈퇴 신청 후 14일 이내) 로그인 성공 시 표시 - useLoginMutation의
      // onSuccess에서 로그인 응답의 deletionCancelled로 판단한다.
      accountDeletionCancelled: '탈퇴 신청이 취소됐어요. 다시 오신 걸 환영해요.',
      emailVerificationResent: '인증 메일을 다시 보냈어요.',
      reportReceived: '신고를 접수했어요. 운영자가 확인하고 결과를 알림함으로 알려 드릴게요.',
    },
    error: {
      // 공통
      defaultError: '오류가 발생했어요.',
      serverError: '서버 오류가 발생했어요.',
      // 서버 오류 안내 뒤에 붙는 번호 - 운영 로그에서 그 요청을 찾는 데 쓴다(ErrorUtil.withErrorReference)
      reference: (id: string) => `오류 번호: ${id}`,
      unknownError: '알 수 없는 오류가 발생했어요.',
      apiRequestFailed: 'API 요청 실패', // 콘솔 로그 전용 - 톤 규칙 대상 아님
      loginRequired: '로그인이 필요해요.',
      // 요청 한도가 밤 12시에 풀릴 때의 시각(ErrorUtil.formatRetryTime) - 아래 rateLimitedUntil 등이 받는다
      midnight: '자정',
      // 회원당 북마크 저장 한도에 닿아 새 북마크를 만들지 못한 경우(409 BOOKMARK_LIMIT_EXCEEDED). 숫자는 BE
      // BookmarkLimits.MAX_BOOKMARKS_PER_MEMBER와 같아야 한다 - 스펙에 실을 자리가 없어 손으로 맞춘다
      bookmarkLimitExceeded:
        '북마크는 10,000개까지 저장할 수 있어요. 기존 북마크를 정리한 뒤 다시 시도해 주세요.',
      // 요청을 보낸 뒤 다른 탭에서 로그인 상태가 바뀌어 처리하지 않고 끝낸 경우(SessionChangedError)
      sessionChanged: '로그인 상태가 바뀌어서 처리되지 않았어요. 다시 시도해 주세요.',
      // 로그인이 만료됐거나 풀린 채 제출해 저장하지 못한 경우(SessionExpiredError) - 글·댓글 폼의 버튼 위 FormAlert
      signedOutBeforeSave: '로그인이 풀렸어요. 로그인한 뒤 저장해 주세요.',
      // 쓰기 요청의 응답을 못 받은 경우(ErrorUtil.isOutcomeUnknown) - 서버가 처리했을 수 있어 "실패"라고 하지 않는다.
      // 기본은 공용 문구이고, 다음 행동이 다른 요청(메일함 확인, 새 비밀번호로 로그인 등)은 요청별 문구를 쓴다
      // (docs/FE-ARCHITECTURE.md §28)
      outcomeUnknown: '처리됐는지 확인하지 못했어요. 연결을 확인하고 다시 시도해주세요.',
      accountCreateOutcomeUnknown:
        '가입됐는지 확인하지 못했어요. 메일함을 확인한 뒤 다시 시도해주세요.',
      passwordChangeOutcomeUnknown:
        '비밀번호가 바뀌었는지 확인하지 못했어요. 로그인이 풀리면 새 비밀번호로 로그인해주세요.',
      passwordResetConfirmOutcomeUnknown:
        '비밀번호가 바뀌었는지 확인하지 못했어요. 새 비밀번호로 로그인해 보세요.',
      accountDeleteOutcomeUnknown:
        '탈퇴 신청이 처리됐는지 확인하지 못했어요. 로그인이 풀리면 신청된 거예요.',
      logoutAllOutcomeUnknown: '로그아웃됐는지 확인하지 못했어요. 로그인이 풀리면 처리된 거예요.',
      mailRequestOutcomeUnknown: '메일을 보냈는지 확인하지 못했어요. 메일함을 먼저 확인해주세요.',

      // 인증 관련
      unauthorizedAccessToken: '액세스 토큰이 유효하지 않아요.',
      unauthorizedRefreshToken: '리프레시 토큰이 유효하지 않아요.',
      loginFailed: '로그인에 실패했어요.',
      loginFailedPasswordMismatch: '아이디 또는 비밀번호가 일치하지 않아요.',
      // 틀린 횟수를 첫 번째부터 알린다(사용자 결정 2026-12-17, ErrorUtil.resolvePasswordMismatchMessage)
      loginFailedWithAttempts: (failed: number, max: number) =>
        `아이디 또는 비밀번호가 일치하지 않아요. ${max}회 실패 시 로그인이 잠겨요. (${failed}/${max})`,
      currentPasswordMismatchWithAttempts: (failed: number, max: number) =>
        `현재 비밀번호가 일치하지 않아요. ${max}회 실패 시 비밀번호 변경과 탈퇴가 잠겨요. (${failed}/${max})`,
      // 연속으로 틀려 잠긴 경우와, 같은 네트워크에서 로그인 시도가 많아 막힌 경우(ErrorUtil.resolvePasswordLimitMessage)
      loginLocked: (max: number) =>
        `비밀번호를 ${max}회 틀려 로그인이 잠겼어요. 비밀번호 찾기로 새로 정하면 바로 풀려요.`,
      // 로그인한 채 쓰는 화면용 - 비밀번호 찾기로 가는 링크가 로그인 화면에만 있다
      currentPasswordLocked: (max: number) =>
        `비밀번호를 ${max}회 틀려 잠겼어요. 로그아웃한 뒤 비밀번호 찾기로 새로 정하면 바로 풀려요.`,
      passwordLimitedUntil: (time: string) =>
        `비밀번호 시도가 많아 잠시 막혔어요. ${time} 이후에 다시 시도해주세요.`,
      logoutError: '로그아웃 처리 중 오류가 발생했어요.',
      tokenRefreshFailed: '토큰 갱신 실패', // 콘솔 로그 전용 - 톤 규칙 대상 아님
      authRestoreFailed: '인증 복원에 실패했어요.',
      loginError: '로그인에 실패했어요.',
      userInfoNotFound: '사용자 정보를 찾을 수 없어요.',
      fetchAccount: '계정 정보 조회에 실패했어요.',
      accountCreateFailed: '계정 생성에 실패했어요.',
      accountCreateFailedDuplicateAccount: '해당 이메일로 가입된 계정이 존재해요.',
      accountUpdateFailed: '프로필 업데이트에 실패했어요.',
      nicknameDuplicate: '이미 사용 중인 닉네임이에요.',
      passwordResetRequestFailed: '요청 처리에 실패했어요. 잠시 후 다시 시도해주세요.',
      passwordResetConfirmFailed: '비밀번호 재설정에 실패했어요.',
      passwordResetTokenInvalid: '유효하지 않거나 만료된 링크예요. 다시 요청해주세요.',
      passwordChangeFailed: '비밀번호 변경에 실패했어요.',
      currentPasswordMismatch: '현재 비밀번호가 일치하지 않아요.',
      accountDeleteFailed: '계정 삭제에 실패했어요.',
      logoutAllFailed: '모든 기기에서 로그아웃하지 못했어요. 다시 시도해주세요.',
      emailVerificationRequestFailed: '요청 처리에 실패했어요. 잠시 후 다시 시도해주세요.',
      emailVerificationRequired:
        '이메일 인증이 필요해요. 계정 설정에서 인증 메일을 다시 보낼 수 있어요.',

      // 신고 관련 - 앞의 두 개는 창을 열기 전에도, 서버가 거절했을 때도 쓴다
      reportDemoAccount: '데모 계정으로는 신고할 수 없어요.',
      reportEmailVerificationRequired:
        '이메일을 인증하면 신고할 수 있어요. 계정 설정에서 인증 메일을 다시 보낼 수 있어요.',
      // 하루 20건 한도에 닿음. 한국 시각 자정에 풀린다
      reportDailyLimit: '오늘은 더 신고할 수 없어요. 자정부터 다시 할 수 있어요.',

      // 포스트 관련
      // 등록·수정 실패 원인 안내(PostUtil.resolveSubmitError) - 고칠 수 있는 건 입력칸 아래,
      // 그 외는 버튼 위 FormAlert에 남는다(docs/DECISIONS.md 2026-10-03 실패 원인 노출 항목)
      postSubmit: {
        urlUnresolvable: '이 주소를 찾을 수 없어요. 도메인에 오타가 없는지 확인해주세요.',
        urlNotAllowed: '내부망 주소는 등록할 수 없어요.',
        urlInvalid: '올바른 URL이 아니에요. http:// 또는 https://로 시작하는지 확인해주세요.',
        urlDuplicate: '최근 1시간 안에 같은 링크를 등록했어요. 홈에서 확인해주세요.',
        folderNotFound: '선택한 폴더를 찾을 수 없어요. 폴더를 다시 골라주세요.',
        rateLimitedUntil: (time: string) =>
          `요청이 많아 잠시 막혔어요. ${time} 이후에 다시 시도해주세요.`,
        rateLimited: '요청이 많아 잠시 막혔어요. 잠시 후 다시 시도해주세요.',
        network: '인터넷 연결을 확인하고 다시 시도해주세요.',
        timeout:
          '응답이 늦어 처리됐는지 확인하지 못했어요. 홈에서 먼저 확인한 뒤 다시 시도해주세요.',
        checkFeed: '홈에서 확인하기',
        postDeleted: '이 포스트는 삭제돼서 수정할 수 없어요.',
        notOwner: '내가 쓴 포스트만 수정할 수 있어요.',
        createFailed: '일시적인 문제로 등록하지 못했어요. 잠시 후 다시 시도해주세요.',
        updateFailed: '일시적인 문제로 수정하지 못했어요. 잠시 후 다시 시도해주세요.',
      },
      // 저장 요청 중 "나가기"로 떠난 뒤(댓글은 폼을 닫은 뒤도) 실패했을 때 옮겨 간 화면에 남기는 토스트의
      // 제목·설명 - 닫을 때까지 남는다(docs/UNSAVED-CHANGES-GUARD.md §5). 게시글·댓글의 설명은 위
      // postSubmit.*·commentSubmit.*을, 가입 이메일 중복은 가입 화면 칸 아래 문구(auth.signup.emailDuplicate)를
      // 그대로 쓴다
      leftPageFailure: {
        signUpTitle: '가입하지 못했어요',
        signUpDuplicateNickname: '닉네임이 이미 쓰이고 있어요. 다른 닉네임으로 다시 가입해주세요.',
        retryLater: '잠시 후 다시 시도해주세요.',
        postCreateTitle: '포스트를 등록하지 못했어요',
        postUpdateTitle: '포스트를 수정하지 못했어요',
        commentCreateTitle: '댓글을 등록하지 못했어요',
        replyCreateTitle: '답글을 등록하지 못했어요',
        commentUpdateTitle: '댓글을 수정하지 못했어요',
        // 응답을 못 받아 처리됐는지 모를 때의 제목 - 위 제목들은 실패로 단정한다
        outcomeUnknownTitle: '처리됐는지 확인하지 못했어요',
      },
      fetchPosts: '글을 불러오지 못했어요.',
      // 첫 조회 실패 안내의 둘째 줄 - 스스로 다시 시도하지 않을 때(QueryErrorFallback)
      retryLater: '잠시 후 다시 시도해주세요.',
      // 무한 스크롤 목록(피드·북마크·내 댓글) 끝에서 다음 페이지를 받지 못했을 때 - 위에 받은 카드가 그대로 있어
      // 무엇을 못 받았는지는 화면이 알려준다(LoadMoreError)
      loadMoreFailed: '더 불러오지 못했어요.',
      postDeleteFailed: '포스트 삭제에 실패했어요.',
      postMemoSaveFailed: '메모를 저장하지 못했어요. 다시 시도해주세요.',
      // 글·댓글 삭제를 두 번 보내도 응답을 못 받았을 때 - 첫 요청이 지웠을 수 있어 "실패"라고 하지 않는다
      deleteOutcomeUnknown: '삭제됐는지 확인하지 못했어요. 연결을 확인하고 다시 시도해주세요.',
      postVisibilityUpdateFailed: '게시물 공개 설정 변경에 실패했어요.',

      // 이미지 업로드 관련
      // 이미지를 올린 뒤 제출하는 폼(댓글 등록·수정, 프로필 사진)의 업로드 단계 실패 안내
      // (ErrorUtil.resolveImageUploadMessage). 끝의 동작을 그 폼의 버튼 이름에 맞춰 register(댓글
      // 등록)·save(댓글 수정·프로필 사진)로 나눈다.
      uploadSubmit: {
        // 아래 문구의 첫 낱말. 첨부가 한 장이면 순번을 붙이지 않는다
        image: '이 이미지는',
        imageAt: (position: number) => `${position}번째 이미지는`,
        imageUnsupportedType: (image: string) =>
          `${image} 올릴 수 없는 파일이에요. JPG·PNG·GIF·WEBP·AVIF만 올릴 수 있어요.`,
        imageTooManyFrames: (image: string) =>
          `${image} 장면이 너무 많아요. 1,000장면까지 올릴 수 있어요.`,
        // 다시 할 수 있는 때. 아래 한도 문구가 받는다
        retryAfterTime: (time: string) => `${time} 이후에`,
        retrySoon: '잠시 후',
        // 10장·30장은 BE ImageUploadController의 BURST_LIMIT·HOURLY_LIMIT과 같은 값이다. 한쪽을 바꾸면 함께 고친다
        register: {
          imageTooLarge: (image: string) =>
            `${image} 크기가 너무 커요. 크기를 줄이거나 빼고 다시 등록해주세요.`,
          imageLimitPerMinute: (when: string) =>
            `이미지를 한꺼번에 많이 올려 잠시 멈췄어요. 1분에 10장까지 올릴 수 있어요. ${when} 다시 등록해주세요.`,
          imageLimitPerHour: (when: string) =>
            `이미지는 한 시간에 30장까지 올릴 수 있어요. ${when} 다시 등록해주세요.`,
          imageServerBusy: '지금 요청이 많아 이미지를 올리지 못했어요. 잠시 후 다시 등록해주세요.',
          imageCheckDelayed: '이미지 확인이 늦어지고 있어요. 잠시 후 다시 등록해주세요.',
          storageUnavailable: '이미지 저장소가 잠시 불안정해요. 잠시 후 다시 등록해주세요.',
          network: '인터넷 연결을 확인하고 다시 등록해주세요.',
        },
        save: {
          imageTooLarge: (image: string) =>
            `${image} 크기가 너무 커요. 크기를 줄이거나 빼고 다시 저장해주세요.`,
          imageLimitPerMinute: (when: string) =>
            `이미지를 한꺼번에 많이 올려 잠시 멈췄어요. 1분에 10장까지 올릴 수 있어요. ${when} 다시 저장해주세요.`,
          imageLimitPerHour: (when: string) =>
            `이미지는 한 시간에 30장까지 올릴 수 있어요. ${when} 다시 저장해주세요.`,
          imageServerBusy: '지금 요청이 많아 이미지를 올리지 못했어요. 잠시 후 다시 저장해주세요.',
          imageCheckDelayed: '이미지 확인이 늦어지고 있어요. 잠시 후 다시 저장해주세요.',
          storageUnavailable: '이미지 저장소가 잠시 불안정해요. 잠시 후 다시 저장해주세요.',
          network: '인터넷 연결을 확인하고 다시 저장해주세요.',
        },
      },

      // 댓글 관련
      // 댓글·답글 등록과 댓글 수정 실패 원인 안내(CommentUtil.resolveSubmitError) - 폼의 버튼 위
      // FormAlert에 남는다(docs/COMMENT.md "실패 안내 — 원인과 할 일을 버튼 위에")
      commentSubmit: {
        outcomeUnknown:
          '응답이 늦어 등록됐는지 확인하지 못했어요. 목록을 새로 불러왔으니 먼저 확인해주세요.',
        rateLimitedUntil: (time: string) =>
          `요청이 많아 잠시 막혔어요. ${time} 이후에 다시 시도해주세요.`,
        duplicate: '같은 내용을 방금 등록했어요. 목록을 새로 불러왔으니 확인해주세요.',
        // 글 하나의 댓글 한도에 닿은 경우(409 COMMENT_LIMIT_EXCEEDED). 수정은 더 길게 고칠 때만 걸린다
        postFull: '이 글에는 댓글을 더 달 수 없어요.',
        postFullOnUpdate: '이 글의 댓글이 가득 차서 더 길게 고칠 수 없어요.',
        postDeleted: '이 글이 삭제돼 댓글을 달 수 없어요.',
        postHidden: '이 글이 숨겨져 댓글을 달 수 없어요.',
        parentDeleted: '답글을 달 댓글이 지워졌거나 숨겨졌어요.',
        commentDeleted: '이 댓글은 삭제돼 수정할 수 없어요.',
        createFailed: '일시적인 문제로 등록하지 못했어요. 잠시 후 다시 시도해주세요.',
        updateFailed: '일시적인 문제로 수정하지 못했어요. 잠시 후 다시 시도해주세요.',
      },

      // 북마크 폴더 관련
      folderRenameFailed: '이름 변경에 실패했어요.',
      folderDeleteFailed: '폴더 삭제에 실패했어요.',
      folderPinFailed: '폴더를 고정하지 못했어요.',
      folderUnpinFailed: '폴더 고정을 해제하지 못했어요.',
      folderCreateFailed: '폴더 생성에 실패했어요.',
      folderCreateFailedFull: '폴더 생성에 실패했어요.',
      folderNameDuplicate: '이미 같은 이름의 폴더가 있어요.',
      // 회원당 폴더 한도에 닿은 경우(409 BOOKMARK_FOLDER_LIMIT_EXCEEDED). 숫자는 BE
      // BookmarkFolderLimits.MAX_FOLDERS_PER_MEMBER와 같아야 한다 - 스펙에 실을 자리가 없어 손으로 맞춘다
      folderLimitExceeded:
        '폴더는 200개까지 만들 수 있어요. 안 쓰는 폴더를 지운 뒤 다시 시도해 주세요.',
      bookmarkSaveFailed: '저장에 실패했어요.',
      bookmarkRemoveFailed: '북마크 제거에 실패했어요.',
      bookmarkRemoveFromFolderFailed: '폴더에서 제거하지 못했어요.',
      bookmarkRestoreFailed: '되돌리지 못했어요.',

      // 권한 관련
      accessDenied: '접근 권한이 없어요.',

      // 보안 정책(CloudFront/WAF)에 앱 도달 전 차단된 경우 - 내용 검사 룰과 IP당 요청 수 제한
      // (RateLimit-PerIP)이 같은 403으로 와 구분할 수 없어 두 원인을 함께 안내한다
      edgeBlocked:
        '요청이 보안 정책에 막혔어요. 내용이 너무 길거나 허용되지 않는 문자가 포함됐을 수 있어요. 짧은 시간에 요청이 많았다면 잠시 후 다시 시도해주세요.',

      // 요청 한도 초과(429, ErrorUtil.resolveRateLimitMessage) - 앱 레이트리밋(RATE_LIMIT_EXCEEDED)은 풀리는 시각을
      // 알리고, 남은 시간을 모르는 Lambda 동시 실행 포화는 "잠시 후"로 안내한다
      rateLimitedUntil: (time: string) =>
        `요청이 많아 잠시 막혔어요. ${time} 이후에 다시 시도해주세요.`,
      rateLimited: '요청이 많아요. 잠시 후 다시 시도해주세요.',

      // 앱 초기화
      appInitFailed: '앱 초기화 실패:', // 콘솔 로그 전용 - 톤 규칙 대상 아님

      // 유틸
      linkCopyFailed: '링크 복사에 실패했어요.',
    },
  },
  unsavedChanges: {
    title: '작성 중인 내용이 있어요',
    message: '이 페이지를 벗어나면 입력한 내용이 사라져요. 그래도 나갈까요?',
    confirm: '나가기',
    // 머무는 버튼의 이름은 확인창의 종류로 정한다 - 쓰던 글을 두고 떠날 때는 "계속 …", 요청 중에는 "결과 기다리기"
    // (docs/FE-ARCHITECTURE.md §10)
    cancel: COMMON_TEXT.keepWriting,
    signup: {
      title: '회원가입을 그만둘까요?',
      message: '지금 나가면 입력한 가입 정보가 사라져요.',
      confirm: '나가기',
      cancel: '계속 가입하기',
    },
    // 화면은 그대로 두고 쓰던 창만 닫을 때(메모, 신고, "다시 봐 달라고 하기")
    closeOverlay: {
      title: '작성 중인 내용이 있어요',
      message: '창을 닫으면 입력한 내용이 사라져요. 그래도 닫을까요?',
      confirm: '닫기',
      cancel: COMMON_TEXT.keepWriting,
    },
    // 요청을 보내고 응답을 기다리는 동안 떠나려 할 때(usePendingSubmit) - 나가도 요청은 취소되지 않는다
    pending: {
      signup: {
        title: '이미 가입을 요청했어요',
        message: '지금 나가도 가입은 취소되지 않아요. 결과는 이동한 화면에서 알려드려요.',
        confirm: '나가기',
        cancel: '결과 기다리기',
      },
      postCreate: {
        title: '이미 등록을 요청했어요',
        message: '지금 나가도 등록은 취소되지 않아요. 결과는 이동한 화면에서 알려드려요.',
        confirm: '나가기',
        cancel: '결과 기다리기',
      },
      postUpdate: {
        title: '이미 수정을 요청했어요',
        message: '지금 나가도 수정은 취소되지 않아요. 결과는 이동한 화면에서 알려드려요.',
        confirm: '나가기',
        cancel: '결과 기다리기',
      },
    },
    // 쓰는 중에 이 탭에서 직접 로그아웃할 때(useDelayedLogout)
    logout: {
      title: '작성 중인 내용이 있어요',
      message: '로그아웃하면 작성 중인 내용이 사라져요. 그래도 로그아웃할까요?',
      confirm: '로그아웃',
      cancel: COMMON_TEXT.keepWriting,
    },
  },
  shortcuts: {
    sidebarToggle: 'Ctrl + B',
    sidebarToggleMac: '⌘ + B',
    commentSubmit: 'Ctrl + Enter',
    commentSubmitMac: '⌘ + Enter',
    searchFocus: 'Ctrl + K',
    searchFocusMac: '⌘ + K',
    // 왼쪽 메뉴의 배지. ⌘(Mac 밖은 Ctrl)를 누르고 있을 때만 보여 더 누를 키만 적는다
    sidebarToggleHint: 'B',
    navItemHint: (order: number) => `Shift+${order}`,
    navItemHintMac: (order: number) => `⌥${order}`,
    // 헤더 검색 최근 검색어 드롭다운의 안내 줄
    arrowUpDown: '↑↓',
    arrowLeftRight: '←→',
    enter: 'Enter',
    escape: 'Esc',
  },
  ariaLabels: {
    // 레이아웃
    bodyContainer: '본문 컨테이너',
    sidebarWrapper: '사이드바 래퍼',
    contentArea: '컨텐츠 영역',
    mainContent: '메인 컨텐츠',
    pageContainer: '페이지 컨테이너',
    // 페이지 레이아웃
    errorActions: '에러 액션 버튼',
    // 헤더/푸터/사이드바
    appHeader: '앱 헤더',
    headerContainer: '헤더 컨테이너',
    headerLeftSection: '헤더 왼쪽 영역',
    headerUserSection: '헤더 사용자 영역',
    userInfo: '사용자 정보',
    appFooter: '앱 푸터',
    footerContainer: '푸터 컨테이너',
    footerContent: '푸터 컨텐츠',
    sidebarNavigation: '사이드바 네비게이션',
    sidebarNavigationList: '사이드바 네비게이션 메뉴 목록',
    // 화면에 함께 보이는 메뉴들 - 화면 낭독기의 영역 목록에서 구분되게 이름을 다르게 둔다. 낭독기가 역할(탐색)을 덧붙여
    // 읽으므로 "내비게이션"은 넣지 않는다
    topMenu: '상단 메뉴',
    sideMenu: '왼쪽 메뉴',
    bottomMenu: '하단 메뉴',
    sidebar: '사이드바',
    bookmarkFolders: '북마크 폴더',
    // 페이지 헤더
    pageHeader: '페이지 헤더',
    pageHeaderTop: '페이지 헤더 상단',
    pageHeaderActions: '페이지 헤더 액션',
    // 기타
    toastRegion: '알림',
    menuToggle: '메뉴 토글',
    homeLink: '홈으로 이동',
    accountMenu: '계정 메뉴',
    accountMenuUnverified: '계정 메뉴 (이메일 인증 필요)',
    moreMenu: '더보기 메뉴',
    notificationBell: '알림',
    // 종 위에 보이는 숫자를 그대로 넣는다 - 99를 넘으면 '99+'다
    notificationBellWithCount: (count: string) => `알림, 새 알림 ${count}`,
    logout: '로그아웃',
    saveEmail: '이메일 저장',
    imageZoomAt: (order: number) => `이미지 ${order} 확대`,
    imageViewer: '확대된 이미지',
    imageViewerDescription: '바깥 영역이나 닫기 버튼을 클릭하면 닫혀요.',
    imageViewerPrev: '이전 이미지',
    imageViewerNext: '다음 이미지',
    profileImageZoom: '프로필 사진 확대',
    // 보이는 글자(comment.form.mobileBarTrigger)로 시작한다 - 이유는 likeWithCount와 같다
    commentBarExpand: '댓글을 작성하세요... 작성창 펼치기',
    backToTop: '맨 위로',
    loading: '불러오는 중',
    // 제목 없는 확인창의 접근 이름 - 화면에는 안 보인다(GlobalAlertDialogs.tsx)
    alertDialogFallbackTitle: '알림',

    // 입력 필드
    inputClear: '입력값 지우기',
    showPassword: '비밀번호 보기',
    hidePassword: '비밀번호 숨기기',
    // 비밀번호 조건 체크리스트 항목 뒤에 붙는 스크린리더 전용 상태("8자 이상 충족")
    passwordRequirementMet: '충족',
    passwordRequirementUnmet: '미충족',

    // 북마크 폴더
    // 폴더마다 있는 ⋮ - 이름이 같으면 어느 폴더의 메뉴인지 알 수 없다
    folderMenu: (name: string) => `${name} 폴더 메뉴`,
    // 본 목록 행의 고정 아이콘 — 아이콘만으로는 스크린리더가 고정 여부를 알 수 없다
    folderPinned: '고정됨',
    folderNameSearch: '폴더 이름 검색',
    // 폴더 이름 검색 결과 수 — 걸러질 때마다 화면 읽기 프로그램이 읽는다(role="status")
    folderSearchResultCount: (count: number) => `맞는 폴더 ${count}개`,
    close: '닫기',
    backToFolderList: '폴더 목록으로',
    bookmarkChange: '북마크 폴더 변경',
    bookmarkSave: '북마크 저장',
    bookmarkSortSelect: '북마크 정렬 기준 선택',
    // 모바일 정렬은 아이콘만 있어 지금 정렬이 화면에 안 보인다 — 이름에 넣는다
    bookmarkSortSelectCurrent: (label: string) => `북마크 정렬 기준 선택, 지금 ${label}`,

    // 게시글 상호작용
    // 화면에 보이는 글자(숫자)가 이름에 낱말로 들어 있어야 해 "개"를 붙이지 않는다 - 보이는 글자로 버튼을 부르는 음성
    // 조작이 이름에서 그 글자를 찾는다(https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html)
    likeWithCount: (count: number | string) => `좋아요 ${count}`,
    unlikeWithCount: (count: number | string) => `좋아요 취소 ${count}`,
    commentWithCount: (count: number | string) => `댓글 ${count}`,
    myCommentImageCount: (count: number) => `첨부 이미지 ${count}장`,
    attachmentImage: '첨부 이미지',
    attachmentImageAt: (order: number) => `첨부 이미지 ${order}`,
    attachmentUploadingAt: (order: number) => `이미지 ${order} 올리는 중`,
    attachmentRejectedAt: (order: number) => `이미지 ${order} 올릴 수 없음`,
    avatarUploading: '프로필 사진 올리는 중',
    postMenu: '게시글 메뉴',
    // 북마크 줄의 자물쇠 그림. 누를 수 없어 상태만 읽는다
    postPrivate: '비공개',
    openSiteInNewTab: (siteName: string) => `${siteName} 새 탭에서 열기`,
    commentMenu: '댓글 메뉴',
    commentInput: '댓글 내용',
    replyInput: '답글 내용',
    commentEditInput: '수정할 댓글 내용',

    // 게시글 검색 필터
    postCategoryFilters: '카테고리 검색 태그',
    postCategoryFilterBy: (name: string) => `${name} 카테고리 글 보기`,
    // 닉네임 뒤를 띄운다. 붙이면 `닉네임님의`가 한 낱말이 돼, 보이는 이름이 읽는 이름 안에 낱말로 들어 있어야
    // 음성으로 누를 수 있다는 WCAG 2.5.3(axe `label-content-name-mismatch`)에 걸린다(2026-12-22 사용자 결정)
    postAuthorFilterBy: (nickname: string) => `${nickname} 님의 글 보기`,
    postScopeFilters: '게시글 범위 필터',
  },
} as const;
