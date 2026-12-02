import { buildTopicIndexMetadata } from '@web/metadata/topic-index-metadata';
import { testDraftPageRouteContract } from '@web/testing/app/page-route-contract';
import { mockRouteParams } from '@web/testing/app/route-params';
import { customRenderAsync, screen } from '@web/testing/custom-render';

import DraftTopicIndexRoute, { generateMetadata } from './page';

const params = mockRouteParams();

vi.mock('@web/server/draft-preview/enter-draft-preview/enter-draft-preview');

vi.mock('@web/metadata/topic-index-metadata', () => ({
  buildTopicIndexMetadata: vi.fn(),
}));

vi.mock('@web/components/pages/topic-index-page', () => ({
  TopicIndexPage: () => <div data-testid="topic-index-page" />,
}));

const setup = customRenderAsync(DraftTopicIndexRoute, { params });

testDraftPageRouteContract({
  page: DraftTopicIndexRoute,
  generateMetadata,
  params,
  buildMetadata: buildTopicIndexMetadata,
  buildMetadataArgs: [],
});

describe(`<${DraftTopicIndexRoute.name}/>`, () => {
  it('renders TopicIndexPage', async () => {
    await setup();

    const topicIndexPage = screen.getByTestId('topic-index-page');

    expect(topicIndexPage).toBeVisible();
  });
});
