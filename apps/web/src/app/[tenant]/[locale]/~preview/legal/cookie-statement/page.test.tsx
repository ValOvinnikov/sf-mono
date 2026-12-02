import { buildCookieStatementMetadata } from '@web/metadata/cookie-statement-metadata';
import { testDraftPageRouteContract } from '@web/testing/app/page-route-contract';
import { mockRouteParams } from '@web/testing/app/route-params';
import { customRenderAsync, screen } from '@web/testing/custom-render';

import DraftCookieStatementRoute, { generateMetadata } from './page';

const params = mockRouteParams();

vi.mock('@web/server/draft-preview/enter-draft-preview/enter-draft-preview');

vi.mock('@web/metadata/cookie-statement-metadata', () => ({
  buildCookieStatementMetadata: vi.fn(),
}));

vi.mock('@web/components/pages/cookie-statement-page', () => ({
  CookieStatementPage: () => <div data-testid="cookie-statement-page" />,
}));

const setup = customRenderAsync(DraftCookieStatementRoute, { params });

testDraftPageRouteContract({
  page: DraftCookieStatementRoute,
  generateMetadata,
  params,
  buildMetadata: buildCookieStatementMetadata,
  buildMetadataArgs: [],
});

describe(`<${DraftCookieStatementRoute.name}/>`, () => {
  it('renders the cookie statement', async () => {
    await setup();

    const page = screen.getByTestId('cookie-statement-page');

    expect(page).toBeVisible();
  });
});
