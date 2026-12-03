import {
  field,
  rule,
  type TFieldScope,
} from '@shinefold/config/content-model/format';
import { isUndefined } from '@shinefold/utils/primitives';

import { CONTENT_ALIGNMENT, CONTENT_RULE } from '@shinefold/config/constants';

import { alignmentFields } from './alignment-fields';

export const HEADING_BLOCK_FIELD = 'headingBlock';

export const isHeadingBlockPresent = ({ value }: TFieldScope): boolean =>
  !isUndefined(value);

const headingBlockRequired = () =>
  rule.local(CONTENT_RULE.HEADING_BLOCK_REQUIRED, isHeadingBlockPresent);

export const moduleHeadingBlockField = ({ isRequired = true } = {}) =>
  field.named('moduleHeadingBlock', {
    name: HEADING_BLOCK_FIELD,
    rules: isRequired ? [headingBlockRequired()] : [],
  });

export const pageHeadingBlockField = () => [
  field.named('pageHeadingBlock', {
    name: HEADING_BLOCK_FIELD,
    rules: [headingBlockRequired()],
  }),
  ...alignmentFields({
    allow: [CONTENT_ALIGNMENT.LEFT, CONTENT_ALIGNMENT.CENTER],
  }),
];
