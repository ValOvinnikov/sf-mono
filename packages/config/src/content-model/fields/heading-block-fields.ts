import { field, rule } from '@shinefold/config/content-model/format';

import { CONTENT_ALIGNMENT } from '@shinefold/config/constants';

import { alignmentFields } from './alignment-fields';

const HEADING_BLOCK_FIELD = 'headingBlock';

export const moduleHeadingBlockField = ({ isRequired = true } = {}) =>
  field.named('moduleHeadingBlock', {
    name: HEADING_BLOCK_FIELD,
    rules: isRequired ? [rule.required()] : [],
  });

export const pageHeadingBlockField = () => [
  field.named('pageHeadingBlock', {
    name: HEADING_BLOCK_FIELD,
    rules: [rule.required()],
  }),
  ...alignmentFields({
    allow: [CONTENT_ALIGNMENT.LEFT, CONTENT_ALIGNMENT.CENTER],
  }),
];
