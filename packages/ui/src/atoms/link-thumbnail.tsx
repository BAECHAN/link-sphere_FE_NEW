import { ImageOff } from 'lucide-react';
import { forwardRef, useState } from 'react';
import { hasImageFailed, recordImageFailure } from '@baechan/ui/lib/image/failedImageCache';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { LINK_THUMBNAIL_RECIPE } from '@baechan/ui/recipes/link-thumbnail.recipe.gen';

interface LinkThumbnailProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'children'> {
  /** 이미지 주소예요. 없으면 아무것도 그리지 않아요. */
  src?: string | null;
  /** 화면 낭독기가 읽을 이미지 설명이에요. */
  alt: string;
  /** 16:9 자리를 잡는 맨 바깥 요소에 더할 클래스예요. */
  className?: string;
  /** 이미지에만 더할 클래스예요. 이미지를 받지 못해 안내 아이콘이 나온 동안에는 쓰이지 않아요. */
  imageClassName?: string;
  // LCP 후보(목록 첫 행 등)용이다. loading="eager" + fetchPriority="high"로 바뀐다
  /**
   * `true`면 브라우저가 이 이미지를 먼저 받아요. `false`면 화면에 가까워질 때 받아요.
   * @default false
   */
  priority?: boolean;
}

// 원본 사이트가 이미지를 내리거나 차단하면 브라우저 기본 깨진 아이콘 대신 자리는 그대로 두고 안내 아이콘만 보여준다 -
// 실패 시 영역 자체를 없애면(과거 동작) 아래 콘텐츠가 밀려 올라와 레이아웃 시프트가 생기고, 그 순간 마우스가 고정돼
// 있어도 커서 아래 있던 요소가 바뀌어 pointer/default가 반복 전환되는 문제가 있었다(2026-09-11, Playwright로 마우스 고정
// 좌표를 이미지 성공/실패 조건만 바꿔 재현 - 41개 지점 중 30개에서 전환 확인).
//
// 자리의 바탕과 안내 아이콘의 크기·색은 부품 토큰(link-thumbnail.tokens.json)의 LINK_THUMBNAIL_RECIPE가 갖는다. 여기에는
// 자리 기준(relative), 16:9 비율, 가로 폭, 넘치는 그림 자르기, 안내 아이콘 칸의 채우기와 가운데 맞춤, 그림의 채우기만 둔다
// (docs/DESIGN-SYSTEM.md §5 "부품 토큰").
/** 다른 사이트 링크의 대표 이미지를 16:9로 보여 줘요. 받지 못하면 자리는 두고 안내 아이콘을 그려요. */
const LinkThumbnail = forwardRef<HTMLDivElement, LinkThumbnailProps>(
  ({ src, alt, className, imageClassName, priority = false, ...props }, ref) => {
    const [hasError, setHasError] = useState(false);
    const [prevSrc, setPrevSrc] = useState(src);

    // src가 바뀌면(게시글 URL 수정 등) 이전 URL의 에러 상태를 들고 있지 않는다. effect가 아니라
    // 렌더 중에 리셋한다 - effect에서 하면 새 src를 폴백으로 한 번 더 그린다
    // (https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes)
    if (src !== prevSrc) {
      setPrevSrc(src);
      setHasError(false);
    }

    if (!src) {
      return null;
    }

    // 크롤링된 og:image가 http인 사이트가 있다 - https 페이지에서 그대로 쓰면 Mixed
    // Content 경고가 뜬다. 브라우저가 어차피 https로 자동 업그레이드해 로딩하므로 직접
    // 치환해도 동작은 동일하고 경고만 없어진다.
    const httpsSrc = src.replace(/^http:\/\//, 'https://');

    // 이번 세션에 이미 2회 실패한 URL은 <img>를 아예 만들지 않는다 - 만들면 실패 응답은
    // 캐시되지 않아 재마운트마다 진짜 요청이 나간다(failedImageCache.ts 상단 주석 참고)
    const showFallback = hasError || hasImageFailed(httpsSrc);

    return (
      <div
        ref={ref}
        className={cn(
          'relative aspect-video w-full overflow-hidden',
          LINK_THUMBNAIL_RECIPE.root.base,
          className
        )}
        {...props}
      >
        {showFallback ? (
          // 그림 대신 아이콘이 나와도 alt를 그대로 읽는다. alt가 비었으면 꾸밈이라 읽지 않는다
          <div
            className="flex h-full w-full items-center justify-center"
            {...(alt && { role: 'img', 'aria-label': alt })}
          >
            <ImageOff className={LINK_THUMBNAIL_RECIPE.icon.base} />
          </div>
        ) : (
          <img
            src={httpsSrc}
            alt={alt}
            className={cn('object-cover w-full h-full', imageClassName)}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            // 우리 도메인이 Referer로 노출되면 핫링크 차단으로 403을 주는 CDN이 있다(네이버
            // blogthumb 등). Referer를 아예 보내지 않으면 정상 응답한다.
            referrerPolicy="no-referrer"
            onError={() => {
              recordImageFailure(httpsSrc);
              // 캐시는 반응형이 아니다 - 지금 떠 있는 이 인스턴스를 폴백으로 바꾸려면
              // state 갱신이 함께 필요하다(이 줄을 지우면 실패해도 화면이 안 바뀐다)
              setHasError(true);
            }}
          />
        )}
      </div>
    );
  }
);

LinkThumbnail.displayName = 'LinkThumbnail';

export { LinkThumbnail };
