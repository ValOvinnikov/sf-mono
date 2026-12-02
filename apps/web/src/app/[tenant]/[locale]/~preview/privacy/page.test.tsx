import { buildSectionIndexMetadata } from '@web/metadata/section-index-metadata';
import { testDraftPageRouteContract } from '@web/testing/app/page-route-contract';
import { mockRouteParams } from '@web/testing/app/route-params';
import { customRenderAsync, screen } from '@web/testing/custom-render';
import { MOCK_SECTION_INDEX_PAGE_STUB_TEST_ID } from '@web/testing/shared/page-stub/fixtures';

import DraftPrivacyIndexRoute, { generateMetadata } from './page';

const params = mockRouteParams();

vi.mock('@web/server/draft-preview/enter-draft-preview/enter-draft-preview');

vi.mock('@web/components/pages/section-index-page/section-index-page');

vi.mock('@web/metadata/section-index-metadata/build-section-index-metadata');

const setup = customRenderAsync(DraftPrivacyIndexRoute, { params });

testDraftPageRouteContract({
  page: DraftPrivacyIndexRoute,
  generateMetadata,
  params,
  buildMetadata: buildSectionIndexMetadata,
  buildMetadataArgs: ['page_privacyIndex'],
});

describe(`<${DraftPrivacyIndexRoute.name}/>`, () => {
  it('renders the privacy hub', async () => {
    await setup();

    const page = screen.getByTestId(MOCK_SECTION_INDEX_PAGE_STUB_TEST_ID);

    expect(page).toHaveTextContent('page_privacyIndex');
  });
});
