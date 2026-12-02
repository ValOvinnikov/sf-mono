import { buildTagIndexMetadata } from '@web/metadata/tag-index-metadata';
import { testDraftPageRouteContract } from '@web/testing/app/page-route-contract';
import { mockRouteParams } from '@web/testing/app/route-params';
import { customRenderAsync, screen } from '@web/testing/custom-render';

import DraftTagIndexRoute, { generateMetadata } from './page';

const params = mockRouteParams();

vi.mock('@web/server/draft-preview/enter-draft-preview/enter-draft-preview');

vi.mock('@web/metadata/tag-index-metadata', () => ({
  buildTagIndexMetadata: vi.fn(),
}));

vi.mock('@web/components/pages/tag-index-page', () => ({
  TagIndexPage: () => <div data-testid="tag-index-page" />,
}));

const setup = customRenderAsync(DraftTagIndexRoute, { params });

testDraftPageRouteContract({
  page: DraftTagIndexRoute,
  generateMetadata,
  params,
  buildMetadata: buildTagIndexMetadata,
  buildMetadataArgs: [],
});

describe(`<${DraftTagIndexRoute.name}/>`, () => {
  it('renders TagIndexPage', async () => {
    await setup();

    const tagIndexPage = screen.getByTestId('tag-index-page');

    expect(tagIndexPage).toBeVisible();
  });
});
