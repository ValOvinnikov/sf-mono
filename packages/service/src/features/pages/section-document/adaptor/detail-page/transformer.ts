import { toPageTranslations } from '@shinefold/service/shared/localization/page-translations/to-page-translations';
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

  return {
    id: _id,
    type: _type,
    title,
    slug,
    kind,
    headingBlock: headingBlock
      ? resolveDraftHeadingBlock(headingBlock, read)
      : undefined,
    headingAlignment: toHeadingAlignment(contentAlignment),
    body: toPortableTextBody(body),
    seo: resolveDraftSeo(seo, title, read),
    translations: toPageTranslations(translations),
  };
}
