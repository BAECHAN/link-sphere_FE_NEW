import { specClient } from '@/shared/api/spec-client';
import type { Appeal, CreateAppealRequest } from '@/entities/appeal/model/appeal.dto';

export const appealApi = {
  /** 숨겨져 있는 내 글·댓글(최근 100개)과 다시 봐 달라고 한 상태 */
  fetchAppeals: async (): Promise<Appeal[]> => {
    return await specClient.get('/appeal');
  },

  /** 다시 봐 달라고 한다. 이미 보냈으면 바뀌지 않고 성공으로 온다 */
  createAppeal: async (payload: CreateAppealRequest): Promise<void> => {
    await specClient.post('/appeal', { body: payload });
  },
};
