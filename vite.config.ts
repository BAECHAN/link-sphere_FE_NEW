import { execSync } from 'child_process';
import react from '@vitejs/plugin-react';
import path from 'path';
import dayjs from 'dayjs';
import { defaultClientConditions, defineConfig, loadEnv } from 'vite';
import mkcert from 'vite-plugin-mkcert';
import { visualizer } from 'rollup-plugin-visualizer';
import { DEV_SERVER_PORT } from './dev-server.config';

// treeshake.moduleSideEffects가 "부작용 없음"으로 보는 범위 - 우리 앱 코드(src)뿐이다
const SRC_DIR = path.resolve(__dirname, 'src') + path.sep;

/** CI가 아니면 로컬 git에서 커밋 SHA를 읽는다. git이 없거나 실패하면 판단 보류값('unknown'). */
function readLocalGitSha(): string {
  try {
    return execSync('git rev-parse HEAD', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return 'unknown';
  }
}

export default defineConfig(({ mode }) => {
  // 현재 모드(mode)에 따라 .env 파일들을 로드
  const env = loadEnv(mode, process.cwd(), '');

  // 환경 변수의 기본값 설정
  const API_URL = env.VITE_API_BASE_URL;

  // 번들에 박히는 값 - 같은 커밋이면 항상 같아야 한다. builtAt·runNumber처럼 빌드마다
  // 달라지는 값을 여기 넣으면 무변경 재배포에도 entry 청크 해시가 바뀌어
  // useAppVersionCheck가 이를 새 배포로 오판해 열려 있는 모든 탭을 리로드시킨다.
  const bundledBuildInfo = {
    sha: process.env.GITHUB_SHA ?? readLocalGitSha(),
    ref: process.env.GITHUB_REF_NAME ?? 'local',
    mode,
  };

  // 서버(dist/version.json)에만 실리는 값 - "이 파일이 언제 배포됐나"라는 배포 시점 정보.
  const deployedBuildInfo = {
    ...bundledBuildInfo,
    runNumber: process.env.GITHUB_RUN_NUMBER ?? null,
    runId: process.env.GITHUB_RUN_ID ?? null,
    builtAt: dayjs().toISOString(),
  };

  return {
    plugins: [
      react(),
      // gzip 압축(vite-plugin-compression)은 2026-10-14 뺐다 - CloudFront가 응답을 직접 압축하므로
      // (기본 비헤이비어 Compress: true) 미리 만든 .gz는 한 번도 서빙되지 않고 업로드만 늘렸다
      mode === 'localhost' && mkcert(),
      // 번들 분석 리포트는 로컬 빌드에서만 만든다 - CI(GitHub Actions는 CI=true)에서 만들면
      // dist/stats.html이 그대로 배포돼 운영에서 누구나 열 수 있었다(2026-10-14 발견)
      !process.env.CI &&
        visualizer({
          open: false,
          filename: 'dist/stats.html',
          gzipSize: true,
          brotliSize: true,
        }),
      {
        name: 'emit-version-json',
        apply: 'build',
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'version.json',
            source: JSON.stringify(deployedBuildInfo, null, 2),
          });
        },
      },
    ],
    base: '/',
    build: {
      outDir: 'dist',
      // 최신 브라우저 타겟 설정 (레거시 코드 제거)
      target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
      // terser는 esbuild보다 빌드가 1~2초 느리지만 첫 로딩 JS가 brotli 3.9% 작다
      // (2026-11-16 직접 측정, docs/PERFORMANCE.md "vendor 청크 정리와 압축기")
      minify: 'terser',
      cssMinify: true,
      // 소스맵은 프로덕션에서는 비활성화 (보안 및 성능)
      sourcemap: false,
      // 압축된 크기 리포트 비활성화 (빌드 시간 단축)
      reportCompressedSize: false,
      // CSS 코드 분할 활성화
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          // 청크 네이밍 최적화
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
          assetFileNames: (assetInfo) => {
            if (/\.(woff2?|eot|ttf|otf)$/.test(assetInfo.name || '')) {
              return `assets/fonts/[name]-[hash][extname]`;
            }

            if (/\.(gif|jpe?g|png|svg|webp|avif)$/.test(assetInfo.name || '')) {
              return `assets/images/[name]-[hash][extname]`;
            }

            return `assets/[name]-[hash][extname]`;
          },
          manualChunks: (id) => {
            // node_modules 청크 분리
            if (id.includes('node_modules')) {
              // React 코어
              if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) {
                return 'react-vendor';
              }

              // React Router
              if (/[\\/]node_modules[\\/]react-router/.test(id)) {
                return 'router-vendor';
              }

              // React Query
              if (/[\\/]node_modules[\\/]@tanstack[\\/]react-query/.test(id)) {
                return 'query-vendor';
              }

              // zod를 react-hook-form과 따로 둔 청크. 2026-09-26 빌드에서 zod가 비로그인 /post
              // 방문자에게도 modulepreload돼, 한 청크로 묶여 있던 폼 라이브러리까지 함께 받던
              // 것을 갈랐다(docs/plans/2026-09-25-lighthouse-perf.md). 정정(2026-10-28): 당시
              // 이유로 적은 "entities 응답 스키마 검증"은 없었고, common.type.ts의 안 쓰는
              // 스키마 하나가 zod를 첫 로딩 청크로 끌어오고 있었다 - 그 스키마를 지운 뒤로는
              // 폼 훅만 zod를 쓴다. 다시 합칠 이득은 재 보지 않아 분리는 그대로 둔다
              // (docs/PERFORMANCE.md "첫 로딩 JS").
              if (/[\\/]node_modules[\\/]zod[\\/]/.test(id)) {
                return 'zod-vendor';
              }

              // Form 관련 라이브러리
              if (/[\\/]node_modules[\\/](react-hook-form|@hookform)[\\/]/.test(id)) {
                return 'form-vendor';
              }

              // 유틸리티
              if (/[\\/]node_modules[\\/](dayjs|zustand)[\\/]/.test(id)) {
                return 'util-vendor';
              }

              // Firebase(FCM) - 로그인 상태에서만 동적 import되므로(fcm.ts,
              // useFcmForegroundMessage.ts) 항상 정적으로 쓰이는 나머지 vendor와
              // 같은 청크에 묶이면 비로그인 방문자도 통째로 받게 된다. 별도 청크로
              // 분리해야 실제로 지연 로딩된다(실측: 분리 전에는 vendor 413KB에 그대로
              // 포함, docs/plans/2026-09-25-lighthouse-perf.md 참고).
              if (/[\\/]node_modules[\\/]@?firebase/.test(id)) {
                return 'firebase-vendor';
              }

              // idb는 firebase만 쓴다 - 아래 vendor에 두면 비로그인 방문자도 받는다.
              if (/[\\/]node_modules[\\/]idb[\\/]/.test(id)) {
                return 'firebase-vendor';
              }

              // 진입 청크의 앱 모듈이 쓰지 않는 패키지 - 이름을 붙이지 않고 Rollup에 맡겨, 쓰는 페이지·컴포넌트
              // 청크와 함께 받게 한다. vendor에 두면 첫 로딩에 실린다(2026-11-16 직접 측정, 첫 로딩 JS brotli
              // -15.9KB, docs/PERFORMANCE.md "vendor 청크 정리와 압축기"). react-zoom-pan-pinch는 RootLayout이 lazy로
              // 받는 이미지 확대 창만 쓴다 - 여기서 빼지 않으면 lazy여도 vendor에 남는다.
              if (
                /[\\/]node_modules[\\/](@radix-ui[\\/]react-(select|switch|checkbox)|@tanstack[\\/](virtual-core|react-virtual)|react-zoom-pan-pinch)[\\/]/.test(
                  id
                )
              ) {
                return undefined;
              }

              // 나머지 node_modules는 별도 청크로
              return 'vendor';
            }
          },
        },
        treeshake: {
          moduleSideEffects: (id) => {
            // CSS 파일은 side effect가 있음
            if (id.includes('.css')) return true;

            // 우리 src만 부작용 없음으로 본다 - export를 하나도 안 쓰는 모듈을 통째로 빼서, 안 쓰는 다시 내보내기가
            // 무거운 의존성을 첫 로딩에 끌어오지 않게 한다. 이 규칙이 없으면 auth.keys.ts가 entities/account/@x/auth.ts를
            // 거쳐 account.schema.ts의 zod를 첫 로딩에 끌어온다(2026-11-13 직접 측정 gzip +13,190바이트, ci.yml zod 검사 실패).
            // 그래서 src에서 값을 안 쓰고 실행만 시키는 import는 운영 빌드에서 빠진다 - eslint.config.js가 막는다.
            // 패키지는 package.json의 sideEffects 선언을 따르고, 선언이 없으면 지우지 않는다(Vite·Rollup 기본). 2026-11-12까지는
            // 패키지도 부작용 없음으로 봐서 dayjs 로케일(date.util.ts의 import 'dayjs/locale/ko')이 운영 번들에서 빠졌다.
            return !id.startsWith(SRC_DIR);
          },
          propertyReadSideEffects: false,
          tryCatchDeoptimization: false,
        },
      },
    },
    optimizeDeps: {
      // 개발 모드에서도 최적화
      include: [
        'react',
        'react-dom',
        'react-router-dom',
        '@tanstack/react-query',
        'react-hook-form',
        '@hookform/resolvers',
        'zod',
        'zustand',
        'dayjs',
      ],
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
      // 공용 UI 패키지(@baechan/ui)를 포장본(packages/ui/dist)이 아니라 원본(packages/ui/src)으로 읽는다. 이 조건을 읽는
      // 도구의 목록은 docs/DESIGN-SYSTEM-PRINCIPLES.md §1.5 "원본과 포장본". 적으면 기본값이 바뀌어 기본 조건도 함께 적는다
      conditions: ['@baechan/source', ...defaultClientConditions],
    },
    define: {
      __BUILD_INFO__: JSON.stringify(bundledBuildInfo),
    },
    server: {
      // fs.deny는 적지 않는다 - 적으면 Vite 기본 차단 목록(.env, .env.*, 인증서, .git)과 합쳐지지 않고 통째로
      // 바뀐다. 2026-11-12까지 있던 deny: ['..']가 그렇게 /.env를 200으로 내줬다
      // (e2e/dev-server-file-access.spec.ts). 프로젝트 밖 파일은 기본값인 fs.strict가 막는다.
      port: DEV_SERVER_PORT,
      proxy: {
        // VITE_API_BASE_URL은 context-path /api까지 포함한 기준 주소다(예: https://linksphere.click/api,
        // 로컬 BE면 http://localhost:8080/api) - 운영 빌드 클라이언트·codegen:fetch와 같은 형식.
        // 그래서 요청 경로의 /api를 떼고 넘겨야 /api/api/...로 두 번 붙지 않는다.
        '/api': {
          target: API_URL,
          rewrite: (path) => path.replace(/^\/api/, ''),
          changeOrigin: true,
          secure: false,
          cookieDomainRewrite: { '*': '' },
          // 리프레시 쿠키가 __Host- 접두사라 브라우저는 Path=/일 때만 받는다 - Path를 지우면('')
          // 요청 경로 기준 /api/auth로 잡혀 쿠키 자체가 버려지고 새로고침마다 로그인이 풀린다.
          cookiePathRewrite: { '*': '/' },
        },
      },
    },
  };
});
