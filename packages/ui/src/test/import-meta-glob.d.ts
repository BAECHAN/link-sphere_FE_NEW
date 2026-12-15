// 계약 테스트(src/ApiContract.test.tsx)가 쓰는 import.meta.glob의 타입만 더한다. vite/client를 통째로 넣지 않는 이유는 그 안의
// import.meta.env까지 패키지 소스에서 타입이 통해, Vite가 아닌 프로젝트(Next.js)에서 깨지는 코드를 놓치기 때문이다
interface ImportMeta {
  readonly glob: import('vite/types/importGlob.d.ts').ImportGlobFunction;
}
