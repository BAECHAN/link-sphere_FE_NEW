import type { ReactNode } from 'react';

/** 문서에서 여러 스토리를 나란히 놓고 견줄 때 쓴다. 폰 폭 두 칸이 나란히 놓이고, 좁으면 한 칸이 된다 */
export function StoryGallery({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 360px), 1fr))',
        gap: '8px 24px',
      }}
    >
      {children}
    </div>
  );
}

// 창이 열린 스토리는 iframe 안에서 스크롤을 막아, 그 위에서 휠을 굴리면 문서가 멈춘다. inert면 휠이 문서로 가고, Tab도 보이기만
// 하는 버튼을 건너뛴다. React 18의 타입에는 inert가 없고 true를 넘기면 속성이 빠져 빈 문자열을 펼쳐 넘긴다
const INERT = { inert: '' };

interface StoryFigureProps {
  /** 그림 위에 적는 이름 */
  name: string;
  /** 어디서 나오는 화면인지 */
  description: string;
  /** `<Canvas of={…} />` */
  children: ReactNode;
}

/** 이름과 설명을 단 보기 전용 스토리 하나 */
export function StoryFigure({ name, description, children }: StoryFigureProps) {
  return (
    // 글자 크기는 문서 본문과 같게 한다. 적지 않으면 브라우저 기본값으로 본문보다 커진다
    <figure style={{ margin: 0, fontSize: '14px', lineHeight: '24px' }}>
      <figcaption>
        <strong>{name}</strong>
        <br />
        {description}
      </figcaption>
      <div {...INERT}>{children}</div>
    </figure>
  );
}
