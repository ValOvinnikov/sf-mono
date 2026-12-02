'use client';

import { ContentDocumentCard } from '@platform/components/features/content-editor/content-document-form/components/content-document-card/content-document-card';
import { SegmentedControl } from '@platform/components/shared/segmented-control';
import { contentDocumentCards } from '@platform/utils/content-document-cards/content-document-cards';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import {
  findContentType,
  isFieldHidden,
} from '@shinefold/config/content-model';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { useContentDocumentForm } from './content-document-form-provider';
import { contentDocumentFormVariants } from './content-document-form-variants';

export const ContentDocumentForm = () => {
  const { document, context } = useContentDocumentForm();
  const t = useTranslations('contentModel');
  const type = findContentType(document._type);
  const isDocument = type?.kind === CONTENT_TYPE_KIND.DOCUMENT;
  const groups = (isDocument && type.groups) || [];
  const [group, setGroup] = useState(groups[0]);

  if (!isDocument) {
    return null;
  }

  const scope = { document, parent: document, value: undefined, context };
  const cards = contentDocumentCards(type, group).filter(
    ({ fieldset }) => !fieldset || !isFieldHidden(fieldset, scope),
  );

  return (
    <div className={contentDocumentFormVariants()}>
      {group && hasArrayGotMultipleItems(groups) && (
        <SegmentedControl
          options={groups.map((value) => ({
            value,
            label: t(contentModelCopy.group(value)),
          }))}
          value={group}
          onChange={setGroup}
          aria={{ label: t('groupsLabel') }}
        />
      )}
      {cards.map(({ key, fieldset, fieldNames }) => (
        <ContentDocumentCard
          key={`${group}-${key}`}
          title={t(
            fieldset
              ? contentModelCopy.fieldset(type.name, fieldset.name)
              : contentModelCopy.typeTitle(type.name),
          )}
          fieldNames={fieldNames}
          isCollapsible={fieldset?.isCollapsed}
        />
      ))}
    </div>
  );
};
