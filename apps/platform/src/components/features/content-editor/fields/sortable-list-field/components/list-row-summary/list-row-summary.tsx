import {
  Icon,
  type TRegisteredIconName,
} from '@platform/components/shared/icon';
import { ICON_SIZE } from '@platform/constants/icon';
import type { IWithClassName, TMaybeUndefined } from '@shinefold/config/types';
import type { ReactNode } from 'react';

type TListRowSummaryProps = IWithClassName & {
  text: ReactNode;
  icon: TMaybeUndefined<TRegisteredIconName>;
};

export const ListRowSummary = ({
  text,
  icon,
  className,
}: TListRowSummaryProps) =>
  text ? (
    <span className={className}>
      {text}
      {icon && <Icon name={icon} size={ICON_SIZE.SM} />}
    </span>
  ) : null;
