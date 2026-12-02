import type { TContentType } from '@shinefold/config/content-model/format';
import {
  articleTextType,
  expandableSectionTextType,
} from '@shinefold/config/content-model/rich-text/article-text';
import {
  headingTextType,
  listedTextType,
  paragraphTextType,
} from '@shinefold/config/content-model/rich-text/listed-text';

export const richTextContentTypes: readonly TContentType[] = [
  articleTextType,
  paragraphTextType,
  listedTextType,
  expandableSectionTextType,
  headingTextType,
];
