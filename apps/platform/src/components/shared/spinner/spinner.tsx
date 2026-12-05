import {
  AI_MARK_SPARK_PATH,
  AI_MARK_VIEW_BOX,
} from '@platform/constants/ai-mark';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import type { IWithClassName } from '@shinefold/config/types';

import { spinnerVariants, type TSpinnerVariants } from './spinner-variants';

export type TSpinnerProps = IWithClassName & {
  label: string;
  hasLabel?: boolean;
  hasSpark?: boolean;
  size?: TSpinnerVariants['size'];
  tone?: TSpinnerVariants['tone'];
};

/** `role={ARIA_ROLE.STATUS}` takes no name from content, so `label` is always the `aria-label`; `hasLabel` only also shows it. */
export const Spinner = ({
  label,
  hasLabel = false,
  hasSpark = false,
  size,
  tone,
  className,
}: TSpinnerProps) => {
  const { root, glyph, disc, orbit, unlit, lit, spark, sparkPath, text } =
    spinnerVariants({ size, tone, hasSpark });

  return (
    <span
      role={ARIA_ROLE.STATUS}
      aria-label={label}
      className={root({ class: className })}
    >
      <span className={glyph()} aria-hidden={true}>
        <span className={disc()}>
          <span className={orbit()}>
            <span className={unlit()} />
            <span className={lit()} />
          </span>
        </span>
        {hasSpark && (
          <svg
            viewBox={AI_MARK_VIEW_BOX}
            className={spark()}
            aria-hidden={true}
          >
            <path className={sparkPath()} d={AI_MARK_SPARK_PATH} />
          </svg>
        )}
      </span>
      {hasLabel && (
        <span className={text()} aria-hidden={true}>
          {label}
        </span>
      )}
    </span>
  );
};
