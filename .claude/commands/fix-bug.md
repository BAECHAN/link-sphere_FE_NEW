Perform a structured bug analysis and fix for the issue below.

## Bug description

$ARGUMENTS

## Project context

Link-Sphere FE — React 18 + TypeScript, TanStack Query 5, React Hook Form 7 + Zod 4 (`zod/mini`), Zustand 5, TailwindCSS + Shadcn/ui.

Architecture: FSD (Feature-Sliced Design) with strict layer separation:

- `<entity>.api.ts` — pure API calls only
- `<entity>.keys.ts` — query keys + invalidation + success handlers
- `<entity>.queries.ts` — React Query mutation/query hooks
- `features/<domain>/<slice>/hooks/use<FeatureName>.ts` — all business logic
- `features/<domain>/<slice>/ui/<FeatureName>Form.tsx`·`<FeatureName>Button.tsx` — thin UI, calls hook only

## Step 1: Locate the issue

Search for relevant code in this order:

1. Feature hook: `features/<domain>/<slice>/hooks/`
2. Widget hook (if the bug shows up on a widget-rendered screen): `widgets/<domain>/<slice>/hooks/`
3. Page hook (if the bug is page-level orchestration — URL parsing, redirects, an entity
   query called from the page): `pages/<page>/hooks/`
4. Entity shared hooks (data derivation shared by several slices, e.g. `useAuth`·`useAccount`·`useCategoryOptions`): `entities/<entity>/hooks/`
5. Query/mutation hooks: `entities/<entity>/api/<entity>.queries.ts`
6. Keys + invalidation: `entities/<entity>/api/<entity>.keys.ts`
7. API layer: `entities/<entity>/api/<entity>.api.ts`
8. Response DTO: `entities/<entity>/model/<entity>.dto.ts`
9. Request/form schema: `entities/<entity>/model/<entity>.schema.ts`
10. Entity pure functions (e.g. submit-error classification `PostUtil.resolveSubmitError`): `entities/<entity>/utils/<entity>.util.ts`
11. UI component: `features/<domain>/<slice>/ui/`
12. Shared config: `src/shared/config/`
13. Shared utilities: `src/shared/`

## Step 2: Diagnose by layer

Identify which layer the bug is in:

| Layer                  | Common issues                                                                                                     |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **DTO**                | 생성 타입이 낡음(`pnpm codegen:fetch && pnpm codegen` 필요), override 근거 누락 또는 스펙과 이미 안 맞는 override |
| **Schema (요청 검증)** | Zod 필드명 오타, 폼 검증 실패 메시지 누락, `.nullable()`/`.optional()` 혼동(폼 필드에만 적용 — 응답 타입엔 안 씀) |
| **API**                | Wrong endpoint, wrong HTTP method, missing URL param, missing request body field                                  |
| **Keys**               | Wrong query key causes stale data, missing invalidation after mutation                                            |
| **Queries**            | Wrong `onSuccess` handler, missing `enabled` condition, wrong select transform                                    |
| **Feature hook**       | Wrong form default values, incorrect submit flow, missing error handling                                          |
| **UI**                 | Wrong prop passed to component, missing `FormProvider`, wrong form field name                                     |
| **Config**             | Missing TEXTS key, stale spec snapshot(`openapi.json`이 BE보다 뒤처져 `specClient` 타입이 틀림)                   |

## Step 3: Write a failing test that reproduces the bug

공통 지침 "테스트" 규칙: "동작을 바꾸는 버그 수정은 실패하는 테스트를 먼저 쓰고, 고치기 전의 실패 출력을 증거로 남긴다."
수정하기 전에 먼저 이 버그를 재현하는 테스트를 쓰고 실패하는 걸 확인한다 — Step 5에서
수정한 뒤 같은 테스트가 통과하는지로 고쳤는지 검증한다.

## Step 4: Apply the fix

Rules for applying fixes:

- **Minimal change**: fix only what is broken, do not refactor surrounding code
- **Respect layers**: do NOT move API calls into hooks, do NOT put logic in UI components
- **Never**: use native `confirm()` — always `useAlertDialog` + `openConfirm`
- **Never**: add inline string literals — always use `TEXTS.*`
- **Never**: add inline query keys — always use `<entity>Keys.*`
- **Never**: add `any` types to satisfy TypeScript

## Step 5: Verify the fix

Check:

- [ ] The Step 3 reproduction test now passes
- [ ] TypeScript types are still consistent (no `any` introduced)
- [ ] Invalidated queries use key constants from `<entity>.keys.ts`
- [ ] UI strings come from `TEXTS.*`
- [ ] Layer separation is preserved

## If the bug cannot be determined

Before making changes, ask the user:

1. What is the expected behavior?
2. What is the actual behavior?
3. Which page/component triggers the issue?
4. Is there a console error or network request error?
