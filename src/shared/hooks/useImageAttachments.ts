import { useState, useEffect, useCallback, useRef, useLayoutEffect } from 'react';
import { toast } from '@baechan/ui/lib/toast/toast';
import { TEXTS } from '@/shared/config/texts';
import { getImageFileSizeError } from '@/shared/lib/image/resizeImage';
import { isAllowedImageType } from '@/shared/lib/image/imageFormat';
import {
  discardUploadedImages,
  type ImageRejectionReason,
  type ImageUploadState,
} from '@/shared/lib/upload/uploadImageAndGetUrl';
import { useImageUploadStates } from '@/shared/lib/upload/useImageUploadStates';

interface UseImageAttachmentsOptions {
  /** 총 허용 장수 */
  maxCount: number;
  /** 이미 차지하고 있는 슬롯 수 (수정 폼의 기존 이미지 등) - 매 렌더 현재값을 넘겨야 한다 */
  reservedCount?: number;
  /**
   * 첨부를 실은 저장 요청이 도는 중인가. 그동안 뺀 이미지는 서버에서 지우지 않는다 - 요청이 그 주소를 이미 실어 보냈을 수
   * 있다. 제출하면 첨부를 바로 비우는 폼은 넘기지 않아도 된다
   */
  isSaving?: boolean;
  /**
   * 사용자가 넣은 파일이 검증을 통과해 실제로 들어갔을 때 들어간 파일만 넘겨 호출되는 콜백. 형식·크기·개수에 걸려
   * 하나도 안 들어갔거나, 폼이 이미지를 되돌려 놓을 때는 부르지 않는다
   */
  onFilesAdded?: (files: File[]) => void;
}

/** 서버가 올릴 수 없다고 한 첫 번째 첨부. index는 이 훅의 images 기준이다 */
export interface RejectedImage {
  index: number;
  reason: ImageRejectionReason;
}

function toPreviewStatus(state: ImageUploadState): 'uploading' | 'rejected' | undefined {
  if (state === 'idle') {
    return undefined;
  }

  return state === 'uploading' ? 'uploading' : 'rejected';
}

function findRejectedImage(states: ImageUploadState[]): RejectedImage | null {
  for (const [index, reason] of states.entries()) {
    if (reason !== 'idle' && reason !== 'uploading') {
      return { index, reason };
    }
  }

  return null;
}

/**
 * 댓글 이미지 첨부 훅 (붙여넣기·파일 선택·드래그앤드롭 공통)
 * 세 경로 모두 addFiles()를 거치므로 개수·크기 검증이 한 곳에만 있다.
 */
