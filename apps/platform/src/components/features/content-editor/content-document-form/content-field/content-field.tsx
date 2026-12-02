'use client';

import { ContentFieldGroup } from '@platform/components/features/content-editor/content-document-form/components/content-field-group/content-field-group';
import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form-provider';
import { FIELD_KIND_COMPONENTS } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-registry';
import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { useContentFieldCopy } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { CONTENT_FIELD_KIND } from '@platform/constants/content-editor';
import { getGroupFields } from '@platform/utils/content-field-kind/content-field-kind';
import type { TContentPath } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';

export type TContentFieldProps = {
  path: TContentPath;
};

export const ContentField = ({ path }: TContentFieldProps) => {
  const state = useContentField(path);
  const copy = useContentFieldCopy(state);
  const t = useTranslations('contentDocumentForm');
  const { archivedNoticeId } = useContentDocumentForm();

  if (!state || !copy || state.isHidden) {
    return null;
  }

  const { at, kind, valueField, value, setValue, isReadOnly, lock, leave } =
    state;
  const lockReason = lock && t(`lock.${lock}`);

  if (kind === CONTENT_FIELD_KIND.GROUP) {
    return (
      <ContentFieldGroup copy={copy} lockReason={lockReason} onLeave={leave}>
        {getGroupFields(at.field)?.fields.map(({ name }) => (
          <ContentField key={name} path={[...path, name]} />
        ))}
      </ContentFieldGroup>
    );
  }

  const KindComponent = FIELD_KIND_COMPONENTS[kind];

  return (
    <div onBlur={leave}>
      <KindComponent
        path={path}
        field={valueField}
        value={value}
        onChange={setValue}
        copy={copy}
        access={{ isReadOnly, lockReason, describedBy: archivedNoticeId }}
      />
    </div>
  );
};
