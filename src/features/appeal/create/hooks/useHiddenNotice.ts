import { useAppealsQuery } from '@/entities/appeal/api/appeal.queries';
import type { AppealTarget } from '@/entities/appeal/model/appeal.dto';
import { AppealUtil } from '@/entities/appeal/utils/appeal.util';
import { useOpenAppealDialog } from '@/features/appeal/create/hooks/useOpenAppealDialog';
import { useAuthStore } from '@/shared/store/auth.store';

/** 숨긴 글·댓글 위의 안내가 보여 줄 상태와 창 열기. 상태를 아직 모르면 null이다 */
export function useHiddenNotice(target: AppealTarget) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { data: appeals } = useAppealsQuery({ enabled: isAuthenticated });
  const openAppealDialog = useOpenAppealDialog();

  return {
    status: AppealUtil.findStatus(appeals, target),
    openAppeal: () => openAppealDialog(target),
  };
}
