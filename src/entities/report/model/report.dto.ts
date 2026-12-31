import type { components } from '@/shared/api/generated/openapi.gen';

type Schemas = components['schemas'];

// BE 스펙(src/shared/api/generated/openapi.json)에서 생성된 타입에 이 레포의 도메인 이름을 붙이는 얇은 alias 레이어다.

/** 운영자가 아직 처리하지 않은 내 신고의 대상 */
export type PendingReports = Schemas['PendingReportResponse'];
export type CreateReportRequest = Schemas['ReportRequest'];
export type ReportReason = CreateReportRequest['reason'];

/** 신고할 글이나 댓글. 댓글이면 postId는 댓글이 달린 글이다 */
export type ReportTarget = Pick<CreateReportRequest, 'targetType' | 'targetId'> & {
  postId: string;
};
