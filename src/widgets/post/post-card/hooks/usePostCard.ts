import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useIsMutating, useQueryClient } from '@tanstack/react-query';
import { useShallow } from 'zustand/react/shallow';
import { toast } from '@baechan/ui/lib/toast/toast';
import { Post } from '@/entities/post/model/post.schema';
import { useAccountQuery } from '@/entities/account/api/account.queries';
import { prefetchComments, seedEmptyComments } from '@/entities/comment/api/comment.queries';
import {
  prefetchPostDetail,
  useUpdatePostVisibilityMutation,
} from '@/entities/post/api/post.queries';
import { postMutationKeys } from '@/entities/post/api/post.keys';
import { useDeletePost } from '@/features/post/delete/hooks/useDeletePost';
import { useOpenPostMemoDialog } from '@/features/post/memo/hooks/useOpenPostMemoDialog';
import { useAlertDialog } from '@baechan/ui/elements/dialog/alert-dialog/alertDialog.store';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { useMinimumLoading } from '@/shared/hooks/useMinimumLoading';
import { useSearchParamsDraft } from '@/shared/hooks/useSearchParamsDraft';
import { useCopiedPostLinkStore } from '@/shared/store/copiedPostLink.store';
import { TEXTS } from '@/shared/config/texts';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import {
  MUTATION_PROGRESS_DELAY_MS,
  LOADING_INDICATOR_MIN_DURATION_MS,
} from '@/shared/config/const';

// 카드에 이만큼 머물러야 댓글까지 미리 받는다 - 지나가기만 한 마우스를 거르는 값이다
// (근거: docs/PERFORMANCE.md "상세 첫 진입 빈 화면")
const COMMENTS_PREFETCH_HOVER_DELAY_MS = 100;

