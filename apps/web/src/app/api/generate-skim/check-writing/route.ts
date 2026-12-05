import { HTTP_STATUS } from '@shinefold/config';
import { messageResponse } from '@web/server/message-response/message-response';
import { readStoreSkimRequest } from '@web/server/skim/read-store-skim-request/read-store-skim-request';
import { toTenantWriteContext } from '@web/server/tenant/tenant-sanity-context/tenant-sanity-context';
import { checkPostWriting } from '@web/server/writing-check/check-post-writing/check-post-writing';
import { writingCheckRequestSchema } from '@web/server/writing-check/writing-check-request/writing-check-request';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
// Leaves the reads and the allowance release room after SKIM_GENERATION_DEADLINE_MS; route segment config must be a literal.
export const maxDuration = 80;

export async function POST(request: Request): Promise<NextResponse> {
  const accepted = await readStoreSkimRequest(
    request,
    writingCheckRequestSchema,
  );
  if (accepted instanceof NextResponse) return accepted;
  const { body, tenant, apiKey } = accepted;

  const result = await checkPostWriting(
    body,
    apiKey,
    toTenantWriteContext(tenant),
  );
  if (!result.isChecked) {
    return messageResponse(result.message, result.status);
  }

  return NextResponse.json(
    { ok: true, fixes: result.fixes },
    { status: HTTP_STATUS.OK },
  );
}
