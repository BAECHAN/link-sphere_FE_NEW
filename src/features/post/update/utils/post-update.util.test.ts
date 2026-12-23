import { describe, it, expect } from 'vitest';
import type { UpdatePost } from '@/entities/post/model/post.schema';
import { PostUpdateUtil } from '@/features/post/update/utils/post-update.util';

const INITIAL: UpdatePost = {
  url: 'https://example.com/article',
  title: '처음 제목',
  memo: '처음 메모',
  // 체크박스가 문자열로 다뤄 폼을 채운 값은 문자열 id다(useUpdatePost의 resetFormWithFetchedPost)
  categoryIds: ['1', '2'] as unknown as number[],
  isPrivate: false,
};

// 제출값은 zod가 숫자로 바꾼 id다
const UNCHANGED: UpdatePost = { ...INITIAL, categoryIds: [1, 2] };

describe('PostUpdateUtil.pickChangedFields', () => {
  it('아무것도 안 바꿨으면 아무 칸도 고르지 않는다', () => {
    expect(PostUpdateUtil.pickChangedFields(INITIAL, UNCHANGED)).toEqual({});
  });

  it.each<{ field: string; change: Partial<UpdatePost> }>([
    { field: '제목', change: { title: '고친 제목' } },
    { field: '비운 제목', change: { title: '' } },
    { field: '메모', change: { memo: '고친 메모' } },
    { field: '비운 메모', change: { memo: '' } },
    { field: '관심 분야', change: { categoryIds: [1, 3] } },
    { field: '모두 지운 관심 분야', change: { categoryIds: [] } },
    { field: '공개 여부', change: { isPrivate: true } },
  ])('$field만 바꿨으면 그 칸만 고른다', ({ change }) => {
    expect(PostUpdateUtil.pickChangedFields(INITIAL, { ...UNCHANGED, ...change })).toEqual(change);
  });

  it('껐다 다시 켜 순서만 달라진 관심 분야는 바꾼 것으로 보지 않는다', () => {
    expect(
      PostUpdateUtil.pickChangedFields(INITIAL, { ...UNCHANGED, categoryIds: [2, 1] })
    ).toEqual({});
  });

  it('링크를 바꾸면 처음과 같은 제목·관심 분야도 함께 고르고, 메모·공개 여부는 고르지 않는다', () => {
    const url = 'https://example.com/another';

    expect(PostUpdateUtil.pickChangedFields(INITIAL, { ...UNCHANGED, url })).toEqual({
      url,
      title: INITIAL.title,
      categoryIds: [1, 2],
    });
  });
});
