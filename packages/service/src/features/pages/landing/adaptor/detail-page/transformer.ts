import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config';
import { toPageTranslations } from '@shinefold/service/shared/localization/page-translations/to-page-translations';
import { resolveDraftHeadingBlock } from '@shinefold/service/shared/transformers/heading-block/resolve-draft-heading-block';
import { toHeadingAlignment } from '@shinefold/service/shared/transformers/heading-block/to-heading-alignment';
import {
  toHeroSlot,
  toModule,
} from '@shinefold/service/shared/transformers/module/to-module';
import { resolveDraftSeo } from '@shinefold/service/shared/transformers/seo/resolve-draft-seo';

import type { TRawLandingPage } from './query';
import {
  findSectionRootIndex,
  toBreadcrumb,
  toSectionNavigation,
  type TRawSectionPage,
  type TRawSectionTreePage,
} from './section-navigation';
import type { TLandingAdjacentPages, TLandingPageDocument } from './types';

function toReadingOrder(
  page: TRawSectionPage & { children?: TMaybeNull<TRawSectionTreePage[]> },
): TRawSectionPage[] {
  return [page, ...(page.children ?? []).flatMap(toReadingOrder)];
}

function toAdjacentPages({
  sectionChain,
  showSectionNavigation,
}: TRawLandingPage): TMaybeUndefined<TLandingAdjacentPages> {
  const [current] = sectionChain;
  const sectionRoot = sectionChain[findSectionRootIndex(sectionChain)];
  if (
    showSectionNavigation === false ||
    !current ||
    !sectionRoot?.showPreviousNextLinks
  ) {
    return undefined;
  }

  const pages = (sectionRoot.children ?? [])
    .flatMap(toReadingOrder)
    .filter((page) => page._id === current._id || toBreadcrumb(page));
  const index = pages.findIndex(({ _id }) => _id === current._id);
  if (index < 0) return undefined;

  const previous = pages[index - 1];
  const next = pages[index + 1];
  if (!previous && !next) return undefined;

  return {
    previous: previous && toBreadcrumb(previous),
    next: next && toBreadcrumb(next),
  };
}

export function toLandingPage(
  raw: TRawLandingPage,
  isDraft: boolean,
): TLandingPageDocument {
  const read = { isDraft, documentType: 'page_landing' };
  const headingBlock = resolveDraftHeadingBlock(raw.headingBlock, read);

  return {
    id: raw._id,
    path: raw.path,
    headingBlock,
    headingAlignment: toHeadingAlignment(raw.contentAlignment),
    hero: toHeroSlot(raw.hero),
    modules: raw.modules.map(toModule),
    seo: resolveDraftSeo(raw.seo, headingBlock.heading, read),
    translations: toPageTranslations(raw.translations),
    sectionNavigation: toSectionNavigation(raw),
    adjacentPages: toAdjacentPages(raw),
  };
}
