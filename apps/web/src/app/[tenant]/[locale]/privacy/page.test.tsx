import { buildSectionIndexMetadata } from '@web/metadata/section-index-metadata';
import { testPageRouteContract } from '@web/testing/app/page-route-contract';
import { mockRouteParams } from '@web/testing/app/route-params';
import { customRenderAsync, screen } from '@web/testing/custom-render';
import { MOCK_SECTION_INDEX_PAGE_STUB_TEST_ID } from '@web/testing/shared/page-stub/fixtures';

import PrivacyIndexRoute, { generateMetadata, revalidate } from './page';

const params = mockRouteParams();

vi.mock('@web/server/request-context/request-context');

vi.mock('@web/components/pages/section-index-page/section-index-page');

vi.mock('@web/metadata/section-index-metadata/build-section-index-metadata');

const setup = customRenderAsync(PrivacyIndexRoute, { params });

testPageRouteContract({
  page: PrivacyIndexRoute,
  generateMetadata,
  revalidate,
  params,
  buildMetadata: buildSectionIndexMetadata,
  buildMetadataArgs: ['page_privacyIndex'],
});

describe(`<${PrivacyIndexRoute.name}/>`, () => {
  it('renders the privacy hub', async () => {
    await setup();

    const page = screen.getByTestId(MOCK_SECTION_INDEX_PAGE_STUB_TEST_ID);

    expect(page).toHaveTextContent('page_privacyIndex');
  });
});
