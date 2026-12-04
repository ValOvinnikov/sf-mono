import type { TRichTextInsert } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { ICONS } from '@shinefold/config';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import type { BodyImage } from '@shinefold/config/content-model/generated/content-types';

import { readBodyImageAlt } from './body-image-field';
import { ImageInsertChooser } from './image-insert-chooser';
import { IMAGE_INSERT_COPY_KEY } from './image-insert-copy';
import { ImageInsertForm } from './image-insert-form';
import { ImageInsertPreview } from './image-insert-preview';

const { BODY_IMAGE } = PORTABLE_TEXT_BLOCK_TYPE;

export const imageInsert = {
  type: BODY_IMAGE,
  icon: ICONS.IMAGE,
  build: (): BodyImage => ({ _type: BODY_IMAGE }),
  summary: (member, t) =>
    readBodyImageAlt(member) ?? t(IMAGE_INSERT_COPY_KEY.NO_ALT_TEXT),
  Form: ImageInsertForm,
  Chooser: ImageInsertChooser,
  Preview: ImageInsertPreview,
} satisfies TRichTextInsert;
