import { faker } from '@faker-js/faker';
import { buildSectionDocumentMetadata } from '@web/metadata/section-document-metadata';
import { testDraftPageRouteContract } from '@web/testing/app/page-route-contract';
import { mockRouteParams } from '@web/testing/app/route-params';
import { customRenderAsync, screen } from '@web/testing/custom-render';
import { MOCK_SECTION_DOCUMENT_PAGE_STUB_TEST_ID } from '@web/testing/shared/page-stub/fixtures';

import DraftPrivacyDocumentPage, { generateMetadata } from './page';

faker.seed(6522);

const MOCK_SLUG = faker.lorem.slug();

const params = mockRouteParams({ slug: MOCK_SLUG });

vi.mock('@web/server/draft-preview/enter-draft-preview/enter-draft-preview');

vi.mock('@web/components/pages/section-document-page/section-document-page');

vi.mock(
  '@web/metadata/section-document-metadata/build-section-document-metadata',
);

const setup = customRenderAsync(DraftPrivacyDocumentPage, { params });

testDraftPageRouteContract({
  page: DraftPrivacyDocumentPage,
  generateMetadata,
  params,
  buildMetadata: buildSectionDocumentMetadata,
  buildMetadataArgs: ['page_privacyDocument', MOCK_SLUG],
});

describe(`<${DraftPrivacyDocumentPage.name}/>`, () => {
  it('renders the privacy document with the resolved slug', async () => {
    await setup();

    const page = screen.getByTestId(MOCK_SECTION_DOCUMENT_PAGE_STUB_TEST_ID);

    expect(page).toHaveTextContent(`page_privacyDocument:${MOCK_SLUG}`);
  });
});
