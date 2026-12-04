import {
  LOCALE_ISO_CODES,
  QA_FIXTURE,
  SITE_TYPE,
  type TLocaleIsoCode,
  type TQaFixture,
} from '@shinefold/config/constants';

import type { TStarterPlaceholderImageIds } from './growth-layer-shape';
import { withQaDeepGuides } from './qa-docs-pages';
import type { TQaDocumentUnion } from './qa-document';
import { QA_DOCUMENT_IDS } from './qa-document-ids';
import { buildQaEveryModule, buildQaGrowthModulePage } from './qa-module-pages';
import { buildQaPosts } from './qa-posts';
import {
  buildStarterDocuments,
  type TStarterSiteType,
} from './starter-content';
import { internalLink, navigationLink } from './starter-links';

export const QA_SITE_NAME = 'Shinefold QA';

type TQaFixtureSettings = {
  locale: TLocaleIsoCode;
  siteType: TStarterSiteType;
  hasEveryModule: boolean;
  hasGrowthModulePage: boolean;
};

const QA_FIXTURE_SETTINGS: Record<TQaFixture, TQaFixtureSettings> = {
  [QA_FIXTURE.GROWTH_EN]: {
    locale: LOCALE_ISO_CODES.EN,
    siteType: SITE_TYPE.BLOG,
    hasEveryModule: true,
    hasGrowthModulePage: false,
  },
  [QA_FIXTURE.GROWTH_NL]: {
    locale: LOCALE_ISO_CODES.NL,
    siteType: SITE_TYPE.BLOG,
    hasEveryModule: true,
    hasGrowthModulePage: false,
  },
  [QA_FIXTURE.FREE]: {
    locale: LOCALE_ISO_CODES.EN,
    siteType: SITE_TYPE.BLOG,
    hasEveryModule: false,
    hasGrowthModulePage: true,
  },
  [QA_FIXTURE.DOCS]: {
    locale: LOCALE_ISO_CODES.EN,
    siteType: SITE_TYPE.DOCS,
    hasEveryModule: false,
    hasGrowthModulePage: false,
  },
  [QA_FIXTURE.SCRATCH]: {
    locale: LOCALE_ISO_CODES.EN,
    siteType: SITE_TYPE.BLOG,
    hasEveryModule: false,
    hasGrowthModulePage: false,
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

export function buildQaFixtureDocuments({
  fixture,
  publishedAt,
  placeholderImages,
}: {
  fixture: TQaFixture;
  publishedAt: string;
  placeholderImages: TStarterPlaceholderImageIds;
}): TQaDocumentUnion[] {
  const { locale, siteType, hasEveryModule, hasGrowthModulePage } =
    QA_FIXTURE_SETTINGS[fixture];
  const starter = { siteName: QA_SITE_NAME, locale, publishedAt };
  const starterDocuments = buildStarterDocuments({ ...starter, siteType });

  if (siteType === SITE_TYPE.DOCS) {
    return withQaDeepGuides(starterDocuments, locale);
  }

  const blogDocuments = [
    ...starterDocuments,
    ...buildQaPosts(locale, publishedAt),
  ];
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

  return blogDocuments;
}
