import { Alert } from '@platform/components/shared/alert';
import { cardVariants } from '@platform/components/shared/card/card-variants';
import { ALERT_TYPE } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import type { IWithClassName, IWithDataTestId } from '@shinefold/config/types';

export type TCardFooterProps = IWithChildren &
  IWithClassName &
  IWithDataTestId & {
    error?: string;
    canWrap?: boolean;
  };

export const CardFooter = ({
  children,
  error,
  canWrap = false,
  className,
  dataTestId,
}: TCardFooterProps) => {
  const { footer, footerError } = cardVariants({
    isFooterWrapping: canWrap || Boolean(error),
  });

  return (
    <div data-testid={dataTestId} className={footer({ class: className })}>
      {error && (
        <Alert
          type={ALERT_TYPE.ERROR}
          title={error}
          className={footerError()}
        />
      )}
      {children}
    </div>
  );
};
