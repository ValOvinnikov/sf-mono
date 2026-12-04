import { Card } from '@platform/components/shared/card';
import { Text } from '@platform/components/shared/text';
import { TextLink } from '@platform/components/shared/text-link';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import type { TModuleUses } from '@platform/server/content-editor/module-uses';
import {
  contentEditorHref,
  type TContentSectionPath,
} from '@platform/utils/content-editor-routes/content-editor-routes';
import { contentSectionOfType } from '@platform/utils/content-editor-section/content-editor-section';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { getTranslations } from 'next-intl/server';

import { moduleUsedOnCardVariants } from './module-used-on-card-variants';

type TModuleUsedOnCardProps = {
  uses: TModuleUses;
  sectionPath: TContentSectionPath;
};

export const ModuleUsedOnCard = async ({
  uses: { pages, templates },
  sectionPath,
}: TModuleUsedOnCardProps) => {
  const [t, tList, tEditor, tModel] = await Promise.all([
    getTranslations('moduleEditor'),
    getTranslations('moduleList'),
    getTranslations('contentEditor'),
    getTranslations('contentModel'),
  ]);
  const { list } = moduleUsedOnCardVariants();
  const places = [
    ...templates.map((template) => ({
      ...template,
      label: tList('usedOnTemplate', {
        title:
          template.title ??
          untitledContentTitle(tEditor, tModel, template.type),
      }),
    })),
    ...pages.map((page) => ({
      ...page,
      label: page.title ?? untitledContentTitle(tEditor, tModel, page.type),
    })),
  ];

  return (
    <Card>
      <Card.Header title={tList('columnUsedOn')} />
      <Card.Body>
        {hasArrayGotItems(places) ? (
          <ul role={ARIA_ROLE.LIST} className={list()}>
            {places.map(({ id, type, label }) => {
              const section = contentSectionOfType(type);

              return (
                <li key={id}>
                  {section ? (
                    <TextLink
                      href={contentEditorHref(sectionPath, section, id)}
                    >
                      {label}
                    </TextLink>
                  ) : (
                    label
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <Text variant="meta">{t('notUsedYet')}</Text>
        )}
      </Card.Body>
    </Card>
  );
};
