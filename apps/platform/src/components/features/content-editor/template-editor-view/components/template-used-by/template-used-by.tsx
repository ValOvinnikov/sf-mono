import type { TTemplatePage } from '@platform/components/features/content-editor/template-editor-view/template-editor-types';
import { FormField } from '@platform/components/shared/form-field';
import { textVariants } from '@platform/components/shared/text/text-variants';
import { TextLink } from '@platform/components/shared/text-link';
import {
  TEMPLATE_USED_BY_TEST_ID,
  USED_ON_SHOWN_TITLES,
} from '@platform/constants/content-editor';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useFormatter, useTranslations } from 'next-intl';
import { Fragment } from 'react';

type TTemplateUsedByProps = {
  pages: readonly TTemplatePage[];
};

export const TemplateUsedBy = ({ pages }: TTemplateUsedByProps) => {
  const t = useTranslations('templateEditor');
  const tList = useTranslations('templateList');
  const format = useFormatter();
  const untitled = useUntitledContentTitle();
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
    <FormField
      label={tList('columnUsedBy')}
      control={{ hasOwnAccessibleName: true }}
    >
      <span className={textVariants()} data-testid={TEMPLATE_USED_BY_TEST_ID}>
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
      </span>
    </FormField>
  );
};
