import { Card } from '@platform/components/shared/card';
import { LinkButton } from '@platform/components/shared/link-button';
import { Text } from '@platform/components/shared/text';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TTemplateSections } from '@platform/server/content-editor/load-template-sections';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { findModuleType } from '@platform/utils/module-kind-groups/module-kind-groups';
import { SIZE } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { getTranslations } from 'next-intl/server';
import { isDefined } from 'remeda';

import { TemplateSectionRow } from './components/template-section-row/template-section-row';
import { templateSectionsCardVariants } from './template-sections-card-variants';

type TTemplateSectionsCardProps = {
  sections: TMaybeUndefined<TTemplateSections>;
  placement: string;
  editHref?: string;
  emptyNote?: string;
};

export const TemplateSectionsCard = async ({
  sections,
  placement,
  editHref,
  emptyNote,
}: TTemplateSectionsCardProps) => {
  const [t, tModel] = await Promise.all([
    getTranslations('templateSectionsCard'),
    getTranslations('contentModel'),
  ]);
  const { body, list } = templateSectionsCardVariants();
  const typeName = (type: string) => tModel(contentModelCopy.typeTitle(type));
  const rows = sections
    ? [
        sections.hero && {
          ...sections.hero,
          detail: t('hero', { type: typeName(sections.hero.type) }),
        },
        ...sections.modules.map((module) => ({
          ...module,
          detail: typeName(module.type),
        })),
      ].filter(isDefined)
    : [];

  return (
    <Card>
      <Card.Header
        title={t('title')}
        actions={
          editHref && (
            <LinkButton
              href={editHref}
              buttonStyle={{ variant: BUTTON_VARIANT.SECONDARY, size: SIZE.SM }}
            >
              {t('editTemplate')}
            </LinkButton>
          )
        }
      />
      <Card.Body className={body()}>
        {hasLength(rows) ? (
          <>
            <ul role={ARIA_ROLE.LIST} className={list()}>
              {rows.map(({ id, type, title, detail, isChanged }) => (
                <TemplateSectionRow
                  key={id}
                  title={title ?? detail}
                  moduleType={findModuleType(type)}
                  detail={title && detail}
                  isChanged={isChanged}
                />
              ))}
            </ul>
            <Text variant="meta">{placement}</Text>
          </>
        ) : (
          <Text variant="meta">{emptyNote ?? t('empty')}</Text>
        )}
      </Card.Body>
    </Card>
  );
};
