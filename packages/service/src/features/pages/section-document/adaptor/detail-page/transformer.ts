import { toPageTranslations } from '@shinefold/service/shared/localization/page-translations/to-page-translations';
import { requireUnlessDraft } from '@shinefold/service/shared/transformers/draft/require-unless-draft';
import { resolveDraftHeadingBlock } from '@shinefold/service/shared/transformers/heading-block/resolve-draft-heading-block';
import { toHeadingAlignment } from '@shinefold/service/shared/transformers/heading-block/to-heading-alignment';
import { toPortableTextBody } from '@shinefold/service/shared/transformers/portable-text/to-portable-text-body';
import { resolveDraftSeo } from '@shinefold/service/shared/transformers/seo/resolve-draft-seo';
import type { InferResultType } from 'groqd';

import type { sectionDocumentPageQuery } from './query';
import type { TSectionDocumentDetail } from './types';

export type TRawSectionDocumentDetail = NonNullable<
  InferResultType<typeof sectionDocumentPageQuery>
>;

export function toSectionDocumentDetail(
  raw: TRawSectionDocumentDetail,
  isDraft: boolean,
): TSectionDocumentDetail {
  const {
    _id,
    _type,
    title,
    slug,
    kind,
    headingBlock,
    contentAlignment,
    body,
    seo,
    translations,
  } = raw;
  const read = { isDraft, documentType: _type };
  const documentTitle = requireUnlessDraft(title, 'title', '', read);

  return {
    id: _id,
    type: _type,
    title: documentTitle,
    slug,
    kind: requireUnlessDraft(kind ?? undefined, 'kind', undefined, read),
    headingBlock: headingBlock
      ? resolveDraftHeadingBlock(headingBlock, read)
      : undefined,
    headingAlignment: toHeadingAlignment(contentAlignment),
    body: toPortableTextBody(requireUnlessDraft(body, 'body', [], read)),
    seo: resolveDraftSeo(seo, documentTitle, read),
    translations: toPageTranslations(translations),
  };
}
