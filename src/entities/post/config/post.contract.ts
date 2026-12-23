// BE 요청 본문과 같아야 하는 메모 최대 길이(BE PostMemoLimits.MAX_LENGTH). 값은 손으로 두고 post.contract.test.ts가
// 스펙(openapi.json)의 값과 대조한다(docs/OPENAPI-CODEGEN.md §5-6). 스펙의 maxLength는 값만 담는다 - BE와 FE(post.schema.ts)는
// 둘 다 앞뒤 공백을 뗀 뒤 코드포인트로 센다.
export const POST_MEMO_MAX_LENGTH = 200;
