import { HTTP_STATUS } from '@shinefold/config';
import { isTenantStoreContext } from '@shinefold/service';
import { GENERATE_SKIM_LOG } from '@web/constants/generate-skim';
import { isBearerSecretMatch } from '@web/server/bearer-secret/is-bearer-secret-match/is-bearer-secret-match';
import { toTenantContentContext } from '@web/server/content-store/to-tenant-content-context/to-tenant-content-context';
import { messageResponse } from '@web/server/message-response/message-response';
import { generatePostSkim } from '@web/server/skim/generate-post-skim/generate-post-skim';
import { skimPostRequestSchema } from '@web/server/skim/go-live-request/go-live-request';
import { refuseUnlessPublished } from '@web/server/skim/refuse-unless-published/refuse-unless-published';
import { resolveSkimTenant } from '@web/server/skim/resolve-skim-tenant/resolve-skim-tenant';
import { toTenantWriteContext } from '@web/server/tenant/tenant-sanity-context/tenant-sanity-context';
import { respondEmpty } from '@web/utils/empty-response/empty-response';
import { env } from '@web/utils/env/env';
import { logger } from '@web/utils/logger/logger';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
// Leaves the body read and save room after SKIM_GENERATION_DEADLINE_MS; route segment config must be a literal.
export const maxDuration = 80;

const parseBody = async (request: Request) => {
  try {
    const parsed = skimPostRequestSchema.safeParse(await request.json());
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
};

export async function POST(request: Request): Promise<NextResponse> {
  const { SITE_CONFIG_REVALIDATE_SECRET: secret, ANTHROPIC_API_KEY: apiKey } =
    env;
  if (!secret) {
    logger.error(GENERATE_SKIM_LOG.REGENERATE_SECRET_MISSING);
    return respondEmpty(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
  if (!isBearerSecretMatch(request, secret)) {
    return respondEmpty(HTTP_STATUS.UNAUTHORIZED);
  }

  const body = await parseBody(request);
  if (!body) {
    return respondEmpty(HTTP_STATUS.BAD_REQUEST);
  }
  const { tenantId, postId } = body;

  const tenant = await resolveSkimTenant(body);
  if (tenant instanceof NextResponse) return tenant;

  const readTenant = toTenantContentContext(tenant, false);
  if (!readTenant || !isTenantStoreContext(readTenant)) {
    logger.warn(GENERATE_SKIM_LOG.CONTENT_SOURCE_MISMATCH, {
      tenantId,
      postId,
      contentSource: tenant.contentSource,
    });
    return respondEmpty(HTTP_STATUS.CONFLICT);
  }

  if (!apiKey) {
    logger.error(GENERATE_SKIM_LOG.CONFIG_MISSING, { tenantId, postId });
    return respondEmpty(HTTP_STATUS.SERVICE_UNAVAILABLE);
  }

  const notPublished = await refuseUnlessPublished(body, readTenant);
  if (notPublished) return notPublished;

  const result = await generatePostSkim({
    postId,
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
