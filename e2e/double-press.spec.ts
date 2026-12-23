import { describeDoublePress } from './double-press.cases';

// 보내는 버튼을 빠르게 두 번 누른다. 누를 곳의 표와 검사는 double-press.cases.ts, 표에서 빠뜨린 곳은
// src/test/submit-sites.test.ts가 찾는다
describeDoublePress();
