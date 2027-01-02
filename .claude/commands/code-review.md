Review the code changes for Link-Sphere FE architecture compliance.

## What to review

$ARGUMENTS

If no argument is provided, run `git diff HEAD` to get all uncommitted changes, then review those.

## Project context

Architecture: FSD (Feature-Sliced Design) with strict layer separation.
Reference files for correct patterns:

- `src/entities/post/api/post.keys.ts` — keys pattern
- `src/features/post/create/hooks/useCreatePost.ts` — feature hook pattern
- `src/entities/interaction/api/interaction.queries.ts` — optimistic update pattern

## Review checklist

### Architecture (Layer Separation)

- [ ] API calls only in `<entity>.api.ts` — not in hooks, not in components
- [ ] React Query hooks (`use*Query`/`use*Mutation`) are **defined** only in `<entity>.queries.ts`; feature/page/widget hooks **calling** them is the normal pattern — what's disallowed is anything in `features/**` or `pages/**` _outside that slice's `hooks/`_ (not just `ui/` — `utils/`/`config/` too) calling them directly; go through the slice's `hooks/` or an `entities/<entity>/hooks/` shared hook instead (widgets get a documented exception for a single trivial-derivation query, see FE-ARCHITECTURE §8; ESLint `custom-query-rules/no-entity-query-import-outside-hooks` enforces this for features/pages)
- [ ] Business logic (form, navigation, confirm dialogs) only in feature hooks
- [ ] UI components are thin — call one hook, render JSX, nothing else
- [ ] Input-validation Zod schemas only in `entities/<entity>/model/<entity>.schema.ts` — response types come from `entities/<entity>/model/<entity>.dto.ts` (BE-generated type alias), never hand-rolled Zod
- [ ] Query key constants come from `<entity>.keys.ts` — no inline `['entity', 'list']` strings
- [ ] An entity imports another entity only through that entity's `@x/<this-entity>.ts` cross-reference file (FE-ARCHITECTURE §5; `pnpm check:deps` enforces `entities-cross-import-only-via-x`)
- [ ] A `features`/`widgets` slice doesn't import another slice of the same layer — the receiving side takes a `render<Target>` function prop and the upper layer passes it (FE-ARCHITECTURE §26; `pnpm check:deps` enforces `features-widgets-no-cross-slice-import`)

### Naming Conventions

- [ ] Feature directories use kebab-case domain-grouping: `features/<domain>/<slice>/` (e.g. `post/create/`, `comment/like/`)
- [ ] Mutation hooks named `use<Action><Entity>Mutation`
- [ ] Feature hooks that run an action named `use<Action><Entity>`, verb first (`useDeletePost`, `useCreateComment`)
- [ ] Query hooks named `use<Entity>Query`, load-more hooks `use<Entities>InfiniteQuery`, suspense hooks with `Suspense` after `use` — no `Fetch` (ESLint `no-restricted-syntax`); render-time prefetch hooks `usePrefetch<Entity>`, event-time prefetch functions taking `queryClient` `prefetch<Entity>` (FE-ARCHITECTURE §18)
- [ ] Success handlers follow `handle<Entity><Action>Success`
- [ ] API object follows `<entity>Api`
- [ ] Query keys object follows `<entity>Keys`

### Pattern Compliance

- [ ] Delete actions use `useAlertDialog` + `openConfirm` — NOT native `confirm()`
- [ ] Form submissions use `form.handleSubmit()` with `zodResolver`
- [ ] Forms use `FormProvider` + shared form elements (`@baechan/ui/elements/form/`: `FormInput`, `FormCheckbox`, etc.)
- [ ] Submit button disabled state: `!isDirty || !isValid || isPending` — 단, `!isValid`(길이 초과 등 설명이 필요한 검증 실패)는 CLAUDE.md의 "폼 검증 실패를 disabled만으로 처리하지 않는다" 규칙 대상이면 이 패턴을 그대로 쓰지 말 것(진짜 "할 게 없음" 상태만 disabled로 막고, 나머지는 버튼을 눌러지게 둔 채 인라인 안내로 처리)
- [ ] Toast messages via `meta.successMessage` / `meta.errorMessage` in `TEXTS.*`
- [ ] Optimistic updates (if any): cancel queries → update cache → restore on error
- [ ] Buttons that flip state on each press use `ToggleButton` (`@baechan/ui/elements/ToggleButton`), not `Button`; optimistic toggles have no `disabled` while pending (FE-ARCHITECTURE §10-A, `LikePostButton.tsx`) — not enforced by lint

### TypeScript Quality

- [ ] No `any` types
- [ ] No manual TypeScript interfaces when `z.infer<typeof schema>` exists (for request/form
      types) or a generated type from `<entity>.dto.ts` already exists (for response types)
- [ ] Response fields are never hand-rolled in Zod (no `z.coerce.date()`, `.nullable()`, etc.
      applied to a response shape) — the source of truth is `<entity>.dto.ts`; `.nullable()`/
      `.optional()`/`z.coerce.date()` in Zod are only for form/request fields

### Hardcoded Values (should all use constants)

- [ ] No hardcoded UI strings — use `TEXTS.*`
- [ ] No hardcoded route strings — use `ROUTES_PATHS.*`
- [ ] BE calls in `*.api.ts` use `specClient` with the spec path template (`'/post/{id}'`) — no
      `apiClient`, no string-built paths, no hand-written response generics. A domain type narrower
      than the spec goes only in the second generic, with a comment pointing to its `.dto.ts` reason
- [ ] `console.error` in catch blocks is acceptable; `console.log` for debugging is not

### Common Mistakes

- [ ] Page components (`src/pages/`) are thin — orchestration logic (URL parsing, redirect
      effects, entity query calls) lives in that page's `hooks/`, not inlined in the page
      component itself (2026-09-29 "pages first" rule — see docs/FE-ARCHITECTURE.md §18 "레이어별 허용 세그먼트")
- [ ] No direct `queryClient.invalidateQueries` calls in feature hooks — use success handlers from `.keys.ts`
- [ ] No empty `onSuccess` in mutations without a comment explaining why

## Output format

For each issue found:

1. File path and line number
2. Which checklist item it violates
3. The corrected code snippet

End with: **X issues found across Y checklist items reviewed.**

If no issues found, confirm: **All changes comply with the architecture patterns.**