function isShareCancelledByUser(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

export function usePostCard(post: Post, isDetail = false) {
  const { data: account } = useAccountQuery();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { updateSearchParams } = useSearchParamsDraft();
  const queryClient = useQueryClient();

  const isSignedIn = !!account;
  const isOwner = account?.id === post.author?.id;

  const { onDelete } = useDeletePost();
  const openPostMemoDialog = useOpenPostMemoDialog();
  // 결과를 기다리지 않아 mutate를 쓴다 - mutateAsync는 실패를 던져 처리되지 않은 rejection이 샌다
  const { mutate: updateVisibility, isPending: isUpdatingVisibility } =
    useUpdatePostVisibilityMutation(post.id);
  const { openConfirm } = useAlertDialog();
  // 액션만 고른다 - 기억한 값이 바뀌어도 카드를 다시 그리지 않는다
  const { rememberCopiedPostLink, clearCopiedPostLink } = useCopiedPostLinkStore(
    useShallow((state) => ({
      rememberCopiedPostLink: state.rememberCopiedPostLink,
      clearCopiedPostLink: state.clearCopiedPostLink,
    }))
  );

  const [isAiSummaryExpanded, setIsAiSummaryExpanded] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // 타이머 ID는 화면에 그리지 않는 값이라 ref에 둔다(https://react.dev/reference/react/useRef)
  const commentsPrefetchTimerRef = useRef<number | undefined>(undefined);

  // 머무는 중에 카드가 사라지면(클릭해 이동, 가상 스크롤로 빠짐) 걸어 둔 댓글 미리 받기를 취소한다
  useEffect(() => {
    return () => {
      window.clearTimeout(commentsPrefetchTimerRef.current);
    };
  }, []);

  // 이 게시글의 수정 요청이 진행 중인지 (수정 폼에서 이탈한 뒤에도 mutation은 계속 돌아간다)
  const isUpdatingMutation = useIsMutating({ mutationKey: postMutationKeys.update(post.id) }) > 0;
  // 빠른 수정은 표시하지 않고(지연), 한 번 표시되면 최소 시간은 유지한다(깜빡임 방지)
  const isUpdatingDelayed = useDelayedLoading(isUpdatingMutation, MUTATION_PROGRESS_DELAY_MS);
  const isUpdating = useMinimumLoading(isUpdatingDelayed, LOADING_INDICATOR_MIN_DURATION_MS);

  const handleOpenMemo = () => openPostMemoDialog({ postId: post.id, memo: post.memo ?? '' });

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    onDelete(post.id, {
      onSuccess: () => {
        setIsMenuOpen(false);

        if (isDetail) {
          navigate(ROUTES_PATHS.POST.ROOT);
        }
      },
    });
  };

  const handleToggleVisibility = (e: React.MouseEvent) => {
    e.preventDefault();

    if (!isOwner) {
      return;
    }

    const actionText = post.isPrivate
      ? TEXTS.post.card.visibilityToPublic
      : TEXTS.post.card.visibilityToPrivate;
    // 버튼 문구는 메시지와 별개로 짧게 — "확인"만으론 버튼만 보고 무슨 일이 일어나는지
    // 알 수 없다(2026-09-29, 버튼 문구 규칙).
    const confirmButtonText = post.isPrivate
      ? TEXTS.post.card.visibilityConfirmButtonToPublic
      : TEXTS.post.card.visibilityConfirmButtonToPrivate;

    openConfirm({
      title: TEXTS.post.card.visibilityConfirmTitle,
      message: TEXTS.post.card.visibilityConfirmMessage(actionText),
      confirmText: confirmButtonText,
      cancelText: TEXTS.buttons.cancel,
      onConfirm: () => {
        updateVisibility(
          { postId: post.id, isPrivate: !post.isPrivate },
          {
            onSuccess: () => {
              setIsMenuOpen(false);
            },
          }
        );
      },
    });
  };

  // 앱이 클립보드에 직접 쓴 글 링크를 이 탭에서 기억해, 다른 글의 댓글 입력칸이 "링크 넣기"로 제안한다.
  // 비공개 글은 작성자 말고는 열 수 없어 기억하지 않고, 그 전에 기억한 링크도 더는 방금 복사한 링크가 아니라 비운다
  // (docs/COMMENT.md §5)
  const rememberCopiedLink = (url: string) => {
    if (post.isPrivate) {
      clearCopiedPostLink();

      return;
    }

    rememberCopiedPostLink({ postId: post.id, url, title: post.title });
  };

  const handleCopyLink = async () => {
    const url = `${window.location.origin}/post/${post.id}`;
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    try {
      if (isMobile && navigator.share) {
        await navigator.share({ url });
      } else {
        await navigator.clipboard.writeText(url);
        rememberCopiedLink(url);

        if (!isMobile) {
          toast.success(TEXTS.messages.success.linkCopied);
        }
      }
    } catch (error) {
      if (isShareCancelledByUser(error)) {
        return;
      }

      console.error('Copy failed', error);
      toast.error(TEXTS.messages.error.linkCopyFailed);
    }
  };

  const handleCopyOriginalUrl = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      await navigator.clipboard.writeText(post.url);
      toast.success(TEXTS.messages.success.originalLinkCopied);
    } catch {
      toast.error(TEXTS.messages.error.linkCopyFailed);
    }
  };

  const handleNavigateToEdit = () => {
    setIsMenuOpen(false);
    navigate(ROUTES_PATHS.POST.EDIT.replace(':id', post.id));
  };

  // 댓글 아이콘 hover·focus용 — 댓글을 보러 간다는 의도가 분명해 댓글까지 바로 미리 받는다.
  // 댓글이 0개인 글은 받아도 빈 응답이라 요청 대신 빈 목록을 심는다(seedEmptyComments)
  const handlePrefetchDetailWithComments = () => {
    prefetchPostDetail(queryClient, post.id);

    if (post.stats.commentCount === 0) {
      seedEmptyComments(queryClient, post.id);

      return;
    }

    prefetchComments(queryClient, post.id);
  };

  // 제목 링크 hover·focus용 — ::after가 카드 전체를 덮어 누르면 상세로 가는 곳 어디에 올라가도 발동한다.
  // 게시글은 바로 받고, 댓글은 카드에 머물렀을 때만 받는다: 상세는 댓글을 기다리느라 첫 화면을 최대
  // 500ms 미루므로(react-dom 18 FALLBACK_THROTTLE_MS) 댓글이 클릭 뒤에 출발하면 그만큼 빈 화면이 생기고,
  // 지나가기만 한 카드까지 댓글을 받지는 않으려는 것이다. 상세 안에서는 라우트가 이미 댓글을 받았다.
  // 댓글이 0개인 글은 요청이 없어 머물기를 기다리지 않고 빈 목록을 바로 심는다(seedEmptyComments)
  const handlePrefetchDetail = () => {
    prefetchPostDetail(queryClient, post.id);

    if (isDetail) {
      return;
    }

    if (post.stats.commentCount === 0) {
      seedEmptyComments(queryClient, post.id);

      return;
    }

    window.clearTimeout(commentsPrefetchTimerRef.current);
    commentsPrefetchTimerRef.current = window.setTimeout(() => {
      prefetchComments(queryClient, post.id);
    }, COMMENTS_PREFETCH_HOVER_DELAY_MS);
  };

  const handleCancelPrefetchComments = () => {
    window.clearTimeout(commentsPrefetchTimerRef.current);
  };

  // 카드에서 카테고리·작성자를 누르면 검색어를 그 조건 하나로 바꾼다 - 칩처럼 토글하면 이미
  // 그 조건으로 필터 중일 때 필터가 풀려 "이거 더 보기"라는 의도와 반대가 된다(docs/SEARCH.md).
  // 경로 분기는 NavbarSearch.submitQuery와 같다: 피드에서는 범위 칩(filter)을 유지한 채 q만 바꾸고,
  // 다른 페이지(북마크·상세)에서는 그 페이지의 파라미터를 옮기지 않고 피드로 이동한다.
  const searchFeedBy = (query: string) => {
    if (pathname === ROUTES_PATHS.POST.ROOT) {
      updateSearchParams((draft) => {
        draft.set('q', query);
      });

      return;
    }

    navigate(`${ROUTES_PATHS.POST.ROOT}?q=${encodeURIComponent(query)}`);
  };

  const handleCategoryClick = (categoryName: string) => {
    searchFeedBy(`@${categoryName}`);
  };

  // `#이름`은 닉네임에 그 글자가 든 사람 모두라, 이 사람의 글만 보도록 정확히 같은 닉네임을 찾는
  // 따옴표 표기 `#"이름"`을 쓴다(search-parser.ts의 EXACT_NICKNAME_TAG)
  const handleAuthorClick = (nickname: string) => {
    searchFeedBy(`#"${nickname}"`);
  };

  return {
    isSignedIn,
    isOwner,
    isUpdating,
    isUpdatingVisibility,
    isAiSummaryExpanded,
    setIsAiSummaryExpanded,
    isMenuOpen,
    setIsMenuOpen,
    handleOpenMemo,
    handleDelete,
    handleToggleVisibility,
    handleCopyLink,
    handleCopyOriginalUrl,
    handleNavigateToEdit,
    handlePrefetchDetail,
    handleCancelPrefetchComments,
    handlePrefetchDetailWithComments,
    handleCategoryClick,
    handleAuthorClick,
  };
}