export function useImageAttachments({
  maxCount,
  reservedCount = 0,
  isSaving = false,
  onFilesAdded,
}: UseImageAttachmentsOptions) {
  const [images, setImages] = useState<File[]>([]);
  const uploadStates = useImageUploadStates(images);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);
  const [isDraggingOverLocal, setIsDraggingOverLocal] = useState(false);
  const dragCounterRef = useRef(0);

  const [isPageDragActive, setIsPageDragActive] = useState(false);
  const pageDragCounterRef = useRef(0);

  // 폼 영역에 정확히 올려야만 반응하던 것과 별개로, 뷰포트 어디든 파일 드래그가 들어오는
  // 순간부터 드롭존을 미리 보여주기 위한 전역 감지 - 열린 폼(이 훅의 인스턴스)마다 독립적으로
  // 같은 window 이벤트를 구독하므로 별도 공유 스토어 없이도 전부 동시에 반응한다.
  useEffect(function pageWideDragDetectionEffect() {
    function isFileDrag(e: DragEvent) {
      return !!e.dataTransfer?.types.includes('Files');
    }
    function handleWindowDragEnter(e: DragEvent) {
      if (!isFileDrag(e)) {
        return;
      }

      pageDragCounterRef.current += 1;
      setIsPageDragActive(true);
    }
    function handleWindowDragLeave(e: DragEvent) {
      if (!isFileDrag(e)) {
        return;
      }

      pageDragCounterRef.current -= 1;

      if (pageDragCounterRef.current <= 0) {
        pageDragCounterRef.current = 0;
        setIsPageDragActive(false);
      }
    }
    function handleWindowDragOver(e: DragEvent) {
      // 브라우저 기본 동작(드롭 시 새 탭에서 파일 열기)을 막아야 폼 바깥에 놓아도 페이지가
      // 안 날아간다.
      if (isFileDrag(e)) {
        e.preventDefault();
      }
    }
    function handleWindowDrop() {
      pageDragCounterRef.current = 0;
      setIsPageDragActive(false);
    }
    window.addEventListener('dragenter', handleWindowDragEnter);
    window.addEventListener('dragleave', handleWindowDragLeave);
    window.addEventListener('dragover', handleWindowDragOver);
    window.addEventListener('drop', handleWindowDrop);

    return () => {
      window.removeEventListener('dragenter', handleWindowDragEnter);
      window.removeEventListener('dragleave', handleWindowDragLeave);
      window.removeEventListener('dragover', handleWindowDragOver);
      window.removeEventListener('drop', handleWindowDrop);
    };
  }, []);

  // latest-ref 패턴: 재렌더마다 최신 콜백 유지 → effect deps에 포함 불필요
  const onFilesAddedRef = useRef(onFilesAdded);

  // 렌더 중이 아니라 레이아웃 effect에서 갱신한다 - 렌더 중 ref 쓰기는 React 규칙 위반이고
  // (https://react.dev/reference/eslint-plugin-react-hooks/lints/refs), 공식 대안인
  // useEffectEvent는 React 19.2부터(https://react.dev/blog/2025/10/01/react-19-2)라 React 18인
  // 이 레포에선 쓸 수 없다. 레이아웃 effect는 일반 effect·이벤트보다 먼저 돌아
  // 읽는 쪽은 항상 최신 값을 본다
  useLayoutEffect(() => {
    onFilesAddedRef.current = onFilesAdded;
  });

  useEffect(
    function imagesToPreviewUrlsEffect() {
      if (images.length === 0) {
        setImagePreviewUrls([]);

        return;
      }

      const urls = images.map((file) => URL.createObjectURL(file));

      setImagePreviewUrls(urls);

      return () => {
        urls.forEach((url) => URL.revokeObjectURL(url));
      };
    },
    [images]
  );

  const acceptValidFiles = useCallback(
    (fileArray: File[], remainingSlots: number): void => {
      const accepted: File[] = [];
      const errors = new Set<string>();

      for (const file of fileArray) {
        // image/*가 아니라 허용 목록으로 본다 - bmp·tiff처럼 브라우저는 이미지로 보지만 BE·버킷이 받지
        // 않는 형식을 여기서 막아야 제출 뒤 "서버 오류"로 뭉개지지 않는다(config/image-format.ts).
        if (!isAllowedImageType(file.type)) {
          errors.add(TEXTS.validation.imageFileOnly);
          continue;
        }

        const sizeError = getImageFileSizeError(file);

        if (sizeError) {
          errors.add(sizeError);
          continue;
        }

        accepted.push(file);
      }

      errors.forEach((message) => toast.error(message));

      const toAdd = accepted.slice(0, remainingSlots);

      if (accepted.length > remainingSlots) {
        toast.error(TEXTS.validation.imageCountExceeded(maxCount));
      }

      if (toAdd.length === 0) {
        return;
      }

      setImages((prev) => [...prev, ...toAdd]);
      onFilesAddedRef.current?.(toAdd);
    },
    [maxCount]
  );

  const addFiles = useCallback(
    (files: File[] | FileList) => {
      const fileArray = Array.from(files);

      if (fileArray.length === 0) {
        return;
      }

      // 부수효과(toast)는 setState updater 밖에서 실행한다 - StrictMode가 updater를
      // 개발 모드에서 순수성 검증을 위해 두 번 호출하므로, updater 안에 toast를 두면
      // 실제로 두 번 뜬다.
      const remainingSlots = maxCount - reservedCount - images.length;

      if (remainingSlots <= 0) {
        toast.error(TEXTS.validation.imageCountExceeded(maxCount));

        return;
      }

      acceptValidFiles(fileArray, remainingSlots);
    },
    [maxCount, reservedCount, images.length, acceptValidFiles]
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      const items = e.clipboardData?.items;

      if (!items) {
        return;
      }

      const imageFiles: File[] = [];

      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();

          if (file) {
            imageFiles.push(file);
          }
        }
      }

      if (imageFiles.length === 0) {
        return;
      }

      e.preventDefault();
      addFiles(imageFiles);
    },
    [addFiles]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLElement>) => {
      e.preventDefault();
      dragCounterRef.current = 0;
      setIsDraggingOverLocal(false);

      // 이미지 타입 검증은 addFiles가 담당한다 - 여기서 걸러내면 이미지가 아닌 파일을
      // 드롭했을 때 아무 피드백 없이 조용히 무시된다.
      if (e.dataTransfer?.files) {
        addFiles(e.dataTransfer.files);
      }
    },
    [addFiles]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
  }, []);

  // dragenter/dragleave는 자식 요소를 넘나들 때마다 짝으로 발생하므로, 카운터로 세지 않으면
  // 자식 위를 지날 때마다 isDraggingOver가 깜빡인다.
  const handleDragEnter = useCallback((e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    dragCounterRef.current += 1;
    setIsDraggingOverLocal(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    dragCounterRef.current -= 1;

    if (dragCounterRef.current <= 0) {
      dragCounterRef.current = 0;
      setIsDraggingOverLocal(false);
    }
  }, []);

  const discardUploads = useCallback(
    (files: File[]) => {
      if (!isSaving) {
        discardUploadedImages(files);
      }
    },
    [isSaving]
  );

  const clearImage = useCallback(
    (index: number) => {
      discardUploads(images.filter((_, i) => i === index));
      setImages((prev) => prev.filter((_, i) => i !== index));
    },
    [discardUploads, images]
  );

  // 등록할 때 폼을 비운다 - 방금 보낸 요청이 쓰는 이미지라 서버에서 지우지 않는다
  const clearAllImages = useCallback(() => setImages([]), []);

  // 쓰던 글을 버릴 때(취소) 비운다 - 미리 올린 이미지를 서버에서도 지운다
  const discardAllImages = useCallback(() => {
    discardUploads(images);
    setImages([]);
  }, [discardUploads, images]);

  return {
    images,
    setImages,
    imagePreviewUrls,
    isDraggingOver: isDraggingOverLocal || isPageDragActive,
    addFiles,
    handlePaste,
    handleDrop,
    handleDragOver,
    handleDragEnter,
    handleDragLeave,
    clearImage,
    clearAllImages,
    discardAllImages,
    imageStatuses: uploadStates.map(toPreviewStatus),
    rejectedImage: findRejectedImage(uploadStates),
  };
}
