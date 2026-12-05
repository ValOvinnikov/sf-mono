import { faker } from '@faker-js/faker';
import { HTTP_STATUS } from '@shinefold/config/constants';
import { readStoreSkimRequest } from '@web/server/skim/read-store-skim-request/read-store-skim-request';
import { toTenantWriteContext } from '@web/server/tenant/tenant-sanity-context/tenant-sanity-context';
import { checkPostWriting } from '@web/server/writing-check/check-post-writing/check-post-writing';
import { writingCheckRequestSchema } from '@web/server/writing-check/writing-check-request/writing-check-request';
import { MOCK_SUGGESTION_API_KEY } from '@web/testing/server/ai-suggestion/fixtures';
import { mockStoreSkimRequest } from '@web/testing/server/skim/fixtures';
import {
  mockWritingCheckRequest,
  mockWritingFix,
} from '@web/testing/server/writing-check/fixtures';
import { mockTenantWriteContext } from '@web/testing/shared/tenant/fixtures';
import { NextResponse } from 'next/server';

import { POST } from './route';

vi.mock('@shinefold/db', () => ({ queries: {} }));
vi.mock('@web/server/writing-check/check-post-writing/check-post-writing');
vi.mock('@web/server/skim/read-store-skim-request/read-store-skim-request');
vi.mock('@web/server/tenant/tenant-sanity-context/tenant-sanity-context');

faker.seed(8936);

const MOCK_REQUEST = new Request(faker.internet.url());
const MOCK_BODY = mockWritingCheckRequest();
const MOCK_WRITE_CONTEXT = mockTenantWriteContext();
const MOCK_FIXES = [mockWritingFix()];
const MOCK_REFUSAL_MESSAGE = faker.lorem.sentence();

describe(POST, () => {
  beforeEach(() => {
    vi.mocked(readStoreSkimRequest).mockResolvedValue(
      mockStoreSkimRequest(MOCK_BODY),
    );
    vi.mocked(toTenantWriteContext).mockReturnValue(MOCK_WRITE_CONTEXT);
    vi.mocked(checkPostWriting).mockResolvedValue({
      isChecked: true,
      fixes: MOCK_FIXES,
    });
  });

  it('answers with the list of fixes', async () => {
    const response = await POST(MOCK_REQUEST);

    expect(response.status).toBe(HTTP_STATUS.OK);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      fixes: MOCK_FIXES,
    });
    expect(readStoreSkimRequest).toHaveBeenCalledWith(
      MOCK_REQUEST,
      writingCheckRequestSchema,
    );
    expect(checkPostWriting).toHaveBeenCalledWith(
      MOCK_BODY,
      MOCK_SUGGESTION_API_KEY,
      MOCK_WRITE_CONTEXT,
    );
  });

  it('relays a refused request without checking anything', async () => {
    const refusal = new NextResponse(null, {
      status: HTTP_STATUS.UNAUTHORIZED,
    });
    vi.mocked(readStoreSkimRequest).mockResolvedValue(refusal);

    const response = await POST(MOCK_REQUEST);

    expect(response).toBe(refusal);
    expect(checkPostWriting).not.toHaveBeenCalled();
  });

  it('relays the refusal of a check it could not run', async () => {
    vi.mocked(checkPostWriting).mockResolvedValue({
      isChecked: false,
      message: MOCK_REFUSAL_MESSAGE,
      status: HTTP_STATUS.FORBIDDEN,
    });

    const response = await POST(MOCK_REQUEST);

    expect(response.status).toBe(HTTP_STATUS.FORBIDDEN);
    await expect(response.json()).resolves.toEqual({
      message: MOCK_REFUSAL_MESSAGE,
    });
  });
});
