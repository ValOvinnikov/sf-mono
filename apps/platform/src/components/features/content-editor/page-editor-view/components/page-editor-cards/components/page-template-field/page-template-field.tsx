'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form-context';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { useContentFieldCopy } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { useRevealFocus } from '@platform/components/features/content-editor/content-document-form/use-reveal-focus';
import { NewTemplateDialog } from '@platform/components/features/content-editor/new-template-dialog';
import type { TPageTemplates } from '@platform/components/features/content-editor/page-editor-view/page-editor-types';
import { useTemplateKindCopy } from '@platform/components/features/content-editor/template-editor-view/use-template-kind-copy';
import { FormField } from '@platform/components/shared/form-field';
import { TextLink } from '@platform/components/shared/text-link';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { useCanTakeContentAction } from '@platform/context/content-viewer-provider';
import {
  isReferenceField,
  readReferenceId,
  toReferenceValue,
} from '@platform/utils/reference-value/reference-value';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { TemplateSelect } from './components/template-select/template-select';

const TEMPLATE_PATH = [TEMPLATE_FIELD];

type TPageTemplateFieldProps = {
  templates: TPageTemplates;
};

export const PageTemplateField = ({
  templates: { type, options, listPath },
}: TPageTemplateFieldProps) => {
  const t = useTranslations('pageEditor');
  const tList = useTranslations('templateList');
  const tForm = useTranslations('contentDocumentForm');
  const state = useContentField(TEMPLATE_PATH);
  const copy = useContentFieldCopy(state);
  const kindCopy = useTemplateKindCopy(type);
  const can = useCanTakeContentAction();
  const untitled = useUntitledContentTitle();
  const revealId = useRevealFocus(TEMPLATE_PATH);
  const {
    readOnlyNoticeId,
    references: { tenantId },
  } = useContentDocumentForm();
  const [isCreating, setIsCreating] = useState(false);

  if (!state || !copy || state.isHidden) {
    return null;
  }

  const { valueField, value, setValue, isReadOnly, lock, leave } = state;
  const chosenId = readReferenceId(value);
  const chosen = options.find(({ id }) => id === chosenId);
  const lockReason = lock && tForm(`lock.${lock}`);
  const formFieldProps = toFormFieldProps(
    copy,
    { isReadOnly, lockReason, describedBy: readOnlyNoticeId },
    true,
  );
  const named = options.map(({ id, title, useCount }) => ({
    id,
    name: title ?? untitled(type),
    usedBy: useCount > 0 ? kindCopy.usedBy(useCount) : tList('notUsed'),
  }));

  return (
    <div id={revealId} onBlur={leave}>
      <FormField
        {...formFieldProps}
        hint={
          <>
            {t('templateHint')}{' '}
            {chosen && (
              <TextLink href={chosen.editHref}>
                {t('editThisTemplate')}
              </TextLink>
            )}
          </>
        }
      >
        <TemplateSelect
          options={named}
          chosenId={chosenId}
          onChoose={(id) =>
            isReferenceField(valueField) &&
            setValue(toReferenceValue(id, valueField))
          }
          newTemplate={
            can(type, CONTENT_ACTION.CREATE)
              ? {
                  label: tList('new.title'),
                  onChoose: () => setIsCreating(true),
                }
              : undefined
          }
          aria={{ label: copy.label, describedBy: readOnlyNoticeId }}
          isLocked={isReadOnly || Boolean(lockReason)}
        />
      </FormField>
      <NewTemplateDialog
        tenantId={tenantId}
        listPath={listPath}
        kinds={[type]}
        copySources={named.map(({ id, name }) => ({ id, type, title: name }))}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      />
    </div>
  );
};
