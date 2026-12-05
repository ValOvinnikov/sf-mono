'use client';

import type { TTemplateKindTab } from '@platform/components/features/content-editor/template-editor-view/template-editor-types';
import { GuardedLink } from '@platform/components/shared/guarded-link';
import { ARIA_CURRENT } from '@platform/constants/aria-current';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import type { TTemplateType } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';

import { templateKindTabsVariants } from './template-kind-tabs-variants';

type TTemplateKindTabsProps = {
  kind: TTemplateType;
  tabs: readonly TTemplateKindTab[];
};

export const TemplateKindTabs = ({ kind, tabs }: TTemplateKindTabsProps) => {
  const t = useTranslations('templateEditor');
  const { root, list, tab } = templateKindTabsVariants();

  return (
    <nav aria-label={t('tabsLabel')} className={root()}>
      <ul role={ARIA_ROLE.LIST} className={list()}>
        {tabs.map(({ type, href }) => (
          <li key={type}>
            <GuardedLink
              href={href}
              aria-current={type === kind ? ARIA_CURRENT.PAGE : undefined}
              className={tab()}
            >
              {t(`kinds.${type}.name`)}
            </GuardedLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};
