import type { components } from '@/shared/api/generated/openapi.gen';

type Schemas = components['schemas'];

// BE 스펙(src/shared/api/generated/openapi.json)에서 생성된 타입에 이 레포의 도메인 이름을 붙이는 얇은 alias 레이어다.

/** 숨겨져 있는 내 글이나 댓글 하나와, 다시 봐 달라고 했는지 */
export type Appeal = Schemas['AppealStatusResponse'];
export type CreateAppealRequest = Schemas['AppealRequest'];
export type HideReason = Appeal['reason'];

/** 숨긴 글이나 댓글. 댓글이면 postId는 댓글이 달린 글이다 */
export type AppealTarget = Pick<CreateAppealRequest, 'targetType' | 'targetId'> & {
  postId: string;
};
