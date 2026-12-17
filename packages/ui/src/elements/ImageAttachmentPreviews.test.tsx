import { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

  // 누른 버튼이 이미지와 함께 사라지면 초점도 사라진다 - 이어서 뺄 수 있게 남은 버튼이 받는다
  describe('하나를 뺀 뒤의 초점', () => {
    function StatefulPreviews({ onRemoved }: { onRemoved?: () => void }) {
      const [urls, setUrls] = useState(['blob:a', 'blob:b', 'blob:c']);

      return (
        <>
          <ImageAttachmentPreviews
            previewUrls={urls}
            onRemove={(index) => {
              // 이 앱은 하나를 빼면 남은 이미지의 주소도 새로 만든다(useImageAttachments) - 남은 버튼도 모두 새로 그려진다
              setUrls((prev) => prev.filter((_, i) => i !== index).map((url) => `${url}-again`));
              onRemoved?.();
            }}
          />
          <input aria-label="other" />
        </>
      );
    }

    const removeButton = (order: number) =>
      screen.getByRole('button', { name: KO_UI_TEXTS.imageAttachmentField.removeAt(order) });

    it('같은 자리로 당겨 온 이미지의 빼기 버튼으로 간다', async () => {
      const user = userEvent.setup();

      renderWithUiTexts(<StatefulPreviews />);

      await user.click(removeButton(2));

      expect(removeButton(2)).toHaveFocus();
      expect(screen.getAllByRole('img')[1]).toHaveAttribute('src', 'blob:c-again');
    });

    it('마지막 이미지를 뺐으면 그 앞 이미지의 빼기 버튼으로 간다', async () => {
      const user = userEvent.setup();

      renderWithUiTexts(<StatefulPreviews />);

      await user.click(removeButton(3));

      expect(removeButton(2)).toHaveFocus();
    });

    it('쓰는 쪽이 초점을 다른 곳으로 옮겼으면 뺏지 않는다', async () => {
      const user = userEvent.setup();

      renderWithUiTexts(
        <StatefulPreviews
          onRemoved={() => screen.getByRole('textbox', { name: 'other' }).focus()}
        />
      );

      await user.click(removeButton(1));

      expect(screen.getByRole('textbox', { name: 'other' })).toHaveFocus();
    });
  });
});
