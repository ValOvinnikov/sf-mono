import { buildPostIndexMetadata } from '@web/metadata/post-index-metadata';
import { testPageRouteContract } from '@web/testing/app/page-route-contract';
import { mockRouteParams } from '@web/testing/app/route-params';
import { customRenderAsync, screen } from '@web/testing/custom-render';
import { MOCK_POST_INDEX_PAGE_STUB_TEST_ID } from '@web/testing/shared/page-stub/fixtures';

import PostIndexRoute, { generateMetadata, revalidate } from './page';

const FIRST_PAGE = 1;

const params = mockRouteParams();

vi.mock('@web/server/request-context/request-context');

vi.mock('@web/metadata/post-index-metadata/build-post-index-metadata');

vi.mock('@web/components/pages/post-index-page/post-index-page');

const setup = customRenderAsync(PostIndexRoute, { params });

testPageRouteContract({
  page: PostIndexRoute,
  generateMetadata,
  revalidate,
  params,
  buildMetadata: buildPostIndexMetadata,
  buildMetadataArgs: [FIRST_PAGE],
});

describe(`<${PostIndexRoute.name}/>`, () => {
  it('renders PostIndexPage for page 1', async () => {
    await setup();

    const postIndexPage = screen.getByTestId(MOCK_POST_INDEX_PAGE_STUB_TEST_ID);

    expect(postIndexPage).toHaveTextContent(String(FIRST_PAGE));
  });
});
