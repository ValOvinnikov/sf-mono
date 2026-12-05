'use client';

import { OptionSelect } from '@platform/components/shared/option-select';
import { Text } from '@platform/components/shared/text';
import { PREVIEW_PAGE_CHOICE_TEST_ID } from '@platform/constants/preview-page-choice';
import { SELECT_APPEARANCE } from '@platform/constants/select-appearance';
import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import { useId } from 'react';

import { previewPageChoiceVariants } from './preview-page-choice-variants';

type TPreviewPageChoiceProps = {
  label: string;
  pages: readonly TSharedChangePage[];
  value: string;
  onChange: (pageId: string) => void;
};

export const PreviewPageChoice = ({
  label,
  pages,
  value,
  onChange,
}: TPreviewPageChoiceProps) => {
  const untitled = useUntitledContentTitle();
  const labelId = useId();

  return (
    <span
      className={previewPageChoiceVariants()}
      data-testid={PREVIEW_PAGE_CHOICE_TEST_ID}
    >
      <Text as="span" id={labelId} variant="meta">
        {label}
      </Text>
      <OptionSelect
        aria={{ labelledBy: labelId }}
        appearance={SELECT_APPEARANCE.COMPACT}
        options={pages.map(({ id, title, type }) => ({
          value: id,
          label: title ?? untitled(type),
        }))}
        value={value}
        onChange={onChange}
      />
    </span>
  );
};
