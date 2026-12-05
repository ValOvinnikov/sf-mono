import { HTTP_STATUS } from '@shinefold/config';
import { suggestPostFields } from '@web/server/ai-suggestion/suggest-post-fields/suggest-post-fields';
import { suggestionRequestSchema } from '@web/server/ai-suggestion/suggestion-request/suggestion-request';
import { messageResponse } from '@web/server/message-response/message-response';
import { readStoreSkimRequest } from '@web/server/skim/read-store-skim-request/read-store-skim-request';
import { toTenantWriteContext } from '@web/server/tenant/tenant-sanity-context/tenant-sanity-context';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
// Leaves the reads and the allowance release room after SKIM_GENERATION_DEADLINE_MS; route segment config must be a literal.
export const maxDuration = 80;

export async function POST(request: Request): Promise<NextResponse> {
  const accepted = await readStoreSkimRequest(request, suggestionRequestSchema);
  if (accepted instanceof NextResponse) return accepted;
  const { body, tenant, apiKey } = accepted;

  const result = await suggestPostFields(
    body,
    apiKey,
    toTenantWriteContext(tenant),
  );
  if (!result.isSuggested) {
    return messageResponse(result.message, result.status);
  }

  const { suggestions, unfilled } = result;
  return NextResponse.json(
    { ok: true, suggestions, unfilled },
    { status: HTTP_STATUS.OK },
  );
}
