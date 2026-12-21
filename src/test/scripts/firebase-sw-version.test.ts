import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const { dependencies } = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8')) as {
  dependencies: Record<string, string>;
};
const serviceWorker = readFileSync(join(repoRoot, 'public/firebase-messaging-sw.js'), 'utf8');

describe('푸시 알림 서비스 워커의 Firebase 버전', () => {
  // 워커는 CDN 주소에 버전을 문자열로 적어 Dependabot이 올리지 못한다. 앱과 벌어지면 둘이 같은 IndexedDB를 다른 버전으로
  // 열고, 워커가 앱의 등록 방식(FID)을 모를 수 있다(2026-12-21, 앱 12.19.0·워커 11.0.0이었다).
  it('importScripts로 불러오는 파일이 모두 package.json의 firebase와 같은 버전이다', () => {
    const loaded = [
      ...serviceWorker.matchAll(/firebasejs\/([^/]+)\/(firebase-[a-z-]+-compat)\.js/g),
    ].map(([, version, file]) => ({ file, version }));

    expect(loaded).toEqual([
      { file: 'firebase-app-compat', version: dependencies.firebase },
      { file: 'firebase-messaging-compat', version: dependencies.firebase },
    ]);
  });
});
