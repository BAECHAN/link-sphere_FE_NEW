// `node scripts/check-build-env.js`
//
// deploy.yml "Build" 스텝이 빌드 직전에 실행한다. src/vite-env.d.ts에서 필수로 선언한 환경 변수가 비어 있으면
// 배포를 멈춘다. 이 검사가 없으면 Secret이 빠져도 배포가 성공하고 푸시 알림만 조용히 꺼진다(fcm.ts·firebase.ts는
// 콘솔에만 남긴다). 값이 맞는지는 알 수 없고, 있는지만 본다.
//
// `pnpm build`에 넣지 않은 이유: Lighthouse CI는 Firebase 값 없이 빌드하고, 로컬은 값을 .env에 두는데 이 스크립트는
// 프로세스 환경 변수만 본다.
import fs from 'node:fs';
import { findEmptyNames, readRequiredNames } from './lib/build-env.js';

const DECLARATION = new URL('../src/vite-env.d.ts', import.meta.url);

const names = readRequiredNames(fs.readFileSync(DECLARATION, 'utf8'));
const empty = findEmptyNames(names, process.env);

// 이름만 출력한다 - 값은 로그에 남기지 않는다
if (empty.length > 0) {
  console.error(
    `::error::배포에 필요한 환경 변수가 비어 있다: ${empty.join(', ')} - 같은 이름의 GitHub Secret을 채운 뒤 다시 배포한다(docs/DEPLOY.md "환경 변수 및 Secrets 설정")`
  );
  process.exit(1);
}

console.log(`[check-build-env] 필수 환경 변수 ${names.length}개 확인`);
