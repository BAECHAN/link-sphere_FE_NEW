import type { NextConfig } from 'next';

// 패키지를 변환하라는 설정(transpilePackages)을 적지 않는다 - @baechan/ui는 빌드된 포장본(dist)을 내놓는다. 이 앱이 설정
// 없이 빌드되는지가 포장본이 쓸 만한지의 증거다(docs/DESIGN-SYSTEM-PRINCIPLES.md §1.5 "예제 앱")
const nextConfig: NextConfig = {};

export default nextConfig;
