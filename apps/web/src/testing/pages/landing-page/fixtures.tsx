import {
  LOCALE_ISO_CODES,
  CONTENT_ALIGNMENT,
} from '@shinefold/config/constants';
import type {
  TLandingAdjacentPages,
  TLandingPage,
  TLandingSectionNavigation,
} from '@shinefold/service';
import { mockSanityImage } from '@web/testing/modules/hero/fixtures';
import { mockSeo } from '@web/testing/shared/seo/fixtures';

export const MOCK_SECTION_ROOT_PATH = 'modules';
export const MOCK_SECTION_FAQ_PATH = `${MOCK_SECTION_ROOT_PATH}/faq`;
export const MOCK_SECTION_PRICING_PATH = `${MOCK_SECTION_ROOT_PATH}/pricing`;
export const MOCK_SECTION_ROOT_TITLE = 'Modules';
export const MOCK_SECTION_FAQ_TITLE = 'FAQ';
export const MOCK_SECTION_PRICING_TITLE = 'Pricing';
export const MOCK_SECTION_PRICING_PLANS_PATH = `${MOCK_SECTION_PRICING_PATH}/plans`;
export const MOCK_SECTION_PRICING_PLANS_TITLE = 'Plans';
export const MOCK_SECTION_PRICING_TIERS_PATH = `${MOCK_SECTION_PRICING_PATH}/tiers`;
export const MOCK_SECTION_PRICING_TIERS_TITLE = 'Tiers';
export const MOCK_SECTION_SUPPORT_PATH = `${MOCK_SECTION_ROOT_PATH}/support`;
export const MOCK_SECTION_SUPPORT_TITLE = 'Support';
const MOCK_SECTION_SUPPORT_CONTACT_PATH = `${MOCK_SECTION_SUPPORT_PATH}/contact`;
export const MOCK_SECTION_SUPPORT_CONTACT_TITLE = 'Contact';

export const MOCK_LANDING_PAGE_OG_IMAGE = mockSanityImage();

export const MOCK_LANDING_PAGE: TLandingPage = {
  id: 'about-us',
  path: 'about-us',
  translations: [{ language: LOCALE_ISO_CODES.EN, slug: 'about-us' }],
  headingAlignment: CONTENT_ALIGNMENT.LEFT,
  headingBlock: { heading: 'About Us', supportingText: undefined },
  hero: undefined,
  modules: [],
  faqs: [],
  sectionNavigation: undefined,
  adjacentPages: undefined,
  seo: mockSeo({
    title: 'About Us',
    description: 'Who we are.',
    ogTitle: 'About Us OG',
    ogDescription: 'Who we are OG.',
    ogImage: MOCK_LANDING_PAGE_OG_IMAGE,
  }),
};

export const mockLandingSectionNavigation = (
  overrides: Partial<TLandingSectionNavigation> = {},
): TLandingSectionNavigation => {
  return {
    title: null,
    root: {
      title: MOCK_SECTION_ROOT_TITLE,
      path: MOCK_SECTION_ROOT_PATH,
      isCurrent: false,
    },
    pages: [
      {
        title: MOCK_SECTION_FAQ_TITLE,
        path: MOCK_SECTION_FAQ_PATH,
        isCurrent: true,
      },
      {
        title: MOCK_SECTION_PRICING_TITLE,
        path: MOCK_SECTION_PRICING_PATH,
        isCurrent: false,
      },
    ],
    breadcrumbs: [
      { title: MOCK_SECTION_ROOT_TITLE, path: MOCK_SECTION_ROOT_PATH },
      { title: MOCK_SECTION_FAQ_TITLE, path: MOCK_SECTION_FAQ_PATH },
    ],
    parentSection: undefined,
    ...overrides,
  };
};

const isInBranch = (path: string, currentPath: string) =>
  currentPath === path || currentPath.startsWith(`${path}/`);

const mockSectionPage = (title: string, path: string, currentPath: string) => ({
  title,
  path,
  isCurrent: isInBranch(path, currentPath),
});

export const mockGroupedLandingSectionNavigation = ({
  currentPath = MOCK_SECTION_PRICING_PLANS_PATH,
  pricingPlansTitle = MOCK_SECTION_PRICING_PLANS_TITLE,
}: {
  currentPath?: string;
  pricingPlansTitle?: string;
} = {}): TLandingSectionNavigation =>
  mockLandingSectionNavigation({
    root: {
      title: MOCK_SECTION_ROOT_TITLE,
      path: MOCK_SECTION_ROOT_PATH,
      isCurrent: currentPath === MOCK_SECTION_ROOT_PATH,
    },
    pages: [
      mockSectionPage(
        MOCK_SECTION_FAQ_TITLE,
        MOCK_SECTION_FAQ_PATH,
        currentPath,
      ),
      {
        ...mockSectionPage(
          MOCK_SECTION_PRICING_TITLE,
          MOCK_SECTION_PRICING_PATH,
          currentPath,
        ),
        pages: [
          mockSectionPage(
            pricingPlansTitle,
            MOCK_SECTION_PRICING_PLANS_PATH,
            currentPath,
          ),
          mockSectionPage(
            MOCK_SECTION_PRICING_TIERS_TITLE,
            MOCK_SECTION_PRICING_TIERS_PATH,
            currentPath,
          ),
        ],
      },
      {
        ...mockSectionPage(
          MOCK_SECTION_SUPPORT_TITLE,
          MOCK_SECTION_SUPPORT_PATH,
          currentPath,
        ),
        pages: [
          mockSectionPage(
            MOCK_SECTION_SUPPORT_CONTACT_TITLE,
            MOCK_SECTION_SUPPORT_CONTACT_PATH,
            currentPath,
          ),
        ],
      },
    ],
  });

export const mockLandingAdjacentPages = (
  overrides: Partial<TLandingAdjacentPages> = {},
): TLandingAdjacentPages => ({
  previous: { title: MOCK_SECTION_ROOT_TITLE, path: MOCK_SECTION_ROOT_PATH },
  next: { title: MOCK_SECTION_PRICING_TITLE, path: MOCK_SECTION_PRICING_PATH },
  ...overrides,
});
