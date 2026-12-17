import { StrictMode } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { toast } from '@baechan/ui/lib/toast/toast';
import { useImageAttachments } from '@/shared/hooks/useImageAttachments';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { TEXTS } from '@/shared/config/texts';
import { startImageUpload } from '@/shared/lib/upload/uploadImageAndGetUrl';
import { useAuthStore } from '@/shared/store/auth.store';
import { imageFile, mockUploadApi, UPLOAD_SETTLE } from '@/test/image-upload';

/** File.size는 읽기 전용이라 실제 큰 버퍼를 만들지 않고 원하는 크기로 흉내낸다 */
function fakeFile(name: string, sizeInBytes = 1024): File {
  const file = new File([], name, { type: 'image/png' });

  Object.defineProperty(file, 'size', { value: sizeInBytes });

  return file;
}

const MB = 1024 * 1024;

describe('useImageAttachments', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('5장 초과 시 남은 슬롯만큼만 추가하고 초과 토스트를 띄운다', async () => {
    const errorSpy = vi.spyOn(toast, 'error');
    const { result } = renderHook(() => useImageAttachments({ maxCount: 5 }));

    act(() => {
      result.current.addFiles([
        fakeFile('a.png'),
        fakeFile('b.png'),
        fakeFile('c.png'),
        fakeFile('d.png'),
        fakeFile('e.png'),
        fakeFile('f.png'),
      ]);
    });

    await waitFor(() => expect(result.current.images).toHaveLength(5));
    expect(errorSpy).toHaveBeenCalledWith(TEXTS.validation.imageCountExceeded(5));
  });

  it('슬롯이 이미 꽉 찼으면 추가로 넣지 않는다', async () => {
    const { result } = renderHook(() => useImageAttachments({ maxCount: 2 }));

    act(() => {
      result.current.addFiles([fakeFile('a.png'), fakeFile('b.png')]);
    });
    await waitFor(() => expect(result.current.images).toHaveLength(2));

    act(() => {
      result.current.addFiles([fakeFile('c.png')]);
    });

    expect(result.current.images.map((f) => f.name)).toEqual(['a.png', 'b.png']);
  });

  it('초과 크기 파일만 제외하고 정상 크기 파일은 추가한다', async () => {
    const errorSpy = vi.spyOn(toast, 'error');
    const { result } = renderHook(() => useImageAttachments({ maxCount: 5 }));

    act(() => {
      result.current.addFiles([fakeFile('ok.png', 1 * MB), fakeFile('big.png', 31 * MB)]);
    });

    await waitFor(() => expect(result.current.images.map((f) => f.name)).toEqual(['ok.png']));
    expect(errorSpy).toHaveBeenCalledWith(TEXTS.validation.imageTooLarge(30));
  });

  it('reservedCount만큼 남은 슬롯이 줄어든다', async () => {
    const { result } = renderHook(() => useImageAttachments({ maxCount: 5, reservedCount: 3 }));

    act(() => {
      result.current.addFiles([fakeFile('a.png'), fakeFile('b.png'), fakeFile('c.png')]);
    });

    await waitFor(() => expect(result.current.images).toHaveLength(2));
  });

  it('붙여넣기 경로도 addFiles와 동일하게 이미지만 추려 반영한다', async () => {
    const { result } = renderHook(() => useImageAttachments({ maxCount: 5 }));
    const file = fakeFile('pasted.png');
    const preventDefault = vi.fn();
    const clipboardEvent = {
      clipboardData: {
        items: [
          { type: 'image/png', getAsFile: () => file },
          { type: 'text/plain', getAsFile: () => null },
        ],
      },
      preventDefault,
    } as unknown as React.ClipboardEvent<HTMLTextAreaElement>;

    act(() => {
      result.current.handlePaste(clipboardEvent);
    });

    expect(preventDefault).toHaveBeenCalled();
    await waitFor(() => expect(result.current.images).toEqual([file]));
  });

  it('드래그앤드롭은 이미지가 아닌 파일이 섞여 있어도 이미지만 반영하고, 드래그 상태를 정리하고, 이미지 아닌 파일에는 에러 토스트를 띄운다', async () => {
    const errorSpy = vi.spyOn(toast, 'error');
    const { result } = renderHook(() => useImageAttachments({ maxCount: 5 }));
    const file = fakeFile('dropped.png');
    const nonImageFile = new File([], 'doc.pdf', { type: 'application/pdf' });
    const preventDefault = vi.fn();
    const dropEvent = {
      dataTransfer: { files: [file, nonImageFile] },
      preventDefault,
    } as unknown as React.DragEvent<HTMLElement>;

    act(() => {
      result.current.handleDrop(dropEvent);
    });

    expect(preventDefault).toHaveBeenCalled();
    expect(result.current.isDraggingOver).toBe(false);
    await waitFor(() => expect(result.current.images).toEqual([file]));
    expect(errorSpy).toHaveBeenCalledWith(TEXTS.validation.imageFileOnly);
  });

  it('드래그앤드롭으로 이미지가 아닌 파일만 놓으면 아무것도 추가하지 않고 에러 토스트를 띄운다', () => {
    const errorSpy = vi.spyOn(toast, 'error');
    const { result } = renderHook(() => useImageAttachments({ maxCount: 5 }));
    const nonImageFile = new File([], 'notes.txt', { type: 'text/plain' });
    const dropEvent = {
      dataTransfer: { files: [nonImageFile] },
      preventDefault: vi.fn(),
    } as unknown as React.DragEvent<HTMLElement>;

    act(() => {
      result.current.handleDrop(dropEvent);
    });

    expect(result.current.images).toEqual([]);
    expect(errorSpy).toHaveBeenCalledWith(TEXTS.validation.imageFileOnly);
  });

  it('파일 선택 경로로 이미지가 아닌 파일이 들어와도 addFiles가 걸러내고 에러 토스트를 띄운다', () => {
    // accept="image/*"는 OS 파일창의 힌트일 뿐 강제가 아니므로, addFiles 자체가 최종 방어선이다.
    const errorSpy = vi.spyOn(toast, 'error');
    const { result } = renderHook(() => useImageAttachments({ maxCount: 5 }));
    const nonImageFile = new File([], 'doc.pdf', { type: 'application/pdf' });

    act(() => {
      result.current.addFiles([nonImageFile]);
    });

    expect(result.current.images).toEqual([]);
    expect(errorSpy).toHaveBeenCalledWith(TEXTS.validation.imageFileOnly);
  });

  it('브라우저가 이미지로 보더라도 허용 목록 밖 형식(bmp)은 거부하고 형식 안내 토스트를 띄운다', () => {
    const errorSpy = vi.spyOn(toast, 'error');
    const { result } = renderHook(() => useImageAttachments({ maxCount: 5 }));
    const bmpFile = new File([], 'scan.bmp', { type: 'image/bmp' });

    act(() => {
      result.current.addFiles([bmpFile]);
    });

    expect(result.current.images).toEqual([]);
    expect(errorSpy).toHaveBeenCalledWith(TEXTS.validation.imageFileOnly);
  });

  // 댓글 폼이 실패 안내를 지우는 시점(#491 6번) - 검증에 걸려 아무것도 안 들어갔으면 안내가 남아야 한다
  it('파일이 실제로 들어갔을 때만 onFilesAdded를 부른다', async () => {
    const onFilesAdded = vi.fn();
    const { result } = renderHook(() => useImageAttachments({ maxCount: 1, onFilesAdded }));

    await act(async () => {
      result.current.addFiles([new File([], 'scan.bmp', { type: 'image/bmp' })]);
      result.current.addFiles([fakeFile('big.png', 31 * MB)]);
    });
    expect(onFilesAdded).not.toHaveBeenCalled();

    act(() => {
      result.current.addFiles([fakeFile('ok.png')]);
    });
    await waitFor(() => expect(result.current.images).toHaveLength(1));
    expect(onFilesAdded).toHaveBeenCalledTimes(1);

    // 슬롯이 꽉 차 넣지 못한 것도 들어간 게 아니다
    act(() => {
      result.current.addFiles([fakeFile('more.png')]);
    });
    expect(onFilesAdded).toHaveBeenCalledTimes(1);
  });

  it('SVG는 첨부되지 않고 올릴 수 있는 형식을 안내한다', async () => {
    const errorSpy = vi.spyOn(toast, 'error');
    const { result } = renderHook(() => useImageAttachments({ maxCount: 5 }));

    await act(async () => {
      result.current.addFiles([new File(['<svg/>'], 'diagram.svg', { type: 'image/svg+xml' })]);
    });

    expect(result.current.images).toHaveLength(0);
    expect(errorSpy).toHaveBeenCalledWith(TEXTS.validation.imageFileOnly);
    expect(TEXTS.validation.imageFileOnly).not.toContain('SVG');
  });

  it('StrictMode에서도 크기 초과 에러 토스트가 정확히 한 번만 뜬다 (setState updater 부수효과 회귀 방지)', () => {
    const errorSpy = vi.spyOn(toast, 'error');
    const { result } = renderHook(() => useImageAttachments({ maxCount: 5 }), {
      wrapper: StrictMode,
    });

    act(() => {
      result.current.addFiles([fakeFile('big.png', 31 * MB)]);
    });

    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalledWith(TEXTS.validation.imageTooLarge(30));
  });

  it('StrictMode에서도 개수 초과 에러 토스트가 정확히 한 번만 뜬다 (setState updater 부수효과 회귀 방지)', async () => {
    const errorSpy = vi.spyOn(toast, 'error');
    const { result } = renderHook(() => useImageAttachments({ maxCount: 2 }), {
      wrapper: StrictMode,
    });

    act(() => {
      result.current.addFiles([fakeFile('a.png'), fakeFile('b.png'), fakeFile('c.png')]);
    });

    await waitFor(() => expect(result.current.images).toHaveLength(2));
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalledWith(TEXTS.validation.imageCountExceeded(2));
  });

  /** window dragenter/dragleave는 실제 파일 드래그와 텍스트 드래그를 dataTransfer.types로 구분한다 */
  function dispatchWindowFileDragEvent(type: 'dragenter' | 'dragleave' | 'drop') {
    const event = new Event(type, { bubbles: true, cancelable: true });

    Object.defineProperty(event, 'dataTransfer', { value: { types: ['Files'] } });
    window.dispatchEvent(event);
  }

  it('폼 영역 밖 뷰포트 어디든 파일 드래그가 들어오면 isDraggingOver가 true가 되고, 벗어나면 false로 돌아온다', () => {
    const { result } = renderHook(() => useImageAttachments({ maxCount: 5 }));

    expect(result.current.isDraggingOver).toBe(false);

    act(() => {
      dispatchWindowFileDragEvent('dragenter');
    });
    expect(result.current.isDraggingOver).toBe(true);

    act(() => {
      dispatchWindowFileDragEvent('dragleave');
    });
    expect(result.current.isDraggingOver).toBe(false);
  });

  it('뷰포트 드래그 중 실제로 드롭이 발생하면 isDraggingOver가 false로 정리된다', () => {
    const { result } = renderHook(() => useImageAttachments({ maxCount: 5 }));

    act(() => {
      dispatchWindowFileDragEvent('dragenter');
    });
    expect(result.current.isDraggingOver).toBe(true);

    act(() => {
      dispatchWindowFileDragEvent('drop');
    });
    expect(result.current.isDraggingOver).toBe(false);
  });

  describe('미리 올린 이미지', () => {
    beforeEach(() => {
      useAuthStore.getState().setAuth('token');
    });

    function renderWithUploaded(names: string[], options: { isSaving?: boolean } = {}) {
      const { result } = renderHook(() =>
        useImageAttachments({
          maxCount: 5,
          ...options,
          onFilesAdded: (files) => files.forEach((file) => startImageUpload(file)),
        })
      );

      act(() => {
        result.current.addFiles(names.map(imageFile));
      });

      return result;
    }

    it('넣은 파일만 onFilesAdded로 넘기고, 올리는 중과 거절을 사진 순서대로 보인다', async () => {
      mockUploadApi({ rejected: { 'b.png': SERVER_ERROR_CODE.INVALID_IMAGE } });
      const result = renderWithUploaded(['a.png', 'b.png']);

      expect(result.current.imageStatuses).toEqual(['uploading', 'uploading']);
      expect(result.current.rejectedImage).toBeNull();

      await waitFor(
        () => expect(result.current.imageStatuses).toEqual([undefined, 'rejected']),
        UPLOAD_SETTLE
      );
      expect(result.current.rejectedImage).toEqual({ index: 1, reason: 'unsupportedType' });
    });

    it('빼면 그 이미지만 서버에서 지운다', async () => {
      const { remove } = mockUploadApi();
      const result = renderWithUploaded(['a.png', 'b.png']);

      act(() => result.current.clearImage(1));

      await waitFor(() => expect(remove).toHaveBeenCalledExactlyOnceWith('b.png'), UPLOAD_SETTLE);
      expect(result.current.images.map(({ name }) => name)).toEqual(['a.png']);
    });

    it('버리면 모두 지우고, 등록하려고 비우면 하나도 지우지 않는다', async () => {
      const { remove } = mockUploadApi();
      const registered = renderWithUploaded(['a.png']);
      const discarded = renderWithUploaded(['b.png', 'c.png']);

      act(() => {
        registered.current.clearAllImages();
        discarded.current.discardAllImages();
      });

      await waitFor(() => expect(remove).toHaveBeenCalledTimes(2), UPLOAD_SETTLE);
      expect(remove.mock.calls.flat()).toEqual(['b.png', 'c.png']);
      expect(registered.current.images).toEqual([]);
      expect(discarded.current.images).toEqual([]);
    });

    it('저장 요청이 도는 중이면 빼거나 버려도 서버에서 지우지 않는다', async () => {
      const { remove, complete } = mockUploadApi();
      const result = renderWithUploaded(['a.png', 'b.png'], { isSaving: true });

      act(() => result.current.clearImage(0));
      act(() => result.current.discardAllImages());

      await waitFor(() => expect(complete).toHaveBeenCalledTimes(2), UPLOAD_SETTLE);
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
      });
      expect(result.current.images).toEqual([]);
      expect(remove).not.toHaveBeenCalled();
    });
  });
});
