import { ARIA_ROLE } from '@platform/constants/aria-role';
import type { IWithClassName } from '@shinefold/config/types';

import {
  aiSpinnerVariants,
  type TAiSpinnerVariants,
} from './ai-spinner-variants';

export type TAiSpinnerProps = IWithClassName & {
  label: string;
  size?: TAiSpinnerVariants['size'];
  tone?: TAiSpinnerVariants['tone'];
};

export const AiSpinner = ({
  label,
  size,
  tone,
  className,
}: TAiSpinnerProps) => {
  const { root, glyph, orbit, unlit, lit, spark } = aiSpinnerVariants({
    size,
    tone,
  });

  return (
    <span
      role={ARIA_ROLE.STATUS}
      aria-label={label}
      className={root({ class: className })}
    >
      <span className={glyph()} aria-hidden={true}>
        <span className={orbit()}>
          <span className={unlit()} />
          <span className={lit()} />
        </span>
      </span>
      <svg viewBox="0 0 9 9" className={spark()} aria-hidden={true}>
        <path d="M4.5 0l1.3 3.2L9 4.5 5.8 5.8 4.5 9 3.2 5.8 0 4.5l3.2-1.3z" />
      </svg>
    </span>
  );
};
