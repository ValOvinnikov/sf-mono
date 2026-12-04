import type { TLocaleIsoCode } from '@shinefold/config/constants';

import { buildQaNewsletterModule } from './qa-authored-modules';
import type { TQaDocumentUnion } from './qa-document';
import { QA_DOCUMENT_IDS } from './qa-document-ids';
import { STARTER_DOCUMENT_IDS } from './starter-document-ids';
import { moduleSlot } from './starter-fields';

export function withHomeNewsletter(
  documents: TQaDocumentUnion[],
  locale: TLocaleIsoCode,
): TQaDocumentUnion[] {
  return [
    ...documents.map((document) =>
      document._type === 'template_home' &&
      document._id === STARTER_DOCUMENT_IDS.HOME_TEMPLATE
        ? {
            ...document,
            modules: [
              ...(document.modules ?? []),
              moduleSlot(QA_DOCUMENT_IDS.NEWSLETTER, 'module_newsletter'),
            ],
          }
        : document,
    ),
    buildQaNewsletterModule(locale),
  ];
}
