import { ModuleTypeGlyph } from '@platform/components/features/content-editor/module-type-glyph/module-type-glyph';
import { Icon } from '@platform/components/shared/icon';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { CONTENT_GLYPH_SIZE } from '@platform/constants/content-glyph';
import { ICON_SIZE } from '@platform/constants/icon';
import { ICONS, type TModuleType } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

import { templateSectionRowVariants } from './template-section-row-variants';

type TTemplateSectionRowProps = {
  title: string;
  moduleType: TMaybeUndefined<TModuleType>;
  detail: TMaybeUndefined<string>;
  isChanged: boolean;
};

export const TemplateSectionRow = ({
  title,
  moduleType,
  detail,
  isChanged,
}: TTemplateSectionRowProps) => {
  const t = useTranslations('templateSectionsCard');
  const classes = templateSectionRowVariants();

  return (
    <li className={classes.row()}>
      <div className={classes.head()}>
        {moduleType && (
          <ModuleTypeGlyph type={moduleType} size={CONTENT_GLYPH_SIZE.ROW} />
        )}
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
