/// <reference types="vite/client" />

// 아래에 선언하지 않은 import.meta.env 이름을 쓰면 타입 오류가 난다(https://vite.dev/guide/env-and-mode)
interface ViteTypeOptions {
  strictImportMetaEnv: unknown;
}

// `?`가 없으면 운영 배포에 꼭 필요한 값이다 - 비어 있으면 배포가 멈춘다(scripts/check-build-env.js). 없어도 되는 값에만
// `?`를 붙인다. VITE_API_BASE_URL은 운영에서 일부러 넣지 않는다(api.ts가 '/api'를 쓴다)
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_FIREBASE_API_KEY: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN: string;
  readonly VITE_FIREBASE_PROJECT_ID: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID: string;
  readonly VITE_FIREBASE_APP_ID: string;
  readonly VITE_FIREBASE_VAPID_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** vite.config.ts의 define으로 번들에 박히는 빌드 식별자. 커밋마다 결정론적인 값만 담는다. */
declare const __BUILD_INFO__: { sha: string; ref: string; mode: string };

declare module '*.svg' {
  import type { FunctionComponent, SVGProps } from 'react';
  export const ReactComponent: FunctionComponent<SVGProps<SVGSVGElement>>;
  const src: string;

  export default src;
}

declare module '*.svg?react' {
  import type { FunctionComponent, SVGProps } from 'react';
  const ReactComponent: FunctionComponent<SVGProps<SVGSVGElement>>;

  export default ReactComponent;
}
