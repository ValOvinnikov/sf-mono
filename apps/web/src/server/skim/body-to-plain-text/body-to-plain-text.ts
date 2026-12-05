import type { ArticleText } from '@shinefold/config';
import { toBlockText } from '@shinefold/utils/portable-text';
import { hasLength } from '@shinefold/utils/primitives';

export const bodyToPlainText = (body: ArticleText): string =>
  body
    .filter((block) => block._type === 'block')
    .map(toBlockText)
    .filter((text) => hasLength(text.trim()))
    .join('\n\n');
