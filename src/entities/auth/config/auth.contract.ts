// BE 요청 본문과 같아야 하는 비밀번호 길이(BE SignupRequest.password의 @Size(min = 8, max = 64)). 값은 손으로 두고
// auth.contract.test.ts가 스펙(openapi.json)의 값과 대조한다 - 런타임은 스펙을 싣지 않고
// 이 상수만 쓴다(docs/OPENAPI-CODEGEN.md §5-6).
//
// passwordValidationSchema(auth.schema.ts)는 최소 길이를 정규식 안(`.{8,}`)에 품고, 안내 문구를 나누려고 정규식을 둘로
// 나눠 둔다. 스키마가 스펙 규칙(길이 범위 + 패턴)과 같은 판정을 하는지는 auth.contract.test.ts의 차등 테스트가 보증한다.
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 64;

// 비밀번호에 쓸 수 있는 문자(출력 가능 ASCII). 새 비밀번호는 스펙 패턴이 이 문자만 받고, 이미 있는 비밀번호를 묻는
// 칸(로그인·현재 비밀번호·탈퇴)도 이 밖의 문자가 있으면 보내지 않는다(docs/AUTH.md §8-G)
export const PASSWORD_ASCII_PATTERN = /^[\x20-\x7E]*$/;
