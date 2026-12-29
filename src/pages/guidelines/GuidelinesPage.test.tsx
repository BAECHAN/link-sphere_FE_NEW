import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GuidelinesPage } from '@/pages/guidelines/GuidelinesPage';
import { GUIDELINE_SECTIONS, GUIDELINES_INTRO } from '@/shared/config/guidelines';
import { TEXTS } from '@/shared/config/texts';
import { render, screen } from '@/test/utils';

// 시행일은 신고를 여는 날 채우는 값이라, 비었을 때와 채웠을 때를 모두 보려고 이 값만 바꿔 끼운다
const effectiveDate = vi.hoisted((): { value: string | null } => ({ value: null }));

vi.mock('@/shared/config/guidelines', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/config/guidelines')>()),
  get GUIDELINES_EFFECTIVE_DATE() {
    return effectiveDate.value;
  },
}));

const linkedContacts = GUIDELINE_SECTIONS.flatMap(({ contactGroups = [] }) =>
  contactGroups.flatMap(({ contacts }) => contacts.filter(({ href }) => href))
);

// 화면에 한 줄로 보여야 하는 글
const sectionTexts = GUIDELINE_SECTIONS.flatMap(({ items = [], contactGroups = [], paragraph }) => [
  ...items.map(({ name, body }) => (name ? `${name}: ${body}` : body)),
  ...contactGroups.map(
    ({ when, contacts }) => `${when}: ${contacts.map(({ label }) => label).join(', ')}`
  ),
  ...(paragraph ? [paragraph] : []),
]);

beforeEach(() => {
  effectiveDate.value = null;
});

describe('GuidelinesPage', () => {
  it('화면 제목과 첫 문단, 모든 절의 제목·글을 보여준다', () => {
    const { container } = render(<GuidelinesPage />);

    expect(
      screen.getByRole('heading', { name: TEXTS.guidelines.pageTitle, level: 1 })
    ).toBeInTheDocument();
    expect(container).toHaveTextContent(GUIDELINES_INTRO);

    for (const { title } of GUIDELINE_SECTIONS) {
      expect(screen.getByRole('heading', { name: title, level: 2 })).toBeInTheDocument();
    }

    for (const text of sectionTexts) {
      expect(container).toHaveTextContent(text);
    }
  });

  it('바깥 기관의 링크는 새 탭으로 열고, 연 화면이 이 탭을 다루지 못하게 한다', () => {
    render(<GuidelinesPage />);

    const links = screen.getAllByRole('link');

    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual(
      linkedContacts.map(({ label, href }) => [label, href])
    );

    for (const link of links) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('시행일이 정해지지 않았으면 그 줄이 없다', () => {
    render(<GuidelinesPage />);

    expect(screen.queryByText(/시행일/)).not.toBeInTheDocument();
  });

  it('시행일이 정해지면 날짜를 보여준다', () => {
    effectiveDate.value = '2027-01-05';
    render(<GuidelinesPage />);

    expect(screen.getByText('시행일: 2027년 1월 5일')).toBeInTheDocument();
  });
});
