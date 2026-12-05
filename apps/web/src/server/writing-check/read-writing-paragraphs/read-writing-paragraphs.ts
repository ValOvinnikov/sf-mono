import type { TMaybeUndefined } from '@shinefold/config';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { toBlockText } from '@shinefold/utils/portable-text';
import { countWords, hasLength } from '@shinefold/utils/primitives';
import { WRITING_CHECK_WORDS_PER_ASSIST } from '@web/constants/writing-check';
import { isStorePost } from '@web/server/ai-suggestion/read-suggestion-source/store-post';
import type { TSkimPostRequest } from '@web/server/skim/go-live-request/go-live-request';
import { sumBy } from 'remeda';

export type TWritingParagraph = { key: string; text: string };

export type TWritingSource = {
  postLanguage: TMaybeUndefined<TLocaleIsoCode>;
  paragraphs: TWritingParagraph[];
};

export const readWritingParagraphs = async ({
  tenantId,
  postId,
}: TSkimPostRequest): Promise<TMaybeUndefined<TWritingSource>> => {
  const entry = await queries.contentDocuments.getContentDocument(
    tenantId,
    postId,
    CONTENT_COPY.DRAFT,
  );
  const post = entry?.document;
  if (!post || !isStorePost(post)) return undefined;

  const paragraphs = (post.content ?? []).flatMap((block) => {
    if (block._type !== 'block') return [];
    const text = toBlockText(block);
    return hasLength(text.trim()) ? [{ key: block._key, text }] : [];
  });
  return { postLanguage: post.language, paragraphs };
};

export const countWritingCheckAssists = (
  paragraphs: readonly TWritingParagraph[],
): number =>
  Math.ceil(
    sumBy(paragraphs, ({ text }) => countWords(text)) /
      WRITING_CHECK_WORDS_PER_ASSIST,
  );
