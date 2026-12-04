import { IMAGE_ALT_FIELD } from '@platform/utils/image-field-value/image-field-value';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import { field, readObject } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';

export const BODY_IMAGE_FIELD = field.named(
  PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE,
);

export const readBodyImageAlt = (member: unknown): TMaybeUndefined<string> => {
  const alt = readObject(member)[IMAGE_ALT_FIELD];

  return isString(alt) && alt.trim() ? alt : undefined;
};
