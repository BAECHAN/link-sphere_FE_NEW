import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { UrlUtil } from '@/shared/utils/url.util';
import { useImageViewerStore } from '@/shared/ui/elements/dialog/image-viewer/imageViewer.store';
import { NavigationService } from '@/shared/lib/router/navigation';
import { RouterEvents } from '@/shared/lib/router/router-events';
import { hasOverlayEntry } from '@/shared/hooks/useBackClosableOverlay';
import { createBackClosableOverlayState } from '@/shared/config/back-closable-overlay';
import { TEXTS } from '@/shared/config/texts';
import { getTransformedImageUrl, isTransformableImageUrl } from '@/shared/image/supabaseImage';
import { TextUtil } from '@/shared/utils/text.util';

interface MarkdownContentProps {
  /** 그릴 글. 비어 있으면 아무것도 그리지 않는다 */
  content: string;
  /** 링크를 새 탭 대신 지금 탭에서 연다 */
  isMobile?: boolean;
  /** 지금 사이트의 글 상세 주소를 새 탭 대신 앱 안에서 연다. 고치는 도중에 보는 폼 미리보기는 지금처럼 새 탭으로 둔다 */
  inAppPostLinks?: boolean;
  /** 감싸는 요소에 더할 클래스 */
  className?: string;
}

const URL_PATTERN = /(blob:https?:\/\/[^\s]+|https?:\/\/[^\s]+)/g;
// 밑줄은 늘 보인다 - 다크에서 링크 색과 본문 색의 차이가 2.53:1이라 색만으로는 링크인지 알기 어렵다(WCAG 1.4.1, 기준 3:1)
const TEXT_LINK_CLASS =
  'text-fg-informative underline underline-offset-2 hover:text-fg-informative/80 transition-colors';
// 빠진 확장자의 이미지는 링크로 보인다. 새로 올린 이미지는 모두 webp 주소다. 나머지 확장자는 전에 올린 이미지와 본문에 넣은 이미지 링크를 위해 둔다
const IMAGE_EXT_PATTERN = /\.(jpeg|jpg|gif|png|webp|avif|heic|heif|svg)(\?.*)?$/i;

function isImageUrl(url: string): boolean {
  // blob: URL은 낙관적으로 삽입한 임시 댓글이 업로드 전 이미지를 미리 보여줄 때만 등장한다
  // (아직 서버에 없는 파일이라 http(s) URL이 아님) - 서버 응답이 오면 실제 URL로 교체된다.
  return url.startsWith('blob:') || IMAGE_EXT_PATTERN.test(url);
}

/**
 * content 전체에서 이미지로 렌더링될 URL만 순서대로 뽑는다. 라이트박스에 "같은 댓글의 다른
 * 이미지들"을 함께 넘겨 이전/다음 네비게이션이 가능하게 하려면, 클릭 시점에 이 댓글에 이미지가
 * 총 몇 개인지 미리 알아야 한다. 닫힌 코드 블럭 안의 주소는 글자로만 보이므로 세지 않는다.
 */
function extractImageUrls(content: string): string[] {
  return TextUtil.splitCodeBlocks(content)
    .filter((segment) => !TextUtil.isClosedCodeBlock(segment))
    .flatMap((segment) => segment.match(URL_PATTERN) ?? [])
    .filter(isImageUrl);
}

/**
 * 첨부 이미지. Supabase 변환 주소가 실패하면 원본 주소로 한 번 더 받는다 - 이미지 변환은 공식
 * 문서상 Free 플랜에 없는 기능이라(지금은 동작한다, 2026-10-28 확인) 막혀도 이미지는 보이게 한다.
 * 변환을 타지 않는 주소(blob:·외부·svg)는 원본 그대로라 실패해도 바꿀 것이 없다.
 */
function AttachmentImage({ url, className }: { url: string; className: string }) {
  const [isTransformFailed, setIsTransformFailed] = useState(false);
  const [prevUrl, setPrevUrl] = useState(url);

  // 댓글을 고쳐 주소가 바뀌면 이전 주소의 실패를 들고 있지 않는다. effect가 아니라 렌더 중에
  // 리셋한다(https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes)
  if (url !== prevUrl) {
    setPrevUrl(url);
    setIsTransformFailed(false);
  }

  const transformedSrc = getTransformedImageUrl(url, { width: 800 });

  return (
    <img
      src={isTransformFailed ? url : transformedSrc}
      alt={TEXTS.ariaLabels.attachmentImage}
      className={className}
      onError={() => {
        if (transformedSrc !== url) {
          setIsTransformFailed(true);
        }
      }}
    />
  );
}

