Create a complete new domain called "$ARGUMENTS" in the Link-Sphere FE project.

## Project context

Architecture: FSD (Feature-Sliced Design). 레이어: app → pages → widgets → features → entities → shared

Parse "$ARGUMENTS":

- Domain name (kebab-case): **$ARGUMENTS**
- Entity name: derive the PascalCase singular noun from the domain name (e.g. "notifications" → "Notification", "member-settings" → "MemberSetting")
- `<Entities>`: the PascalCase plural of the entity ("Notification" → "Notifications"). Arrays and the functions·hooks that fetch a list use the plural, not a `List` suffix (FE-ARCHITECTURE §18)

## Step 1: Check existing patterns

Before creating any files, read these reference files to match the exact style:

- `src/entities/post/model/post.dto.ts` — 응답 타입 alias 패턴(BE 생성 타입에서 alias, Zod 아님)
- `src/entities/account/model/account.dto.ts` — override가 필요한 경우의 패턴(근거 주석 포함)
- `src/entities/post/model/post.schema.ts` — Zod 요청/폼 검증 스키마 패턴(응답 타입이 아니라 사용자 입력만)
- `src/entities/post/api/post.keys.ts` — keys + mutation keys + success handler 패턴
- `src/entities/post/api/post.queries.ts` — mutation/query hook 패턴(`mutationKey:` 사용 포함)

이 레포는 응답 타입과 요청 검증을 분리한다(`/add-schema` 커맨드의 규약과 동일) — 응답은
**절대** Zod로 손으로 옮겨적지 않는다. 아래 Step 2는 이 규약을 따른다.

## Step 2: Create files in this exact order

### 1. `src/entities/<entity>/model/<entity>.dto.ts` (응답 타입, 항상 만든다)

```typescript
import type { components } from '@/shared/api/generated/openapi.gen';

// BE 스펙(src/shared/api/generated/openapi.json)에서 생성된 타입에 이 레포의 도메인
// 이름을 붙이는 얇은 alias 레이어다.
export type <Entity> = components['schemas']['<BE스키마이름>Response'];
```

BE의 nullable/enum이 스펙에 정확히 안 실리는 경우만 `Omit` + intersection으로 override하고,
반드시 BE 소스 파일:줄을 근거 주석으로 남긴다(`src/entities/account/model/account.dto.ts` 참고).
override가 필요 없으면 위 한 줄로 끝난다.

### 2. `src/entities/<entity>/model/<entity>.schema.ts` (요청·폼 검증, 필요할 때만)

생성/수정 폼처럼 **사용자 입력을 검증**해야 할 때만 만든다. 순수 조회 전용 엔티티라면
이 파일은 필요 없다 — `.dto.ts`의 타입을 그대로 쓴다. 이 경우 아래 api·keys·queries 템플릿에서
create/update 함수·훅과 `Create<Entity>`·`Update<Entity>` import를 빼고, `<Entity>`는
`@/entities/<entity>/model/<entity>.dto`에서 import한다.

```typescript
import * as z from 'zod/mini';

export const create<Entity>Schema = z.object({
  // TODO: fields the user inputs to create
});

export const update<Entity>Schema = z.object({
  // TODO: fields the user inputs to update
});

export type Create<Entity> = z.infer<typeof create<Entity>Schema>;
export type Update<Entity> = z.infer<typeof update<Entity>Schema>;

// 응답 타입은 dto.ts(BE 스펙 생성)에서 가져간다 — Zod로 옮겨적지 않는다.
export type { <Entity> } from '@/entities/<entity>/model/<entity>.dto';
```

### 3. `src/entities/<entity>/api/<entity>.api.ts`

BE 호출은 `specClient`에 스펙 경로 템플릿을 그대로 넘긴다 — 경로가 `path`·`query`·`body`와 응답 타입을
정한다(`docs/OPENAPI-CODEGEN.md` §5-2). `/<domain-path>`와 `{id}`는 `src/shared/api/generated/openapi.gen.ts`의
`paths`에 있는 실제 경로·변수 이름으로 바꾼다.

