import type { TRichTextInsert } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { ICONS } from '@shinefold/config';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import type { BodyImage } from '@shinefold/config/content-model/generated/content-types';
import { lazy } from 'react';

import { readBodyImageAlt, toBodyImageFieldUpdate } from './body-image-field';
import { IMAGE_INSERT_COPY_KEY } from './image-insert-copy';
import { ImageInsertForm } from './image-insert-form';

const { BODY_IMAGE } = PORTABLE_TEXT_BLOCK_TYPE;

// Lazy so the registry, which pure utils import, never loads the media server actions.
const ImageInsertChooser = lazy(() =>
  import('./image-insert-chooser').then(({ ImageInsertChooser: Chooser }) => ({
    default: Chooser,
  })),
);
const ImageInsertPreview = lazy(() =>
  import('./image-insert-preview').then(({ ImageInsertPreview: Preview }) => ({
    default: Preview,
  })),
);

export const imageInsert = {
  type: BODY_IMAGE,
  icon: ICONS.IMAGE,
  build: (): BodyImage => ({ _type: BODY_IMAGE }),
  summary: (member, t) =>
    readBodyImageAlt(member) ?? t(IMAGE_INSERT_COPY_KEY.NO_ALT_TEXT),
  toFieldUpdate: toBodyImageFieldUpdate,
  Form: ImageInsertForm,
  Chooser: ImageInsertChooser,
  Preview: ImageInsertPreview,
} satisfies TRichTextInsert;
