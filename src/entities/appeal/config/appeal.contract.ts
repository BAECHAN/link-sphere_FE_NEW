// BE 요청 본문과 같아야 하는 이유의 최대 길이(BE AppealRequest). 값은 손으로 두고 appeal.contract.test.ts가 스펙(openapi.json)의
// 값과 대조한다(docs/OPENAPI-CODEGEN.md §5-6)
export const APPEAL_MESSAGE_MAX_LENGTH = 500;