```typescript
import { specClient } from '@/shared/api/spec-client';
import { Create<Entity>, Update<Entity>, <Entity> } from '@/entities/<entity>/model/<entity>.schema';

export const <entity>Api = {
  create<Entity>: async (payload: Create<Entity>): Promise<<Entity>> =>
    specClient.post('/<domain-path>', { body: payload }),

  fetch<Entities>: async (): Promise<<Entity>[]> => specClient.get('/<domain-path>'),

  fetch<Entity>: async (id: string): Promise<<Entity>> =>
    specClient.get('/<domain-path>/{id}', { path: { id } }),

  update<Entity>: async (id: string, payload: Update<Entity>): Promise<<Entity>> =>
    specClient.patch('/<domain-path>/{id}', { path: { id }, body: payload }),

  delete<Entity>: async (id: string): Promise<void> =>
    specClient.delete('/<domain-path>/{id}', { path: { id } }),
};
```

### 4. `src/entities/<entity>/api/<entity>.keys.ts`

```typescript
import type { QueryClient } from '@tanstack/react-query';
import { <Entity> } from '@/entities/<entity>/model/<entity>.schema';

const rootKey = ['<entity>'] as const;

export const <entity>MutationKeys = {
  create: [...rootKey, 'create'] as const,
  update: (id: <Entity>['id']) => [...rootKey, 'update', id] as const,
  delete: [...rootKey, 'delete'] as const,
};

export const <entity>Keys = {
  root: rootKey,
  listRoot: [...rootKey, 'list'] as const,
  list: (filters?: Record<string, unknown>) => [...rootKey, 'list', filters] as const,
  detail: (id: <Entity>['id']) => [...rootKey, 'detail', id] as const,
};

// queryClient는 싱글턴을 직접 import하지 않고 항상 인자로 받는다
// (custom-query-rules/no-query-client-singleton-import가 강제 — 호출부는 useQueryClient()로 주입).
export const <entity>InvalidateQueries = {
  all: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: rootKey });
  },
  list: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: <entity>Keys.listRoot });
  },
  detail: (queryClient: QueryClient, id: <Entity>['id']) => {
    queryClient.invalidateQueries({ queryKey: <entity>Keys.detail(id) });
  },
};

export const handle<Entity>CreateSuccess = (queryClient: QueryClient) => {
  <entity>InvalidateQueries.list(queryClient);
};
export const handle<Entity>UpdateSuccess = (queryClient: QueryClient, id: <Entity>['id']) => {
  <entity>InvalidateQueries.detail(queryClient, id);
  <entity>InvalidateQueries.list(queryClient);
};
export const handle<Entity>DeleteSuccess = (queryClient: QueryClient) => {
  <entity>InvalidateQueries.list(queryClient);
};
```

### 5. `src/entities/<entity>/api/<entity>.queries.ts`

