import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { CommentFormHandle } from '@/features/comment/create/ui/CommentForm';
import { CommentComposer } from '@/features/comment/create/ui/CommentComposer';
import { useReadListedNotifications } from '@/features/notification/read/hooks/useReadListedNotifications';
import { CommentItem } from '@/widgets/comment/comment-list/ui/CommentItem';
import { CommentListSkeleton } from '@/widgets/comment/comment-list/ui/CommentItemSkeleton';
import { Comment as PostComment } from '@/entities/comment/model/comment.schema';
import { COMMENT_SECTION_HASH } from '@/entities/comment/config/comment.const';
import { NewCommentsButton } from '@/widgets/comment/comment-list/ui/NewCommentsButton';
import { useCommentList } from '@/widgets/comment/comment-list/hooks/useCommentList';
import { useNewCommentNotice } from '@/widgets/comment/comment-list/hooks/useNewCommentNotice';
import { AsyncBoundary } from '@/shared/ui/elements/AsyncBoundary';
import { QueryErrorFallback } from '@/shared/ui/elements/QueryErrorFallback';
import { Divider } from '@baechan/ui/atoms/divider';
import { EmptyState } from '@baechan/ui/elements/EmptyState';
import { useIsMobile } from '@/shared/hooks/useIsMobile';
import { ScrollUtil } from '@baechan/ui/lib/scroll/scroll.util';
import { TEXTS } from '@/shared/config/texts';
import { DURATION_MS } from '@baechan/ui/tokens';

interface CommentListProps {
  postId: string;
  postAuthorId: string;
  commentCount: number;
}

