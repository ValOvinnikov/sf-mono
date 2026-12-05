import { HTTP_STATUS } from '@shinefold/config';
import { messageResponse } from '@web/server/message-response/message-response';
import { generatePostSkim } from '@web/server/skim/generate-post-skim/generate-post-skim';
import { skimPostRequestSchema } from '@web/server/skim/go-live-request/go-live-request';
import { readStoreSkimRequest } from '@web/server/skim/read-store-skim-request/read-store-skim-request';
import { refuseUnlessPublished } from '@web/server/skim/refuse-unless-published/refuse-unless-published';
import { toTenantWriteContext } from '@web/server/tenant/tenant-sanity-context/tenant-sanity-context';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
// Leaves the body read and save room after SKIM_GENERATION_DEADLINE_MS; route segment config must be a literal.
export const maxDuration = 80;

export async function POST(request: Request): Promise<NextResponse> {
  const accepted = await readStoreSkimRequest(request, skimPostRequestSchema);
  if (accepted instanceof NextResponse) return accepted;
  const { body, tenant, readTenant, apiKey } = accepted;

  const notPublished = await refuseUnlessPublished(body, readTenant);
  if (notPublished) return notPublished;

  const result = await generatePostSkim({
    postId: body.postId,
    apiKey,
    readTenant,
    writeContext: toTenantWriteContext(tenant),
  });
  if (!result.isGenerated) {
    return messageResponse(result.message, result.status);
  }

  return NextResponse.json(
    { ok: true, count: result.count },
    { status: HTTP_STATUS.OK },
  );
}
