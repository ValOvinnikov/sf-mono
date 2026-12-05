import { AI_MARK_TEST_ID } from '@platform/constants/ai-mark';
import type { IWithClassName } from '@shinefold/config/types';

import { aiMarkVariants, type TAiMarkVariants } from './ai-mark-variants';

export type TAiMarkProps = IWithClassName & {
  size?: TAiMarkVariants['size'];
  tone?: TAiMarkVariants['tone'];
};

/** Marks an action that sends content to AI, or text AI wrote; it always sits beside a word that names it. */
export const AiMark = ({ size, tone, className }: TAiMarkProps) => {
  const { root, unlit, lit, spark } = aiMarkVariants({ size, tone });

  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden={true}
      data-testid={AI_MARK_TEST_ID}
      className={root({ class: className })}
    >
      <g transform="rotate(-45 6.5 17.5)">
        <path className={unlit()} d="M1 17.5h11a5.5 5.5 0 0 1-11 0z" />
        <path className={lit()} d="M1 17.5a5.5 5.5 0 0 1 11 0z" />
      </g>
      <path
        className={spark()}
        d="M15.5.5l2.3 5.7 5.7 2.3-5.7 2.3-2.3 5.7-2.3-5.7-5.7-2.3 5.7-2.3z"
      />
    </svg>
  );
};