function CommentListContent({ postId, postAuthorId, commentCount }: CommentListProps) {
  const {
    comments: sorted,
    isEmpty,
    totalCount,
    headingCount,
    isSeeded,
    isAwaitingComments,
    isLastFetchFailed,
    refetchComments,
  } = useCommentList(postId, commentCount);
  const { newCommentCount, isOpeningNewComments, showNewComments } = useNewCommentNotice({
    postId,
    comments: sorted,
    refetchComments,
  });

  useReadListedNotifications(sorted);

  const isMobile = useIsMobile();
  const location = useLocation();
  const formContainerRef = useRef<HTMLDivElement>(null);
  const commentFormRef = useRef<CommentFormHandle>(null);

  // "내 댓글" 목록 카드에서 원글로 넘어올 때(/post/:id#comment-:commentId) 그 댓글
  // 위치로 스크롤하고 잠시 배경으로 강조한다 - 댓글이 많으면 목록 맨 위로만 가서는
  // "내가 어디 달았지"를 다시 찾아야 하는 문제를 해결한다. 답글(depth 1)도 같은
  // 트리에 함께 렌더되므로 이 효과 하나로 처리된다. block은 'center'가 아니라
  // 'start'를 쓴다 - 댓글이 길면 중앙 정렬 시 시작부가 뷰포트 위로 잘려 나가 이어서
  // 읽을 수 없다. scrollIntoView의 기본 동작 자체가 'start'다(MDN,
  // https://developer.mozilla.org/en/docs/Web/API/Element/scrollIntoView) - 네이티브
  // 앵커 링크(#id) 이동과 같은 "시작부를 위로" 정렬로 맞춘다. sticky navbar에 가려지지
  // 않도록 앵커 요소(CommentItem 루트)에 navbar 높이 + 24px의 scroll-mt를 함께 둔다(아래
  // 작성 폼을 담은 칸은 navbar 높이만큼만 둔다).
  //
  // 게시글 카드의 댓글 아이콘(#comments)은 댓글 하나가 아니라 작성 폼으로 보낸다 -
  // 데스크톱은 부드럽게 스크롤한 뒤 입력창에 포커스하고, 모바일은 제목까지만 온다(좁은 화면의
  // 작성 칸은 포커스 핸들을 받지 않아 commentFormRef가 null). 이 해시는 DOM id가 아니라 ref로 찾는다 - id가
  // 있으면 ScrollRestoration이 먼저 즉시 점프해 부드러운 스크롤이 안 보인다. 즉시 이동·직접
  // 만든 250ms와 비교한 근거는 docs/COMMENT.md "해시 이동".
  //
  // 오버레이(이미지 뷰어·북마크 폴더 창 등, useBackClosableOverlay)는 해시를 빼고 push하므로 닫는
  // 뒤로가기(POP)에서 해시가 되살아난다. 이미 이동한 엔트리(같은 location.key)로 돌아온
  // 것이라 다시 끌어오지 않는다. 같은 이유로 StrictMode의 effect 재실행도 건너뛰므로, 강조
  // 해제 타이머는 cleanup에서 취소하지 않는다(취소하면 강조가 남는다).
  //
  // hover가 심어 둔 빈 목록(seedEmptyComments)으로 먼저 그려지면 그 댓글이 아직 없어 찾지 못한다.
  // 다시 받아 댓글이 도착할 때 다시 찾도록 totalCount를 의존성에 둔다(알림으로 들어온 경우). 찾은
  // 뒤에는 위 scrolledEntryKeyRef가 걸러 댓글 수가 바뀌어도 다시 끌어오지 않는다.
  const scrolledEntryKeyRef = useRef<string | null>(null);

  useEffect(
    function scrollToHashedComment() {
      if (!location.hash || scrolledEntryKeyRef.current === location.key) {
        return;
      }

      const isCommentSection = location.hash === COMMENT_SECTION_HASH;
      const target = isCommentSection
        ? formContainerRef.current
        : document.querySelector<HTMLElement>(location.hash);

      if (!target) {
        return;
      }

      scrolledEntryKeyRef.current = location.key;
      target.scrollIntoView({ behavior: ScrollUtil.getBehavior(), block: 'start' });

      if (isCommentSection) {
        commentFormRef.current?.focus();

        return;
      }

      // 테두리 대신 연한 배경으로 강조한다 - ring-8로 배경을 8px 넓혀 칠해 레이아웃은 그대로다.
      // 200ms에 나타나고, 1.6초 뒤 색만 투명으로 바꿔 크기 변화 없이 600ms 동안 흐려진다. 마지막
      // 정리 타이머는 duration-d12와 같은 토큰을 읽어야 페이드가 끝난 뒤에 클래스를 뗀다. 진한
      // 링·연한 링과 비교한 근거는 docs/COMMENT.md "해시 이동". 클래스 이름은 Tailwind가 이 파일에서
      // 찾아 CSS를 만들 수 있게 글자 그대로 적는다.
      const highlightClasses = [
        'rounded-lg',
        'ring-8',
        'transition-[background-color,box-shadow]',
        'ease-enter',
      ];

      target.classList.add(
        ...highlightClasses,
        'duration-d4',
        'bg-bg-transparent-pressed',
        // eslint-disable-next-line custom-tailwind/semantic-color-kind -- 링은 선이 아니라 배경을 8px 넓혀 칠하는 용도라 배경 색과 같아야 한다
        'ring-bg-transparent-pressed'
      );
      setTimeout(() => {
        target.classList.replace('duration-d4', 'duration-d12');
        // eslint-disable-next-line custom-tailwind/semantic-color-kind -- 위와 같은 링(배경을 넓혀 칠함)
        target.classList.replace('ring-bg-transparent-pressed', 'ring-transparent');
        target.classList.remove('bg-bg-transparent-pressed');
        setTimeout(() => {
          target.classList.remove(...highlightClasses, 'duration-d12', 'ring-transparent');
        }, DURATION_MS.d12);
      }, 1600);
    },
    [location.hash, location.key, totalCount]
  );

  // 상세 숫자가 있으면 뼈대가 자리를 잡아 위 스크롤이 한 번에 끝나므로 다시 맞추지 않는다 - 응답을 기다리는
  // 사이 직접 스크롤했어도 끌어오지 않는다. 상세 숫자까지 옛값이면 자리를 못 잡아 문서가 모자라 제목을 navbar
  // 아래까지 못 올리고 멈추므로, 다시 받은 댓글이 도착해 문서가 길어지면 한 번만 다시 맞춘다. 정말 빈 글이면
  // 움직이지 않고, 그 뒤 내가 쓴 첫 댓글로 끌어오지도 않는다(docs/COMMENT.md "해시 이동").
  const needsRealignRef = useRef(isSeeded && !isAwaitingComments);

  useEffect(
    function realignAfterSeedRefetch() {
      if (isSeeded || !needsRealignRef.current) {
        return;
      }

      needsRealignRef.current = false;

      if (location.hash === COMMENT_SECTION_HASH && totalCount > 0) {
        formContainerRef.current?.scrollIntoView({
          behavior: ScrollUtil.getBehavior(),
          block: 'start',
        });
      }
    },
    [isSeeded, location.hash, totalCount]
  );

  return (
    <>
      <div className="space-y-6">
        <div className="scroll-mt-(--navbar-height)" ref={formContainerRef}>
          <h2 className="text-section-title">
            {TEXTS.comment.list.heading}
            <span className="ml-1.5 text-fg-neutral-muted">{headingCount}</span>
          </h2>
          {/*
           * 폭과 상관없이 이 한 자리에 그린다 - 넓으면 인라인 폼, 좁으면 화면 아래에 뜨는 바·시트다. 폭마다 다른
           * 자리에 따로 그리면 경계를 넘을 때 쓰던 글이 사라진다(docs/COMMENT.md §5 "작성 칸 하나, 배치 둘").
           * 좁은 화면의 바·시트는 position: fixed인데, 아래 space-y-6 목록의 형제로 두면 그려졌다 사라질 때마다
           * 마지막 자식 판정이 바뀌어 댓글 목록에 24px 여백이 붙었다 떼어진다 - 이 제목 칸 안은 그 규칙 밖이다.
           */}
          <CommentComposer ref={commentFormRef} postId={postId} />
          {!isMobile && <Divider className="mt-6" />}
        </div>

        <div className="relative space-y-6">
          {newCommentCount > 0 && (
            <NewCommentsButton
              count={newCommentCount}
              isLoading={isOpeningNewComments}
              onClick={showNewComments}
            />
          )}
          {!isEmpty ? (
            sorted.map((comment: PostComment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                postId={postId}
                postAuthorId={postAuthorId}
                isListFetchFailed={isLastFetchFailed}
              />
            ))
          ) : isAwaitingComments ? (
            <CommentListSkeleton count={commentCount} />
          ) : (
            <EmptyState className="text-sm">{TEXTS.comment.list.empty}</EmptyState>
          )}
        </div>

        {/* 하단 sticky 입력바에 가려지지 않도록 목록 끝에 여백을 둔다 */}
        {isMobile && <div className="h-16" aria-hidden />}
      </div>
    </>
  );
}

export function CommentList({ postId, postAuthorId, commentCount }: CommentListProps) {
  // 알림 클릭처럼 상세에서 다른 상세로 가면 이 컴포넌트가 그대로 남는다 - 글이 바뀌면 앞 글의 에러 화면을 푼다
  return (
    <AsyncBoundary
      resetKeys={[postId]}
      errorFallback={(props) => (
        <QueryErrorFallback {...props} message={TEXTS.comment.list.loadError} />
      )}
    >
      <CommentListContent postId={postId} postAuthorId={postAuthorId} commentCount={commentCount} />
    </AsyncBoundary>
  );
}