/**
 * 우리 글 주소를 앱 안에서 여는 링크. 보조키·가운데 클릭은 Link가 브라우저에 넘겨 새 탭으로 열린다. 지금 보는 글의
 * `#comment-…`면 같은 글 엔트리를 쌓지 않고 맨 위로 올리지도 않는다 - 그 댓글로의 스크롤은 CommentList가 맡는다
 * (docs/FE-ARCHITECTURE.md §25 "지금 보는 화면 안의 해시 이동")
 */
function InAppPostLink({ to, children }: { to: string; children: React.ReactNode }) {
  const location = useLocation();
  const isSamePost = to.split(/[?#]/)[0] === location.pathname;

  return (
    <Link
      to={to}
      replace={isSamePost}
      preventScrollReset={isSamePost}
      className={TEXT_LINK_CLASS}
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </Link>
  );
}

export function MarkdownContent({
  content,
  isMobile = false,
  inAppPostLinks = false,
  className,
}: MarkdownContentProps) {
  if (!content) {
    return null;
  }

  const imageUrls = extractImageUrls(content);

  return (
    <div className={cn('leading-relaxed break-all', className)}>
      {parseMarkdown(content, { isMobile, inAppPostLinks }, imageUrls)}
    </div>
  );
}

interface LinkOptions {
  isMobile: boolean;
  inAppPostLinks: boolean;
}

function renderInlineLinks(
  text: string,
  keyPrefix: string,
  linkOptions: LinkOptions,
  imageUrls: string[]
): React.ReactNode[] {
  const { isMobile, inAppPostLinks } = linkOptions;
  const parts = text.split(URL_PATTERN);
  const nodes: React.ReactNode[] = [];

  // 버튼 이름의 순번과 확대 창의 시작 위치를 맞춘다. 같은 주소가 두 번 있으면 첫 번째 자리를 쓴다
  function imageIndexOf(part: string) {
    return Math.max(imageUrls.indexOf(part), 0);
  }

  // renderInlineLinks는 훅을 쓸 수 없는 일반 함수라 히스토리 오버레이를
  // NavigationService로 직접 연다
  function openImageViewerFor(part: string) {
    const images = imageUrls.map((url, index) => ({
      src: url,
      alt: TEXTS.ariaLabels.attachmentImageAt(index + 1),
    }));

    useImageViewerStore.getState().setImages(images, imageIndexOf(part));

    // 확대 창 코드는 늦게 와서(RootLayout의 lazy) 창이 덮기 전에 또 누를 수 있다. 칸을 두 개 쌓으면 두 번 닫아야 한다
    if (hasOverlayEntry(RouterEvents.getLocation(), 'imageViewerOpen')) {
      return;
    }

    NavigationService.navigate(`${window.location.pathname}${window.location.search}`, {
      state: createBackClosableOverlayState('imageViewerOpen'),
      preventScrollReset: true,
    });
  }

  parts.forEach((part, i) => {
    if (!part) {
      return;
    }

    if (/^(blob:https?:\/\/[^\s]+|https?:\/\/[^\s]+)$/.test(part)) {
      if (isImageUrl(part)) {
        // AttachmentImage가 width만 넘겨 height=width(=800), resize=cover가 되므로 Supabase
        // 변환을 타는 이미지는 응답이 항상 정사각으로 잘려 온다 - 로드 전에 그 자리를 미리 잡아두면
        // 아래 댓글이 밀리지 않는다(2026-09-14 직접 측정 + Supabase 공식 문서의 cover 정의,
        // docs/plans/2026-09-14-*.md 참고). 변환이 실패해 원본으로 바뀌어도 자리는 그대로다.
        // blob:(작성 중 미리보기)과 외부 이미지는 원본을 그대로 쓰므로 비율을 알 수 없어 기존
        // 렌더링을 유지한다.
        const hasReservedSquare = isTransformableImageUrl(part);

        nodes.push(
          <button
            key={`${keyPrefix}-${i}`}
            type="button"
            onClick={() => openImageViewerFor(part)}
            className="block"
            aria-label={TEXTS.ariaLabels.imageZoomAt(imageIndexOf(part) + 1)}
          >
            {hasReservedSquare ? (
              <span className="my-2 flex aspect-square w-60 max-w-full items-center justify-center overflow-hidden rounded-md bg-bg-neutral-muted">
                <AttachmentImage url={part} className="max-h-full max-w-full object-contain" />
              </span>
            ) : (
              <AttachmentImage
                url={part}
                className="max-w-full max-h-60 rounded-md my-2 object-contain"
              />
            )}
          </button>
        );
      } else {
        const inAppPath = inAppPostLinks ? UrlUtil.toInAppPostPath(part) : null;

        nodes.push(
          inAppPath ? (
            <InAppPostLink key={`${keyPrefix}-${i}`} to={inAppPath}>
              {part}
            </InAppPostLink>
          ) : (
            <a
              key={`${keyPrefix}-${i}`}
              href={part}
              target={isMobile ? '_self' : '_blank'}
              rel={!isMobile ? 'noopener noreferrer' : undefined}
              className={TEXT_LINK_CLASS}
              onClick={(e) => e.stopPropagation()}
            >
              {part}
            </a>
          )
        );
      }
    } else {
      nodes.push(<React.Fragment key={`${keyPrefix}-${i}`}>{part}</React.Fragment>);
    }
  });

  return nodes;
}

function parseMarkdown(
  text: string,
  linkOptions: LinkOptions,
  imageUrls: string[]
): React.ReactNode[] {
  if (!text) {
    return [];
  }

  const elements: React.ReactNode[] = [];

  TextUtil.splitCodeBlocks(text).forEach((segment, segIndex) => {
    if (TextUtil.isClosedCodeBlock(segment)) {
      const inner = segment.slice(3, -3);
      const newlineIdx = inner.indexOf('\n');
      // 첫 줄이 언어 힌트(```js 등)이면 제거
      const code = newlineIdx !== -1 ? inner.slice(newlineIdx + 1) : inner;

      elements.push(
        <pre
          key={`seg-${segIndex}`}
          className="bg-bg-neutral-muted rounded-md p-3 my-2 text-xs overflow-x-auto font-mono whitespace-pre"
        >
          <code>{code}</code>
        </pre>
      );

      return;
    }

    // 줄 단위로 헤딩 / 일반 텍스트 처리 (개행: LF, CRLF, CR 모두 처리)
    segment.split(/\r\n|\r|\n/).forEach((line, lineIndex) => {
      const key = `${segIndex}-${lineIndex}`;

      if (line.startsWith('#### ')) {
        elements.push(
          // eslint-disable-next-line custom-tailwind/no-raw-title -- 마크다운 렌더링 헤딩, 의도적으로 압축된 크기(역할 토큰과 무관)
          <h4 key={key} className="text-sm font-bold mt-1">
            {renderInlineLinks(line.slice(5), key, linkOptions, imageUrls)}
          </h4>
        );
      } else if (line.startsWith('### ')) {
        elements.push(
          // eslint-disable-next-line custom-tailwind/no-raw-title -- 마크다운 렌더링 헤딩, 의도적으로 압축된 크기(역할 토큰과 무관)
          <h3 key={key} className="text-sm font-semibold mt-1">
            {renderInlineLinks(line.slice(4), key, linkOptions, imageUrls)}
          </h3>
        );
      } else if (line.startsWith('## ')) {
        elements.push(
          // eslint-disable-next-line custom-tailwind/no-raw-title -- 마크다운 렌더링 헤딩, 의도적으로 압축된 크기(역할 토큰과 무관)
          <h2 key={key} className="text-base font-bold mt-1">
            {renderInlineLinks(line.slice(3), key, linkOptions, imageUrls)}
          </h2>
        );
      } else if (line.startsWith('# ')) {
        elements.push(
          // eslint-disable-next-line custom-tailwind/no-raw-title -- 마크다운 렌더링 헤딩, 의도적으로 압축된 크기(역할 토큰과 무관)
          <h1 key={key} className="text-base font-bold mt-1">
            {renderInlineLinks(line.slice(2), key, linkOptions, imageUrls)}
          </h1>
        );
      } else if (line === '') {
        elements.push(<br key={key} />);
      } else {
        elements.push(
          <span key={key} className="block">
            {renderInlineLinks(line, key, linkOptions, imageUrls)}
          </span>
        );
      }
    });
  });

  return elements;
}
