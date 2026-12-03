'use client';

import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import type { TRichTextInsertFormProps } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import {
  ASIDE_BODY_FIELD,
  ASIDE_KIND_FIELD,
} from '@shinefold/config/constants';

export const AsideInsertForm = ({
  path,
  firstFieldId,
  onChange,
}: TRichTextInsertFormProps) => (
  <>
    <div id={firstFieldId}>
      <ContentField
        path={[...path, ASIDE_KIND_FIELD]}
        onChange={(kind) => onChange({ [ASIDE_KIND_FIELD]: kind })}
      />
    </div>
    <ContentField
      path={[...path, ASIDE_BODY_FIELD]}
      onChange={(body) => onChange({ [ASIDE_BODY_FIELD]: body })}
    />
  </>
);
