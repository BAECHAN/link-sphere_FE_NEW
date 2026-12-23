import type { DeepPartial } from 'react-hook-form';
import type { UpdatePost } from '@/entities/post/model/post.schema';

type InitialValues = Readonly<DeepPartial<UpdatePost>>;

/** 순서와 자료형(체크박스의 문자열 id, zod가 바꾼 숫자 id)을 빼고 같은 관심 분야를 골랐는지 본다 */
function hasSameCategories(a: InitialValues['categoryIds'], b: UpdatePost['categoryIds']): boolean {
  const idsOfA = new Set((a ?? []).map(String));
  const idsOfB = new Set((b ?? []).map(String));

  return idsOfA.size === idsOfB.size && [...idsOfA].every((id) => idsOfB.has(id));
}

export class PostUpdateUtil {
  /**
   * 수정 폼을 처음 채운 값과 달라진 칸만 고른다. 서버는 안 보낸 칸을 그대로 두므로, 화면을 열어 둔 사이 다른 기기나
   * AI 분석이 바꾼 칸을 옛값으로 덮지 않는다(docs/POST.md "수정").
   * 링크를 바꾸면 화면이 제목·관심 분야를 비우고 새로 받으므로, 처음 값과 같아도 세 칸을 함께 고른다.
   */
  static pickChangedFields(initial: InitialValues, current: UpdatePost): Partial<UpdatePost> {
    const isUrlChanged = current.url !== initial.url;

    return {
      ...(isUrlChanged && { url: current.url }),
      ...((isUrlChanged || current.title !== initial.title) && { title: current.title }),
      ...((isUrlChanged || !hasSameCategories(initial.categoryIds, current.categoryIds)) && {
        categoryIds: current.categoryIds,
      }),
      ...(current.memo !== initial.memo && { memo: current.memo }),
      ...(current.isPrivate !== initial.isPrivate && { isPrivate: current.isPrivate }),
    };
  }
}
