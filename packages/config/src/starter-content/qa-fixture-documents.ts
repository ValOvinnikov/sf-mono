import {
  SITE_TYPE,
  type TLocaleIsoCode,
  type TQaFixture,
} from '@shinefold/config/constants';

import type { TStarterPlaceholderImageIds } from './growth-layer-shape';
import { withQaDeepGuides } from './qa-docs-pages';
import type { TQaDocumentUnion } from './qa-document';
import { QA_DOCUMENT_IDS } from './qa-document-ids';
import { QA_FIXTURE_SETTINGS } from './qa-fixture-settings';
import { withHomeNewsletter } from './qa-home-newsletter';
import { withHomeTranslation } from './qa-home-translation';
import { buildQaEveryModule, buildQaGrowthModulePage } from './qa-module-pages';
import { buildQaPosts } from './qa-posts';
import { buildStarterDocuments } from './starter-content';
import { internalLink, navigationLink } from './starter-links';

export const QA_SITE_NAME = 'Shinefold QA';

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

export function buildQaFixtureDocuments({
  fixture,
  publishedAt,
  placeholderImages,
}: {
  fixture: TQaFixture;
  publishedAt: string;
  placeholderImages: TStarterPlaceholderImageIds;
}): TQaDocumentUnion[] {
  const {
    locale,
    siteType,
    hasEveryModule,
    hasGrowthModulePage,
    hasHomeNewsletter,
    homeTranslationLocale,
  } = QA_FIXTURE_SETTINGS[fixture];
  const starter = { siteName: QA_SITE_NAME, locale, publishedAt };
  const starterDocuments = buildStarterDocuments({ ...starter, siteType });

  if (siteType === SITE_TYPE.DOCS) {
    return withQaDeepGuides(starterDocuments, locale);
  }

  const postDocuments = [
    ...starterDocuments,
    ...buildQaPosts(locale, publishedAt),
  ];
  const blogDocuments = homeTranslationLocale
    ? withHomeTranslation(
        postDocuments,
        { ...starter, siteType },
        homeTranslationLocale,
      )
    : postDocuments;
  const moduleInput = {
    starter,
    placeholderImages,
    existingIds: new Set(blogDocuments.map(({ _id }) => _id)),
  };

  if (hasEveryModule) {
    return [
      ...withModulesNavigation(blogDocuments, locale),
      ...buildQaEveryModule(moduleInput),
    ];
  }
  if (hasGrowthModulePage) {
    return [...blogDocuments, ...buildQaGrowthModulePage(moduleInput)];
  }

  if (hasHomeNewsletter) {
    return withHomeNewsletter(blogDocuments, locale);
  }

  return blogDocuments;
}
