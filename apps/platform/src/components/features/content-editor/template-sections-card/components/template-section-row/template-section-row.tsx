import { Icon } from '@platform/components/shared/icon';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { ICON_SIZE } from '@platform/constants/icon';
import { ICONS } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

import { templateSectionRowVariants } from './template-section-row-variants';

type TTemplateSectionRowProps = {
  title: string;
  detail: TMaybeUndefined<string>;
  isChanged: boolean;
};

export const TemplateSectionRow = ({
  title,
  detail,
  isChanged,
}: TTemplateSectionRowProps) => {
  const t = useTranslations('templateSectionsCard');
  const classes = templateSectionRowVariants();

  return (
    <li className={classes.row()}>
      <div className={classes.head()}>
        <span className={classes.title()}>{title}</span>
        {detail && <span className={classes.summary()}>{detail}</span>}
        {isChanged && (
          <StatusBadge tone={BADGE_TONE.WARN}>{t('changed')}</StatusBadge>
        )}
        <StatusBadge tone={BADGE_TONE.NEUTRAL} hasDot={false}>
          <Icon name={ICONS.LOCK} size={ICON_SIZE.XS} />
          {t('fixed')}
        </StatusBadge>
      </div>
    </li>
  );
};
