import {
  richTextInsertCopyKey,
  type TRichTextInsert,
} from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import {
  contentFieldCopyKey,
  contentModelCopy,
} from '@platform/utils/content-model-copy/content-model-copy';
import { ICONS } from '@shinefold/config';
import {
  ASIDE_BODY_FIELD,
  ASIDE_KIND,
  ASIDE_KIND_FIELD,
  ASIDE_SUMMARY_WORD_COUNT,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';
import { readTextBlocks } from '@shinefold/config/content-model';
import type { Aside } from '@shinefold/config/content-model/generated/content-types';
import { portableTextToPlainText } from '@shinefold/config/voice';
import { isOneOf, toExcerpt } from '@shinefold/utils/primitives';

import { AsideInsertForm } from './aside-insert-form';

const { ASIDE } = PORTABLE_TEXT_BLOCK_TYPE;
const KIND_COPY_KEY = contentFieldCopyKey(ASIDE, ASIDE_KIND_FIELD);

export const asideInsert = {
  type: ASIDE,
  icon: ICONS.COMMENT,
  build: (): Aside => ({ _type: ASIDE }),
  summary: (member, t, tModel) => {
    const kind = member[ASIDE_KIND_FIELD];
    const text = toExcerpt(
      portableTextToPlainText(readTextBlocks(member[ASIDE_BODY_FIELD])),
      ASIDE_SUMMARY_WORD_COUNT,
    );
    const kindName = isOneOf(Object.values(ASIDE_KIND), kind)
      ? tModel(contentModelCopy.option(KIND_COPY_KEY, kind))
      : '';

    return kindName && text
      ? t(richTextInsertCopyKey.summary(ASIDE), { kind: kindName, text })
      : kindName || text;
  },
  Form: AsideInsertForm,
} satisfies TRichTextInsert;
