import { describePostRow } from './post-row.cases';

// 데스크톱 판은 post-row.spec.ts
describePostRow({
  fullHeight: 105,
  plainHeight: 105,
  thumbnail: { width: 72, height: 72 },
  buttonMin: 44,
  buttons: 'column',
  showsDescription: false,
});
