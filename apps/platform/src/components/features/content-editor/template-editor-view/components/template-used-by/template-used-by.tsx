import type { TTemplatePage } from '@platform/components/features/content-editor/template-editor-view/template-editor-types';
import { Text } from '@platform/components/shared/text';
import { TextLink } from '@platform/components/shared/text-link';
import { USED_ON_SHOWN_TITLES } from '@platform/constants/content-editor';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useFormatter, useTranslations } from 'next-intl';
import { Fragment } from 'react';

import { templateUsedByVariants } from './template-used-by-variants';

type TTemplateUsedByProps = {
  pages: readonly TTemplatePage[];
};

export const TemplateUsedBy = ({ pages }: TTemplateUsedByProps) => {
  const t = useTranslations('templateEditor');
  const tList = useTranslations('templateList');
  const format = useFormatter();
  const untitled = useUntitledContentTitle();
  const { root, term, description } = templateUsedByVariants();
  const isCounted = pages.length > USED_ON_SHOWN_TITLES;
  const named = isCounted ? pages.slice(0, USED_ON_SHOWN_TITLES - 1) : pages;
  const shown = named.map(({ id, type, title, href }) => {
    const label = title ?? untitled(type);

    return href ? (
      <TextLink key={id} href={href}>
        {label}
      </TextLink>
    ) : (
      <Fragment key={id}>{label}</Fragment>
    );
  });

  return (
    <dl className={root()}>
      <dt className={term()}>{tList('columnUsedBy')}</dt>
      <dd className={description()}>
        <Text as="span">
          {hasArrayGotItems(shown)
            ? format.list(
                isCounted
                  ? [
                      ...shown,
                      t('morePages', { count: pages.length - named.length }),
                    ]
                  : shown,
              )
            : tList('notUsed')}
        </Text>
      </dd>
    </dl>
  );
};
