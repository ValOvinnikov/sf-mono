import type { Blog_tag, Blog_topic, TMaybeUndefined } from '@shinefold/config';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import {
  readLocalizedString,
  TITLE_FIELD,
} from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { isStorePost } from '@web/server/ai-assistance/store-post/store-post';
import {
  readSuggestionImage,
  toSuggestionImage,
  type TSuggestionImage,
} from '@web/server/ai-suggestion/read-suggestion-source/read-suggestion-image';
import type { TSuggestionTerm } from '@web/server/ai-suggestion/read-suggestion-source/suggestion-term';
import type { TSuggestionRequest } from '@web/server/ai-suggestion/suggestion-request/suggestion-request';
import { bodyToPlainText } from '@web/server/skim/body-to-plain-text/body-to-plain-text';

export type TSuggestionSource = {
  title: string;
  bodyText: string;
  topics: TSuggestionTerm[];
  tags: TSuggestionTerm[];
  image: TMaybeUndefined<TSuggestionImage>;
};

const readTerms = async (
  { tenantId, language, fields }: TSuggestionRequest,
  field: typeof AI_ASSIST_FIELD.TOPIC | typeof AI_ASSIST_FIELD.TAGS,
  type: Blog_topic['_type'] | Blog_tag['_type'],
): Promise<TSuggestionTerm[]> => {
  if (!fields.includes(field)) return [];

  const entries = await queries.contentDocuments.listContentDocuments(
    tenantId,
    CONTENT_COPY.PUBLISHED,
    type,
  );
  return entries.flatMap(({ document }) => {
    const title = readLocalizedString(document[TITLE_FIELD], language);
    return title ? [{ id: document._id, title }] : [];
  });
};

const readAssetSource = async ({
  tenantId,
  assetId,
}: TSuggestionRequest): Promise<TMaybeUndefined<TSuggestionSource>> => {
  if (!assetId) return undefined;

  const [asset] = await queries.contentAssets.listContentAssetsByIds(tenantId, [
    assetId,
  ]);
  if (!asset) return undefined;

  return {
    title: '',
    bodyText: '',
    topics: [],
    tags: [],
    image: toSuggestionImage(asset, ''),
  };
};

export const readSuggestionSource = async (
  request: TSuggestionRequest,
): Promise<TMaybeUndefined<TSuggestionSource>> => {
  const { tenantId, postId, fields, imageKey } = request;
  if (!postId) return readAssetSource(request);

  const entry = await queries.contentDocuments.getContentDocument(
    tenantId,
    postId,
    CONTENT_COPY.DRAFT,
  );
  const post = entry?.document;
  if (!post || !isStorePost(post)) return undefined;

  const [topics, tags, image] = await Promise.all([
    readTerms(request, AI_ASSIST_FIELD.TOPIC, 'blog_topic'),
    readTerms(request, AI_ASSIST_FIELD.TAGS, 'blog_tag'),
    fields.includes(AI_ASSIST_FIELD.IMAGE_ALT)
      ? readSuggestionImage(tenantId, post, imageKey)
      : undefined,
  ]);

  return {
    title: post.title ?? '',
    bodyText: bodyToPlainText(post.content ?? []),
    topics,
    tags,
    image,
  };
};
