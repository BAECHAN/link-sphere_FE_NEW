import { describeCardShape, describeFooterAtBottom } from './post-card-shape.cases';

// 글 카드 모양(2026-12-31 사용자 결정, docs/plans/2026-12-31-post-card-shape.md). 여백·글자 크기는 jsdom이 계산하지 못한다.
describeCardShape({ fontSize: '18px', lineHeight: '24px', fontWeight: '700' });
describeFooterAtBottom();
