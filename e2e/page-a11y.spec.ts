import { describePageA11y } from './page-a11y.cases';

// 모든 화면을 데스크톱 크기로 열어 접근성 문제를 찾는다. 화면 표와 검사는 page-a11y.cases.ts, Pixel 5 쪽은
// page-a11y.mobile.spec.ts
describePageA11y('desktop');
