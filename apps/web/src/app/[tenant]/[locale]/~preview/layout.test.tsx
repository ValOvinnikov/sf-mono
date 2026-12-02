import { faker } from '@faker-js/faker';
import { DRAFT_PREVIEW_FRAME_TEST_ID } from '@web/constants/draft-preview';
import { enterDraftPreview } from '@web/server/draft-preview/enter-draft-preview/enter-draft-preview';
import { mockRouteParams } from '@web/testing/app/route-params';
import { customRenderAsync, screen } from '@web/testing/custom-render';
import { env } from '@web/utils/env/env';

import DraftPreviewLayout from './layout';

faker.seed(8481);

vi.mock('@web/server/draft-preview/enter-draft-preview/enter-draft-preview');
vi.mock('@web/utils/env/env');

const params = mockRouteParams();
const MOCK_CHILD_TEST_ID = 'draft-page';

const setup = customRenderAsync(DraftPreviewLayout, {
  params,
  children: <div data-testid={MOCK_CHILD_TEST_ID} />,
});

describe(`<${DraftPreviewLayout.name}/>`, () => {
  describe('with a platform address', () => {
    beforeEach(async () => {
      Object.assign(env, { PLATFORM_APP_URL: faker.internet.url() });
      await setup();
    });

    it('enters the draft preview before rendering', () => {
      expect(enterDraftPreview).toHaveBeenCalledWith(params);
    });

    it('frames the draft page so the platform can steer it', () => {
      const frame = screen.getByTestId(DRAFT_PREVIEW_FRAME_TEST_ID);
      const page = screen.getByTestId(MOCK_CHILD_TEST_ID);

      expect(frame).toContainElement(page);
    });
  });

  it('renders the draft page without a listener when no platform is configured', async () => {
    Object.assign(env, { PLATFORM_APP_URL: undefined });

    await setup();

    const page = screen.getByTestId(MOCK_CHILD_TEST_ID);
    const frame = screen.queryByTestId(DRAFT_PREVIEW_FRAME_TEST_ID);

    expect(page).toBeVisible();
    expect(frame).not.toBeInTheDocument();
  });
});
