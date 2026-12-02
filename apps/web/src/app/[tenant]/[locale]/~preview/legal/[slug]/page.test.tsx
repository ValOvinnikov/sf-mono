import { faker } from '@faker-js/faker';
import { buildSectionDocumentMetadata } from '@web/metadata/section-document-metadata';
import { testDraftPageRouteContract } from '@web/testing/app/page-route-contract';
import { mockRouteParams } from '@web/testing/app/route-params';
import { customRenderAsync, screen } from '@web/testing/custom-render';
import { MOCK_SECTION_DOCUMENT_PAGE_STUB_TEST_ID } from '@web/testing/shared/page-stub/fixtures';

import DraftLegalDocumentPage, { generateMetadata } from './page';

faker.seed(6522);

const MOCK_SLUG = faker.lorem.slug();

const params = mockRouteParams({ slug: MOCK_SLUG });

vi.mock('@web/server/draft-preview/enter-draft-preview/enter-draft-preview');

vi.mock('@web/components/pages/section-document-page/section-document-page');

vi.mock(
  '@web/metadata/section-document-metadata/build-section-document-metadata',
);

const setup = customRenderAsync(DraftLegalDocumentPage, { params });

testDraftPageRouteContract({
  page: DraftLegalDocumentPage,
  generateMetadata,
  params,
  buildMetadata: buildSectionDocumentMetadata,
  buildMetadataArgs: ['page_legalDocument', MOCK_SLUG],
});

describe(`<${DraftLegalDocumentPage.name}/>`, () => {
  it('renders the legal document with the resolved slug', async () => {
    await setup();

    const page = screen.getByTestId(MOCK_SECTION_DOCUMENT_PAGE_STUB_TEST_ID);

    expect(page).toHaveTextContent(`page_legalDocument:${MOCK_SLUG}`);
  });
});
