import type { TLocaleIsoCode } from '@shinefold/config/constants';
import {
  buildTranslationReference,
  TRANSLATION_METADATA_TYPE,
} from '@shinefold/config/content-model';
import type { TranslationMetadata } from '@shinefold/config/content-model/generated/content-types';

import { STARTER_COPY_BY_LOCALE } from './copy/starter-copy';
import type { TQaDocumentUnion } from './qa-document';
import { QA_DOCUMENT_IDS } from './qa-document-ids';
import { buildStarterDocuments } from './starter-content';
import type { TStarterDocumentUnion } from './starter-document';
import { STARTER_DOCUMENT_IDS } from './starter-document-ids';
import type { TStarterDocument } from './starter-document-shape';
import { localizedText } from './starter-fields';
import { localizedHeadingText } from './starter-portable-text';

type TStarterInput = Parameters<typeof buildStarterDocuments>[0];

const TRANSLATED_IDS = new Set<string>([
  STARTER_DOCUMENT_IDS.HOME,
  STARTER_DOCUMENT_IDS.BLOG_WELCOME_POST,
]);

const translationGroup = (
  { _id, _type }: TStarterDocumentUnion,
  translatedId: string,
  defaultLocale: TLocaleIsoCode,
  locale: TLocaleIsoCode,
) =>
  ({
    _id: `${QA_DOCUMENT_IDS.TRANSLATION_GROUP_PREFIX}${_id}`,
    _type: TRANSLATION_METADATA_TYPE,
    schemaTypes: [_type],
    translations: [
      {
        ...buildTranslationReference(defaultLocale, _id, _type),
        _key: defaultLocale,
      },
      {
        ...buildTranslationReference(locale, translatedId, _type),
        _key: locale,
      },
    ],
  }) satisfies TStarterDocument<
    TranslationMetadata,
    'translations' | 'schemaTypes'
  >;

function withTranslatedCta(
  document: TQaDocumentUnion,
  locale: TLocaleIsoCode,
): TQaDocumentUnion {
  if (
    document._type !== 'module_cta' ||
    document._id !== STARTER_DOCUMENT_IDS.BLOG_CTA ||
    !document.headingBlock
  ) {
    return document;
  }
  const { heading, supportingText } = STARTER_COPY_BY_LOCALE[locale].blog.cta;
  const { headingBlock } = document;

  return {
    ...document,
    headingBlock: {
      ...headingBlock,
      heading: [
        ...(headingBlock.heading ?? []),
        ...localizedHeadingText(locale, heading),
      ],
      supportingText: [
        ...(headingBlock.supportingText ?? []),
        ...localizedText(locale, supportingText),
      ],
    },
  };
}

export function withHomeTranslation(
  documents: TQaDocumentUnion[],
  starter: TStarterInput,
  locale: TLocaleIsoCode,
): TQaDocumentUnion[] {
  const translations = buildStarterDocuments({ ...starter, locale })
    .filter(({ _id }) => TRANSLATED_IDS.has(_id))
    .flatMap((document) => {
      const translatedId = `${QA_DOCUMENT_IDS.TRANSLATION_PREFIX}${locale}.${document._id}`;

      return [
        { ...document, _id: translatedId },
        translationGroup(document, translatedId, starter.locale, locale),
      ];
    });

  return [
    ...documents.map((document) => withTranslatedCta(document, locale)),
    ...translations,
  ];
}
