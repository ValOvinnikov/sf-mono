'use client';

import { CODE_HIGHLIGHTED_LINES_COPY_KEY } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/code/code-fields';
import {
  formatHighlightedLines,
  parseHighlightedLines,
} from '@platform/components/features/content-editor/fields/rich-text-field/inserts/code/highlighted-lines';
import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { isNull } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

const UNREADABLE_LINES_COPY_KEY = 'kinds.code.unreadableLines';

type THighlightedLinesFieldProps = {
  lines: readonly number[];
  onChange: (lines: number[]) => void;
};

export const HighlightedLinesField = ({
  lines,
  onChange,
}: THighlightedLinesFieldProps) => {
  const t = useTranslations('contentEditor.richText.insert');
  const tModel = useTranslations('contentModel');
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
      label={tModel(contentModelCopy.label(CODE_HIGHLIGHTED_LINES_COPY_KEY))}
      hint={tModel(contentModelCopy.help(CODE_HIGHLIGHTED_LINES_COPY_KEY))}
      error={isUnreadable ? t(UNREADABLE_LINES_COPY_KEY) : undefined}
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
