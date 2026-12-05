import { faker } from '@faker-js/faker';
import { AI_ASSIST_FIELD, HTTP_STATUS } from '@shinefold/config/constants';
import { MOCK_POSTGRES_CONTENT_STORE } from '@shinefold/db/testing/tenants/content-store';
import { suggestPostFields } from '@web/server/ai-suggestion/suggest-post-fields/suggest-post-fields';
import { suggestionRequestSchema } from '@web/server/ai-suggestion/suggestion-request/suggestion-request';
import { readStoreSkimRequest } from '@web/server/skim/read-store-skim-request/read-store-skim-request';
import { toTenantWriteContext } from '@web/server/tenant/tenant-sanity-context/tenant-sanity-context';
import {
  MOCK_SUGGESTION_API_KEY,
  mockShortText,
  mockSuggestionRequest,
} from '@web/testing/server/ai-suggestion/fixtures';
import {
  MOCK_TENANT_ID,
  MOCK_TENANT_STORE_CONTEXT,
  mockTenant,
} from '@web/testing/shared/tenant/fixtures';
import { NextResponse } from 'next/server';

import { POST } from './route';

vi.mock('@shinefold/db', () => ({ queries: {} }));
vi.mock('@web/server/ai-suggestion/suggest-post-fields/suggest-post-fields');
vi.mock('@web/server/skim/read-store-skim-request/read-store-skim-request');
vi.mock('@web/server/tenant/tenant-sanity-context/tenant-sanity-context');

faker.seed(8905);

const MOCK_REQUEST = new Request(faker.internet.url());
const MOCK_BODY = mockSuggestionRequest();
const MOCK_TENANT = mockTenant(MOCK_POSTGRES_CONTENT_STORE);
const MOCK_WRITE_CONTEXT = {
  tenant: MOCK_TENANT_STORE_CONTEXT,
  tenantId: MOCK_TENANT_ID,
  isActive: true,
};
const MOCK_SUGGESTIONS = { [AI_ASSIST_FIELD.META_TITLE]: mockShortText() };
const MOCK_UNFILLED = [AI_ASSIST_FIELD.META_DESCRIPTION];
const MOCK_REFUSAL_MESSAGE = faker.lorem.sentence();

describe(POST, () => {
  beforeEach(() => {
    vi.mocked(readStoreSkimRequest).mockResolvedValue({
      body: MOCK_BODY,
      tenant: MOCK_TENANT,
      readTenant: MOCK_TENANT_STORE_CONTEXT,
      apiKey: MOCK_SUGGESTION_API_KEY,
    });
    vi.mocked(toTenantWriteContext).mockReturnValue(MOCK_WRITE_CONTEXT);
    vi.mocked(suggestPostFields).mockResolvedValue({
      isSuggested: true,
      suggestions: MOCK_SUGGESTIONS,
      unfilled: MOCK_UNFILLED,
    });
  });

  it("answers with each field's suggestion and the fields left unfilled", async () => {
    const response = await POST(MOCK_REQUEST);

    expect(response.status).toBe(HTTP_STATUS.OK);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      suggestions: MOCK_SUGGESTIONS,
      unfilled: MOCK_UNFILLED,
    });
    expect(readStoreSkimRequest).toHaveBeenCalledWith(
      MOCK_REQUEST,
      suggestionRequestSchema,
    );
    expect(suggestPostFields).toHaveBeenCalledWith(
      MOCK_BODY,
      MOCK_SUGGESTION_API_KEY,
      MOCK_WRITE_CONTEXT,
    );
  });

  it('relays a refused request without suggesting anything', async () => {
    const refusal = new NextResponse(null, {
      status: HTTP_STATUS.UNAUTHORIZED,
    });
    vi.mocked(readStoreSkimRequest).mockResolvedValue(refusal);

    const response = await POST(MOCK_REQUEST);

    expect(response).toBe(refusal);
    expect(suggestPostFields).not.toHaveBeenCalled();
  });

  it('relays the refusal of a suggestion it could not write', async () => {
    vi.mocked(suggestPostFields).mockResolvedValue({
      isSuggested: false,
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