```typescript
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { <entity>Api } from '@/entities/<entity>/api/<entity>.api';
import {
  <entity>Keys,
  <entity>MutationKeys,
  handle<Entity>CreateSuccess,
  handle<Entity>UpdateSuccess,
  handle<Entity>DeleteSuccess,
} from '@/entities/<entity>/api/<entity>.keys';
import { toast } from '@baechan/ui/lib/toast/toast';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { TEXTS } from '@/shared/config/texts';
import { assertMutationAuthEpochUnchanged } from '@/shared/lib/react-query/config/mutation-auth-epoch';
import { shouldRetryIdempotentMutation } from '@/shared/lib/react-query/config/retry-policy';
import { ApiError } from '@/shared/types/common.type';
import { ErrorUtil } from '@/shared/utils/error.util';
import { Create<Entity>, Update<Entity> } from '@/entities/<entity>/model/<entity>.schema';

export const useCreate<Entity>Mutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: <entity>MutationKeys.create,
    // 응답을 못 받았을 때 다시 보낼지 선언한다(docs/FE-ARCHITECTURE.md §28). 다시 보내면 중복이 생기면 false + 이유
    retry: false,
    mutationFn: (payload: Create<Entity>) => <entity>Api.create<Entity>(payload),
    meta: {
      successMessage: TEXTS.messages.success.<entity>Created,
      errorMessage: TEXTS.messages.error.<entity>CreateFailed,
    },
    onSuccess: () => handle<Entity>CreateSuccess(queryClient),
    onError: (error) => {
      // 끝내 응답을 못 받았으면 처리됐을 수 있다 - 화면을 서버 기준으로 다시 받는다(§28)
      if (ErrorUtil.isOutcomeUnknown(error)) {
        handle<Entity>CreateSuccess(queryClient);
      }
    },
  });
};

export const use<Entities>Query = () =>
  useQuery({
    queryKey: <entity>Keys.listRoot,
    queryFn: () => <entity>Api.fetch<Entities>(),
  });

export const use<Entity>Query = (id: string) =>
  useQuery({
    queryKey: <entity>Keys.detail(id),
    queryFn: () => <entity>Api.fetch<Entity>(id),
    enabled: !!id,
  });

export const useUpdate<Entity>Mutation = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: <entity>MutationKeys.update(id),
    retry: shouldRetryIdempotentMutation,
    mutationFn: (payload: Update<Entity>, context) => {
      assertMutationAuthEpochUnchanged(context);

      return <entity>Api.update<Entity>(id, payload);
    },
    meta: {
      successMessage: TEXTS.messages.success.<entity>Updated,
      errorMessage: TEXTS.messages.error.<entity>UpdateFailed,
    },
    onSuccess: () => handle<Entity>UpdateSuccess(queryClient, id),
    onError: (error) => {
      // 끝내 응답을 못 받았으면 처리됐을 수 있다 - 화면을 서버 기준으로 다시 받는다(§28)
      if (ErrorUtil.isOutcomeUnknown(error)) {
        handle<Entity>UpdateSuccess(queryClient, id);
      }
    },
  });
};

export const useDelete<Entity>Mutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: <entity>MutationKeys.delete,
    // 다시 보낸 요청의 404는 첫 요청이 지운 것이다 - 실패로 안내하지 않게 처리한다(useDeleteCommentMutation 참고)
    retry: shouldRetryIdempotentMutation,
    mutationFn: async (id: string, context) => {
      assertMutationAuthEpochUnchanged(context);

      try {
        await <entity>Api.delete<Entity>(id);

        return { alreadyDeleted: false };
      } catch (error) {
        if (error instanceof ApiError && error.code === SERVER_ERROR_CODE.<ENTITY>_NOT_FOUND) {
          return { alreadyDeleted: true };
        }

        throw error;
      }
    },
    meta: {
      errorMessage: TEXTS.messages.error.<entity>DeleteFailed,
      outcomeUnknownMessage: TEXTS.messages.error.deleteOutcomeUnknown,
    },
    onSuccess: ({ alreadyDeleted }) => {
      // 결과에 따라 문구가 갈려 meta.successMessage(정적 문자열)로는 표현할 수 없다.
      // 확인창(openConfirm)을 거친 영구 삭제는 결과가 화면에 보여도 성공 토스트를 띄운다
      // (texts-conventions skill "성공 토스트 표시 기준" 축 4 — useDeletePostMutation의
      // postDeleted와 같다). 확인창 없이 그 자리에서 바뀌는 가벼운 제거면 toast.success를 뺀다.
      if (alreadyDeleted) {
        toast.info(TEXTS.messages.info.<entity>AlreadyDeleted);
      } else {
        toast.success(TEXTS.messages.success.<entity>Deleted);
      }

      handle<Entity>DeleteSuccess(queryClient);
    },
    onError: (error) => {
      // 끝내 응답을 못 받았으면 처리됐을 수 있다 - 화면을 서버 기준으로 다시 받는다(§28)
      if (ErrorUtil.isOutcomeUnknown(error)) {
        handle<Entity>DeleteSuccess(queryClient);
      }
    },
  });
};
```

