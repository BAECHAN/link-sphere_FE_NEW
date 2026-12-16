import { describe, it, expect, vi } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { renderWithUiTexts } from '#test/render';
import { KO_UI_TEXTS } from '@baechan/ui/texts/ko-ui-texts';
import { ImageAttachmentPreviews } from '@baechan/ui/elements/ImageAttachmentPreviews';

describe('ImageAttachmentPreviews', () => {
  it('미리보기 이미지는 순번이 붙은 한국어 이름으로 읽힌다', () => {
    const { getByRole } = renderWithUiTexts(
      <ImageAttachmentPreviews
        previewUrls={['blob:https://link-sphere.app/a', 'blob:https://link-sphere.app/b']}
        onRemove={vi.fn()}
      />
    );

    expect(getByRole('img', { name: KO_UI_TEXTS.imageAttachmentField.imageAt(1) })).toHaveAttribute(
      'src',
      'blob:https://link-sphere.app/a'
    );
    expect(getByRole('img', { name: KO_UI_TEXTS.imageAttachmentField.imageAt(2) })).toHaveAttribute(
      'src',
      'blob:https://link-sphere.app/b'
    );
  });

  it('삭제 버튼 이름이 순번으로 구분되고, 누르면 그 이미지를 뺀다', () => {
    const onRemove = vi.fn();
    const { getByRole } = renderWithUiTexts(
      <ImageAttachmentPreviews
        previewUrls={['blob:https://link-sphere.app/a', 'blob:https://link-sphere.app/b']}
        onRemove={onRemove}
      />
    );

    fireEvent.click(getByRole('button', { name: KO_UI_TEXTS.imageAttachmentField.removeAt(2) }));

    expect(onRemove).toHaveBeenCalledWith(1);
    expect(
      getByRole('button', { name: KO_UI_TEXTS.imageAttachmentField.removeAt(1) })
    ).toBeInTheDocument();
  });

  it('상태를 넘긴 사진에만 올리는 중·올릴 수 없음 표시를 겹치고, 그 사진도 뺄 수 있다', () => {
    const onRemove = vi.fn();
    const { getByRole, getAllByRole } = renderWithUiTexts(
      <ImageAttachmentPreviews
        previewUrls={['blob:a', 'blob:b', 'blob:c']}
        statuses={[undefined, 'uploading', 'rejected']}
        onRemove={onRemove}
      />
    );

    expect(getAllByRole('status')).toHaveLength(1);
    expect(getByRole('status')).toHaveAccessibleName(
      KO_UI_TEXTS.imageAttachmentField.uploadingAt(2)
    );
    expect(
      getByRole('img', { name: KO_UI_TEXTS.imageAttachmentField.rejectedAt(3) })
    ).toBeInTheDocument();

    fireEvent.click(getByRole('button', { name: KO_UI_TEXTS.imageAttachmentField.removeAt(3) }));

    expect(onRemove).toHaveBeenCalledWith(2);
  });
});
