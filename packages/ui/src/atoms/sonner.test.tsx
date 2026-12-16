import { describe, it, expect, afterEach } from 'vitest';
import { act, screen } from '@testing-library/react';
import { renderWithUiTexts } from '#test/render';
import { Toaster } from '@baechan/ui/atoms/sonner';
import { toast } from '@baechan/ui/lib/toast/toast';

describe('Toaster의 이름', () => {
  afterEach(() => {
    act(() => {
      toast.dismiss();
    });
  });

  it('토스트 영역과 닫기 버튼을 문구 묶음의 글로 읽는다', async () => {
    renderWithUiTexts(<Toaster />);

    act(() => {
      toast.success('저장했어요.');
    });

    // sonner가 이름 뒤에 단축키("alt+T")를 붙인다
    expect(await screen.findByRole('region', { name: /^알림/ })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: '닫기' })).toBeInTheDocument();
  });
});
