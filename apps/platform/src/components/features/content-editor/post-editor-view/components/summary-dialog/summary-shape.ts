import { readRichTextShape } from '@platform/components/features/content-editor/fields/rich-text-field';
import { POST_TAKEAWAYS_SUMMARY_FIELD } from '@shinefold/config/content-model';
import { postTakeawaysType } from '@shinefold/config/content-model/objects/post-takeaways';

const summaryField = postTakeawaysType.fields.find(
  ({ name }) => name === POST_TAKEAWAYS_SUMMARY_FIELD,
);

export const SUMMARY_SHAPE = summaryField && readRichTextShape(summaryField);
