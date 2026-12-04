import {
  richTextInsertCopyKey,
  type TRichTextInsert,
} from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { ICONS } from '@shinefold/config';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import { TITLE_FIELD } from '@shinefold/config/content-model';
import type { ExpandableSection } from '@shinefold/config/content-model/generated/content-types';
import { hasLength, isString } from '@shinefold/utils/primitives';

import { ExpandableSectionInsertForm } from './expandable-section-insert-form';

const { EXPANDABLE_SECTION } = PORTABLE_TEXT_BLOCK_TYPE;

export const expandableSectionInsert = {
  type: EXPANDABLE_SECTION,
  icon: ICONS.UNFOLD,
  build: (): ExpandableSection => ({ _type: EXPANDABLE_SECTION }),
  summary: (member, t) => {
    const title = member[TITLE_FIELD];

    return isString(title) && hasLength(title)
      ? title
      : t(richTextInsertCopyKey.summary(EXPANDABLE_SECTION));
  },
  Form: ExpandableSectionInsertForm,
} satisfies TRichTextInsert;
