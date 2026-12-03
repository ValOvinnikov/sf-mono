import { Card } from '@platform/components/shared/card';
import { Text } from '@platform/components/shared/text';
import { TextLink } from '@platform/components/shared/text-link';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { loadTemplateSections } from '@platform/server/content-editor/load-template-sections';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { hasLength } from '@shinefold/utils/primitives';
import { getTranslations } from 'next-intl/server';
import { isDefined } from 'remeda';

import { TemplateSectionRow } from './components/template-section-row/template-section-row';
import { templateSectionsCardVariants } from './template-sections-card-variants';

type TTemplateSectionsCardProps = {
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>;
  templateId: string;
  templateHref: string;
  placement: string;
};

export const TemplateSectionsCard = async ({
  tenant,
  templateId,
  templateHref,
  placement,
}: TTemplateSectionsCardProps) => {
  const [sections, t, tModel] = await Promise.all([
    loadTemplateSections(tenant, templateId),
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
          sections?.title && (
            <TextLink href={templateHref}>
              {t('editTemplate', { title: sections.title })}
            </TextLink>
          )
        }
      />
      <Card.Body className={body()}>
        {hasLength(rows) ? (
          <>
            <ul role={ARIA_ROLE.LIST} className={list()}>
              {rows.map(({ id, title, detail, isChanged }) => (
                <TemplateSectionRow
                  key={id}
                  title={title ?? detail}
                  detail={detail}
                  isChanged={isChanged}
                />
              ))}
            </ul>
            <Text variant="meta">{placement}</Text>
          </>
        ) : (
          <Text variant="meta">{t('empty')}</Text>
        )}
      </Card.Body>
    </Card>
  );
};
