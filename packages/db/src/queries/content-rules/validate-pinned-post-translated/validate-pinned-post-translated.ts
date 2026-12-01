import {
  CONTENT_LOOKUP_RULE,
  POST_SOURCE,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import {
  PINNED_POST_FIELD,
  POST_SOURCE_FIELD,
} from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import {
  reportWhen,
  type TContentRuleProblem,
} from '@shinefold/db/queries/content-rules/content-rule-check';
import { getCurrentDocument } from '@shinefold/db/queries/content-rules/current-documents';
import { readReferenceId } from '@shinefold/db/queries/content-rules/document-fields';
import { isPostPublished } from '@shinefold/db/queries/content-rules/published-post';
import { listTranslations } from '@shinefold/db/queries/content-rules/translation-group';
import { hasLength } from '@shinefold/utils/primitives';
import { toPublishedId } from '@shinefold/utils/sanity-document-id';

async function listPostLanguages(
  tenantId: string,
  postId: string,
): Promise<unknown[]> {
  const translations = await listTranslations(tenantId, postId);
  const [post, ...versions] = await Promise.all(
    [postId, ...translations.flatMap(({ id }) => (id ? [id] : []))].map((id) =>
      getCurrentDocument(tenantId, id),
    ),
  );

  return [
    post?.language,
    ...versions.flatMap((version) =>
      version && isPostPublished(version) ? [version.language] : [],
    ),
  ];
}

export async function validatePinnedPostTranslated(
  tenantId: string,
  document: TContentDocument,
  _defaultLanguage: TLocaleIsoCode,
  liveLanguages: readonly TLocaleIsoCode[],
): Promise<TContentRuleProblem[]> {
  const postId = readReferenceId(document[PINNED_POST_FIELD]);

  if (
    document[POST_SOURCE_FIELD] !== POST_SOURCE.PINNED ||
    !postId ||
    !hasLength(liveLanguages)
  ) {
    return [];
  }

  const postLanguages = await listPostLanguages(
    tenantId,
    toPublishedId(postId),
  );
  const languages = liveLanguages.filter(
    (language) => !postLanguages.includes(language),
  );

  return reportWhen(hasLength(languages), {
    path: [PINNED_POST_FIELD],
    code: CONTENT_LOOKUP_RULE.PINNED_POST_TRANSLATED,
    params: { languages },
  });
}
