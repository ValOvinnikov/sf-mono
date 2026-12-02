import { buildHomePageMetadata } from '@web/metadata/home-page-metadata';
import { testDraftPageRouteContract } from '@web/testing/app/page-route-contract';
import { mockRouteParams } from '@web/testing/app/route-params';
import { customRenderAsync, screen } from '@web/testing/custom-render';

import DraftHomeRoute, { generateMetadata } from './page';

const params = mockRouteParams();

vi.mock('@web/server/draft-preview/enter-draft-preview/enter-draft-preview');

vi.mock('@web/metadata/home-page-metadata', () => ({
  buildHomePageMetadata: vi.fn(),
}));

vi.mock('@web/components/pages/home-page', () => ({
  HomePage: () => <div data-testid="home-page" />,
}));

const setup = customRenderAsync(DraftHomeRoute, { params });

testDraftPageRouteContract({
  page: DraftHomeRoute,
  generateMetadata,
  params,
  buildMetadata: buildHomePageMetadata,
  buildMetadataArgs: [],
});

describe(`<${DraftHomeRoute.name}/>`, () => {
  it('renders HomePage', async () => {
    await setup();

    const homePage = screen.getByTestId('home-page');

    expect(homePage).toBeVisible();
  });
});
