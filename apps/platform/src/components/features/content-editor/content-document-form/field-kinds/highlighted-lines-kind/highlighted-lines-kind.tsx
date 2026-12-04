'use client';

import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import { readHighlightedLines } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/code/code-fields';
import {
  formatHighlightedLines,
  parseHighlightedLines,
} from '@platform/components/features/content-editor/fields/rich-text-field/inserts/code/highlighted-lines';
import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import { hasLength, isNull } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

const UNREADABLE_LINES_COPY_KEY = 'kinds.code.unreadableLines';

export const HighlightedLinesKind = ({
  value,
  onChange,
  copy,
  access,
}: TFieldKindProps) => {
  const t = useTranslations('contentEditor.richText.insert');
  const entry = formatHighlightedLines(readHighlightedLines(value));
  const [draft, setDraft] = useState(entry);
  const [shownEntry, setShownEntry] = useState(entry);
  const drafted = parseHighlightedLines(draft);
  const isUnreadable = isNull(drafted);

  if (entry !== shownEntry) {
    setShownEntry(entry);
    if (isUnreadable || formatHighlightedLines(drafted) !== entry) {
      setDraft(entry);
    }
  }

  const error = isUnreadable ? t(UNREADABLE_LINES_COPY_KEY) : copy.error;

  return (
    <FormField {...toFormFieldProps({ ...copy, error }, access)}>
      <TextInput
        value={draft}
        onChange={(next) => {
          setDraft(next);
          const parsed = parseHighlightedLines(next);

          if (parsed) onChange(hasLength(parsed) ? parsed : undefined);
        }}
        isReadOnly={access.isReadOnly}
      />
    </FormField>
  );
};
