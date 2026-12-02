import {
  MOCK_REVALIDATE_SECRET,
  MOCK_WEB_APP_URL,
} from '@platform/testing/env/fixtures';
import { mockedEnv } from '@platform/testing/env/mocked-env';
import { HTTP_STATUS } from '@shinefold/config/constants';
import type { Mock } from 'vitest';

export const stubWebRevalidateFetch = (fetchMock: Mock<typeof fetch>): void => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response(null, { status: HTTP_STATUS.OK }));
  vi.stubGlobal('fetch', fetchMock);
  mockedEnv.WEB_APP_URL = MOCK_WEB_APP_URL;
  mockedEnv.SITE_CONFIG_REVALIDATE_SECRET = MOCK_REVALIDATE_SECRET;
};
