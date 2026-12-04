import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';

const KIND_KEY = `kinds.${PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE}`;

export const IMAGE_INSERT_COPY_KEY = {
  ALT_TEXT: `${KIND_KEY}.altText`,
  NO_ALT_TEXT: `${KIND_KEY}.noAltText`,
} as const;
