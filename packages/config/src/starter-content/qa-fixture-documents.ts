import {
  LOCALE_ISO_CODES,
  QA_FIXTURE,
  SITE_TYPE,
  type TLocaleIsoCode,
  type TQaFixture,
} from '@shinefold/config/constants';

import type { TStarterPlaceholderImageIds } from './growth-layer-shape';
import { buildQaAuthoredModules } from './qa-authored-modules';
import { buildQaBorrowedModules } from './qa-borrowed-modules';
import { buildQaDocsPages } from './qa-docs-pages';
import type { TQaDocumentUnion } from './qa-document';
import { QA_DOCUMENT_IDS } from './qa-document-ids';
import { buildQaModulePages } from './qa-module-pages';
import { buildQaPosts, QA_POST_IDS } from './qa-posts';
import {
  buildStarterDocuments,
  type TStarterSiteType,
} from './starter-content';
import { internalLink, navigationLink } from './starter-links';

const QA_SITE_NAME = 'Shinefold QA';

type TQaFixtureSettings = {
  locale: TLocaleIsoCode;
  siteType: TStarterSiteType;
  hasEveryModule: boolean;
};

const QA_FIXTURE_SETTINGS: Record<TQaFixture, TQaFixtureSettings> = {
  [QA_FIXTURE.GROWTH_EN]: {
    locale: LOCALE_ISO_CODES.EN,
    siteType: SITE_TYPE.BLOG,
    hasEveryModule: true,
  },
  [QA_FIXTURE.GROWTH_NL]: {
    locale: LOCALE_ISO_CODES.NL,
    siteType: SITE_TYPE.BLOG,
    hasEveryModule: true,
  },
  [QA_FIXTURE.FREE]: {
    locale: LOCALE_ISO_CODES.EN,
    siteType: SITE_TYPE.BLOG,
    hasEveryModule: false,
  },
  [QA_FIXTURE.DOCS]: {
    locale: LOCALE_ISO_CODES.EN,
    siteType: SITE_TYPE.DOCS,
    hasEveryModule: false,
  },
  [QA_FIXTURE.SCRATCH]: {
    locale: LOCALE_ISO_CODES.EN,
    siteType: SITE_TYPE.BLOG,
    hasEveryModule: false,
  },
};

function withModulesNavigation(
  documents: TQaDocumentUnion[],
  locale: TLocaleIsoCode,
): TQaDocumentUnion[] {
  return [
    ...documents.map((document) =>
      document._type === 'settings_navigation'
        ? {
            ...document,
            items: [
              ...(document.items ?? []),
              navigationLink(QA_DOCUMENT_IDS.MODULES_LINK),
            ],
          }
        : document,
    ),
    internalLink(
      QA_DOCUMENT_IDS.MODULES_LINK,
      'Modules',
      locale,
      QA_DOCUMENT_IDS.MODULES_PAGE,
    ),
  ];
}

function buildEveryModule({
  starter,
  placeholderImages,
  existingIds,
}: Parameters<typeof buildQaBorrowedModules>[0]): TQaDocumentUnion[] {
  const { locale } = starter;

  return [
    ...buildQaBorrowedModules({ starter, placeholderImages, existingIds }),
    ...buildQaAuthoredModules(locale, QA_POST_IDS),
    ...buildQaModulePages(locale),
  ];
}

export function buildQaFixtureDocuments({
  fixture,
  publishedAt,
  placeholderImages,
}: {
  fixture: TQaFixture;
  publishedAt: string;
  placeholderImages: TStarterPlaceholderImageIds;
}): TQaDocumentUnion[] {
  const { locale, siteType, hasEveryModule } = QA_FIXTURE_SETTINGS[fixture];
  const starter = { siteName: QA_SITE_NAME, locale, publishedAt };
  const starterDocuments = buildStarterDocuments({ ...starter, siteType });

  if (siteType === SITE_TYPE.DOCS) {
    return [...starterDocuments, ...buildQaDocsPages(locale)];
  }

  const blogDocuments = [
    ...starterDocuments,
    ...buildQaPosts(locale, publishedAt),
  ];
  if (!hasEveryModule) return blogDocuments;

  return [
    ...withModulesNavigation(blogDocuments, locale),
    ...buildEveryModule({
      starter,
      placeholderImages,
      existingIds: new Set(blogDocuments.map(({ _id }) => _id)),
    }),
  ];
}
