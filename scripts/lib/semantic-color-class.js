// 의미 색 토큰의 대표 클래스를 만든다. 토큰 표(scripts/generate-token-docs.js)와 AI가 읽을 글의 색 이름 목록(scripts/lib/ui-docs.js)이
// 같은 이름을 적게 한 곳에 둔다.

// 의미 색 이름의 첫 마디(종류)마다 대표 클래스 접두사. 종류는 2026-11-27 게이트 3의 fg·bg·stroke다
const CLASS_PREFIX_BY_KIND = { fg: 'text-', bg: 'bg-', stroke: 'border-' };

export function toSemanticColorClass(token) {
  const kind = token.name.split('-')[0];

  if (!(kind in CLASS_PREFIX_BY_KIND)) {
    throw new Error(
      `의미 색 ${token.id}의 종류(${kind})에 대표 클래스가 없다. scripts/lib/semantic-color-class.js의 CLASS_PREFIX_BY_KIND에 더한다.`
    );
  }

  return `${CLASS_PREFIX_BY_KIND[kind]}${token.name}`;
}
