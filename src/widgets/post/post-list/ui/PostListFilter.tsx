import { Button } from '@baechan/ui/atoms/button';
import { Card } from '@baechan/ui/atoms/card';
import { Switch } from '@baechan/ui/atoms/switch';
import { FilterChip } from '@baechan/ui/elements/FilterChip';
import { RotateCcw } from 'lucide-react';
import { usePostListFilter } from '@/widgets/post/post-list/hooks/usePostListFilter';
import { TEXTS } from '@/shared/config/texts';

export function PostListFilter() {
  const {
    categoryOptionList,
    selectedCategories,
    toggleCategoryTagInSearch,
    isClickedBookmark,
    isClickedLiked,
    isClickedMyPosts,
    isClickedPrivate,
    handleToggleFilter,
    hideBots,
    handleToggleHideBots,
    appliedCount,
    handleClearSearch,
  } = usePostListFilter();

  return (
    <Card className="gap-2 md:gap-3 p-4 rounded-2xl hover:shadow-s3 transition-shadow">
      <div
        role="group"
        aria-label={TEXTS.ariaLabels.postCategoryFilters}
        className="flex flex-wrap gap-between-chips"
      >
        {categoryOptionList.map((category) => {
          const isSelected = selectedCategories.has(category.label);

          return (
            <FilterChip
              key={category.value}
              id={`category-${category.value}`}
              name={category.value}
              label={`@${category.label}`}
              isActive={isSelected}
              activeClassName="bg-bg-brand-solid text-fg-on-brand-solid"
              onClick={() => toggleCategoryTagInSearch(category)}
            />
          );
        })}
      </div>

      <div
        role="group"
        aria-label={TEXTS.ariaLabels.postScopeFilters}
        className="flex flex-wrap gap-between-chips"
      >
        <FilterChip
          label={TEXTS.buttons.bookmarkOnly}
          isActive={isClickedBookmark}
          activeClassName="bg-bg-warning-solid text-fg-on-warning-solid"
          onClick={() => handleToggleFilter('isBookmarked')}
        />

        <FilterChip
          label={TEXTS.buttons.likedOnly}
          isActive={isClickedLiked}
          activeClassName="bg-bg-critical-solid text-fg-on-critical-solid"
          onClick={() => handleToggleFilter('isLiked')}
        />

        <FilterChip
          label={TEXTS.buttons.myPosts}
          isActive={isClickedMyPosts}
          activeClassName="bg-bg-informative-solid text-fg-on-informative-solid"
          onClick={() => handleToggleFilter('isMyPosts')}
        />

        <FilterChip
          label={TEXTS.buttons.privateOnly}
          isActive={isClickedPrivate}
          activeClassName="bg-category text-category-foreground"
          onClick={() => handleToggleFilter('isPrivate')}
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        {/* 칩이 아니라 별도 스위치 - 나머지 필터(URL)와 달리 기기별 개인 설정이라
            localStorage(useHideBotsStore)에 영속화한다. 기본 OFF(봇 글 보임).
            초기화 대상이 아니라서(위 appliedCount 계산에서 제외) 오른쪽 카운트+
            초기화 묶음과는 분리해 행의 왼쪽 끝에 둔다. 터치 타깃은 FilterChip과
            같은 28px로 통일(2026-09-06), 텍스트 크기도 옆 "조건 N개 적용 중"과
            맞춰 text-xs로 통일(기존 text-sm은 이 카드에서 유일하게 튀어 보였음). */}
        <label
          htmlFor="hide-bots-switch"
          className="inline-flex items-center gap-2 min-h-7 cursor-pointer select-none text-xs text-fg-neutral-muted"
        >
          <span>{TEXTS.buttons.hideBots}</span>
          <Switch id="hide-bots-switch" checked={hideBots} onCheckedChange={handleToggleHideBots} />
        </label>

        <div className="flex items-center gap-2">
          <span aria-live="polite" className="text-xs text-fg-neutral-muted">
            {appliedCount > 0 ? TEXTS.post.search.appliedCount(appliedCount) : ''}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClearSearch}
            className="h-8 px-2 text-xs text-fg-neutral-muted hover:text-fg-critical-contrast gap-1"
          >
            <RotateCcw className="h-3 w-3" />
            {TEXTS.buttons.reset}
          </Button>
        </div>
      </div>
    </Card>
  );
}
