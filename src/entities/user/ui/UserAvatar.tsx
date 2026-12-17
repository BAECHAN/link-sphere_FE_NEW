import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@baechan/ui/atoms/avatar';
import { Button } from '@baechan/ui/atoms/button';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { getTransformedImageUrl } from '@/shared/lib/image/supabaseImage';
import { useImageViewer } from '@/shared/ui/elements/dialog/image-viewer/imageViewer.store';
import { TEXTS } from '@/shared/config/texts';

interface UserAvatarProps {
  image?: string | null;
  nickname?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  /** true면 클릭 시 원본 이미지를 전역 라이트박스로 확대해서 보여준다 */
  zoomable?: boolean;
}

const sizeClasses = {
  sm: 'h-6 w-6',
  md: 'h-8 w-8',
  lg: 'h-20 w-20',
};

// 실제 렌더 크기의 2배(고밀도 디스플레이 대응)로 변환 요청한다
const transformSizes = {
  sm: 48,
  md: 64,
  lg: 160,
};

// image가 null | undefined인 경우로 narrowing되는 타입 가드로 선언해, 이 조건을 통과한
// 뒤(zoom 가능 분기)에는 image가 string으로 좁혀진 채로 쓰일 수 있게 한다.
function isZoomUnavailable(
  zoomable: boolean,
  image: string | null | undefined,
  hasError: boolean
): image is null | undefined {
  return !zoomable || !image || hasError;
}

export function UserAvatar({
  image,
  nickname,
  size = 'md',
  className,
  zoomable = false,
}: UserAvatarProps) {
  const [hasError, setHasError] = useState(false);
  const [isTransformFailed, setIsTransformFailed] = useState(false);
  const { openImageViewer } = useImageViewer();
  const nicknameInitial = nickname?.[0]?.toUpperCase();

  const [prevImage, setPrevImage] = useState(image);

  // 아바타 URL이 바뀌면(업로드 미리보기 전환 등) 이전 URL의 에러 상태를 들고 있지 않는다.
  // effect가 아니라 렌더 중에 리셋한다 - effect에서 하면 새 URL을 폴백으로 한 번 더 그린다
  // (https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes)
  if (image !== prevImage) {
    setPrevImage(image);
    setHasError(false);
    setIsTransformFailed(false);
  }

  const showFallback = (!image || hasError) && nicknameInitial;
  const transformedSrc = getTransformedImageUrl(image, { width: transformSizes[size] });

  const avatar = (
    <Avatar className={cn('bg-bg-neutral-muted', sizeClasses[size], className)}>
      {image && !hasError && (
        <AvatarImage
          src={isTransformFailed ? image : transformedSrc}
          alt={nickname ?? ''}
          onLoadingStatusChange={(status) => {
            if (status !== 'error') {
              return;
            }

            // 변환 주소가 실패하면 원본으로 한 번 더 받는다 - Supabase 이미지 변환은 공식 문서상
            // Free 플랜에 없는 기능이라(지금은 동작한다, 2026-10-28 확인) 막혀도 사진은 보이게 한다
            if (!isTransformFailed && transformedSrc !== image) {
              setIsTransformFailed(true);

              return;
            }

            setHasError(true);
          }}
        />
      )}
      {showFallback && <AvatarFallback>{nicknameInitial}</AvatarFallback>}
    </Avatar>
  );

  // 확대할 원본이 없으면(이미지 없음/로드 실패) 버튼으로 감싸지 않는다
  if (isZoomUnavailable(zoomable, image, hasError)) {
    return avatar;
  }

  return (
    <Button
      type="button"
      variant="none"
      className="h-auto w-auto shrink-0 self-start rounded-full p-0"
      aria-label={TEXTS.ariaLabels.profileImageZoom}
      onClick={() => openImageViewer({ src: image, alt: nickname ?? '' })}
    >
      {avatar}
    </Button>
  );
}
