import { forwardRef, Fragment } from 'react';

import { splitSentences } from '@baechan/ui/lib/text/sentence';

export interface SentenceTextProps extends Omit<
  React.ComponentPropsWithoutRef<'span'>,
  'children'
> {
  /** 문장 단위로 줄을 바꿀 글이에요. 한글 바로 뒤의 마침표·물음표·느낌표를 문장 끝으로 봐요. */
  children: string;
}

// 문장 하나를 inline-block 조각으로 감싼다. 조각은 남은 자리에 통째로 안 들어가면 조각째 다음 줄로 가고, 한 줄보다 길면 조각
// 안에서 접힌다. 그래서 좁을 때만 문장 앞에서 줄이 바뀐다(실측과 고른 이유: docs/plans/2026-12-20-sentence-wrap-unify.md).
// 브라우저는 조각 안의 앞뒤 공백을 지운다. 문장 사이 공백과 글의 앞뒤 공백을 조각 밖에 따로 그려야 옆 문장·옆 링크와 붙지 않는다.
// 색·글자 크기는 정하지 않고 놓인 자리의 것을 그대로 쓴다.
/** 여러 문장으로 된 글을 좁을 때만 문장 앞에서 줄이 바뀌게 그려요. */
export const SentenceText = forwardRef<HTMLSpanElement, SentenceTextProps>(
  ({ children, className, ...props }, ref) => {
    // 빈 글과 문장 끝이 아닌 자리의 빈 줄은 빈 조각이 된다. 그릴 것이 없어 뺀다
    const sentences = splitSentences(children.trim()).filter((sentence) => sentence !== '');

    return (
      <span ref={ref} className={className} {...props}>
        {/^\s/.test(children) && ' '}
        {sentences.map((sentence, index) => (
          // 같은 문장이 두 번 나올 수 있어 순서를 키로 쓴다. 조각은 자리를 바꾸지 않는다
          <Fragment key={index}>
            {index > 0 && ' '}
            <span className="inline-block">{sentence}</span>
          </Fragment>
        ))}
        {sentences.length > 0 && /\s$/.test(children) && ' '}
      </span>
    );
  }
);
SentenceText.displayName = 'SentenceText';
