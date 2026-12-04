'use client';

import {
  formatHighlightedLines,
  parseHighlightedLines,
} from '@platform/components/features/content-editor/fields/rich-text-field/inserts/code/highlighted-lines';
import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import { isNull } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

type THighlightedLinesFieldProps = {
  lines: readonly number[];
  onChange: (lines: number[]) => void;
};

export const HighlightedLinesField = ({
  lines,
  onChange,
}: THighlightedLinesFieldProps) => {
  const t = useTranslations('contentEditor.richText.code');
  const entry = formatHighlightedLines(lines);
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

  return (
    <FormField
      label={t('highlightedLinesLabel')}
      hint={t('highlightedLinesHint')}
      error={isUnreadable ? t('highlightedLinesInvalid') : undefined}
    >
      <TextInput
        value={draft}
        onChange={(next) => {
          setDraft(next);
          const parsed = parseHighlightedLines(next);

          if (parsed) onChange(parsed);
        }}
      />
    </FormField>
  );
};
