import type { TMaybeUndefined } from '@shinefold/config/types';
import type { useTranslations } from 'next-intl';

const MEMBER_ADD_LABEL_KEYS: Partial<Record<string, string>> = {
  pricingTier: 'addTier',
  pricingPrice: 'addPrice',
  pricingFeature: 'addFeature',
  timelineItem: 'addItem',
  stat: 'addStat',
  logoItem: 'addLogo',
  brandTaglineItem: 'addLine',
};

type TListAddLabelScope = {
  t: ReturnType<typeof useTranslations>;
  onlyOption: TMaybeUndefined<{ type: string; name: string }>;
  label: string;
  parentTitle: TMaybeUndefined<string>;
};

export const listAddLabel = ({
  t,
  onlyOption,
  label,
  parentTitle,
}: TListAddLabelScope): string => {
  const key = onlyOption && MEMBER_ADD_LABEL_KEYS[onlyOption.type];

  if (key) {
    return t(key);
  }

  return parentTitle
    ? t('addUnder', { title: parentTitle })
    : t('add', { item: onlyOption?.name ?? label });
};