## Step 3: Update shared config files

### `src/shared/api/generated/` (스펙)

`API_ENDPOINTS`에는 항목을 추가하지 않는다 — `specClient`가 스펙 경로를 직접 받는다. 새 도메인의 경로가
`openapi.gen.ts`의 `paths`에 없으면 `pnpm codegen:fetch && pnpm codegen`으로 스펙을 갱신한다
(`docs/OPENAPI-CODEGEN.md` §5-1).

### `src/shared/config/error-code.ts`

Add `<ENTITY>_NOT_FOUND` to `SERVER_ERROR_CODE` with the code the BE sends when the entity doesn't
exist (the delete mutation above compares it). The code must already be in the spec's `ErrorCode`, or `pnpm type-check` fails —
deploy the BE first, then refresh the spec as above (`docs/OPENAPI-CODEGEN.md` §5-2).

### `src/shared/config/texts.ts`

Add under `messages`:

```typescript
// 해요체로 통일한다(texts.test.ts가 '~습니다'/'~습니까' 어미를 금지 정규식으로 검사한다).
info: {
  <entity>AlreadyDeleted: '이미 삭제된 <entity>라 화면을 갱신했어요.',
},
success: {
  <entity>Created: '<Entity>를 생성했어요.',
  <entity>Updated: '<Entity>를 수정했어요.',
  <entity>Deleted: '<Entity>를 삭제했어요.',
},
error: {
  <entity>CreateFailed: '<Entity> 생성에 실패했어요.',
  <entity>UpdateFailed: '<Entity> 수정에 실패했어요.',
  <entity>DeleteFailed: '<Entity> 삭제에 실패했어요.',
},
warning: {
  <entity>DeleteConfirm: '정말 이 <entity>를 삭제할까요? 삭제된 데이터는 복구할 수 없어요.',
},
```

삭제 성공 토스트(`<entity>Deleted`)는 확인창(`openConfirm`)을 거치는 영구 삭제일 때 넣는다 —
목록에서 사라져도 그 순간이 확인창 닫힘과 겹쳐 결과가 눈에 잘 안 들어온다(`texts-conventions`
skill "성공 토스트 표시 기준" 축 4, 선례 `postDeleted`·`commentDeleted`·`folderDeleted`). 확인창
없이 그 자리에서 바뀌고 다시 누르면 돌아가는 가벼운 제거(좋아요 취소·최근 검색어 삭제 등)는
토스트를 뺀다.

## Step 4: Remind the user

After creating these files, tell the user:

1. The TODO fields in the schema file need to be filled in with actual entity fields
2. Add a route constant to `src/shared/config/route-paths.ts`
3. Register the route in `src/app/routes/AppRoutes.tsx` with
   `handle: { screenName: … } satisfies RouteHandle` (the browser tab title, different from every other screen)
   - Add the path to `PAGE_A11Y_ROUTES` in `src/test/page-a11y-routes.ts` and a case that opens the
     screen to `PAGE_CASES` in `e2e/page-a11y.cases.ts` — without the title or the path
     `src/app/routes/page-coverage.test.ts` fails, and without the case `pnpm type-check` fails
     (`docs/FE-ARCHITECTURE.md` §22)
   - Also add the path to `APP_ROUTES` (or `APP_ROUTE_PATTERNS` for dynamic segments) in
     `infra/cloudfront-functions/spa-fallback.js` (`deploy.yml` publishes the Function after merge,
     `docs/DEPLOY.md` "CloudFront Function") — otherwise
     `src/app/routes/cloudfront-functions.test.ts` fails and production answers the new route
     with a 404 status
4. Add each new mutation to the table in `src/test/mutation-outcome-unknown.test.tsx` (FE-ARCHITECTURE §28)
5. Create the first feature with `/new-feature $ARGUMENTS <feature-name>`
