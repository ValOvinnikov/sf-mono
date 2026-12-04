import { MODULE_USED_ON_SHOWN_TITLES } from '@platform/constants/module-list';
import type { TModuleUses } from '@platform/server/content-editor/module-uses';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useFormatter, useTranslations } from 'next-intl';

import { moduleUsedOnVariants } from './module-used-on-variants';

type TModuleUsedOnProps = {
  uses: TModuleUses;
};

export const ModuleUsedOn = ({
  uses: { pages, templates },
}: TModuleUsedOnProps) => {
  const t = useTranslations('moduleList');
  const format = useFormatter();
  const untitled = useUntitledContentTitle();
  const { root, titles, muted } = moduleUsedOnVariants();
  const [template] = templates;

  if (template) {
    return t('usedOnTemplate', {
      title: template.title ?? untitled(template.type),
    });
  }

  if (!hasArrayGotItems(pages)) {
    return <span className={muted()}>{t('notUsed')}</span>;
  }

  return (
    <span className={root()}>
      <span>{t('pageCount', { count: pages.length })}</span>
      <span className={titles()}>
        {format.list(
          pages
            .slice(0, MODULE_USED_ON_SHOWN_TITLES)
            .map(({ title, type }) => title ?? untitled(type)),
          { type: 'unit' },
        )}
      </span>
    </span>
  );
};
