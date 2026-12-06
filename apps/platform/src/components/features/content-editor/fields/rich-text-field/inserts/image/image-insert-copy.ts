import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';

const KIND_KEY = `kinds.${PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE}`;

export const IMAGE_INSERT_COPY_KEY = {
  ALT_TEXT: `${KIND_KEY}.altText`,
  NO_ALT_TEXT: `${KIND_KEY}.noAltText`,
  NO_ALT_TEXT_YET: `${KIND_KEY}.noAltTextYet`,
  WRITE_ALT_TEXT: `${KIND_KEY}.writeAltText`,
  WRITE_ALT_TEXT_LABEL: `${KIND_KEY}.writeAltTextLabel`,
  EDIT_ALT_TEXT_LABEL: `${KIND_KEY}.editAltTextLabel`,
} as const;
