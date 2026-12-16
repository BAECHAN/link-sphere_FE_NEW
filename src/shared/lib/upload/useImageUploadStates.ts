import { useSyncExternalStore } from 'react';
import {
  getImageUploadState,
  subscribeImageUploadStates,
  type ImageUploadState,
} from '@/shared/lib/upload/uploadImageAndGetUrl';

/**
 * 파일마다 올리는 중인지·거절됐는지를 files와 같은 순서로 돌려준다.
 * getSnapshot은 바뀐 것이 없으면 같은 값을 돌려줘야 해서(https://react.dev/reference/react/useSyncExternalStore)
 * 매번 새로 생기는 배열 대신 이어 붙인 문자열로 비교한다.
 */
export function useImageUploadStates(files: File[]): ImageUploadState[] {
  const snapshot = useSyncExternalStore(subscribeImageUploadStates, () =>
    files.map(getImageUploadState).join()
  );

  return files.length === 0 ? [] : (snapshot.split(',') as ImageUploadState[]);
}
