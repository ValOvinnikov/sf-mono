import { HTTP_STATUS } from '@shinefold/config/constants';
import { CONTENT_SOURCE } from '@shinefold/db/constants';
import {
  MALFORMED_BODY_MESSAGE,
  REVALIDATE_LOG,
  SECRET_MISSING_MESSAGE,
  SECRET_REFUSED_MESSAGE,
} from '@web/constants/revalidate';
import { isBearerSecretMatch } from '@web/server/bearer-secret/is-bearer-secret-match/is-bearer-secret-match';
import { toTenantContentContext } from '@web/server/content-store/to-tenant-content-context/to-tenant-content-context';
import { messageResponse } from '@web/server/message-response/message-response';
import { buildRevalidatedTags } from '@web/server/revalidate/build-revalidated-tags/build-revalidated-tags';
import { contentChangeBodySchema } from '@web/server/revalidate/content-change-body/content-change-body';
import { purgeRevalidatedCache } from '@web/server/revalidate/purge-revalidated-cache/purge-revalidated-cache';
import { recordTenantActivity } from '@web/server/revalidate/record-tenant-activity/record-tenant-activity';
import { resolveWebhookTenant } from '@web/server/revalidate/resolve-webhook-tenant/resolve-webhook-tenant';
import { runPostSideEffects } from '@web/server/revalidate/run-post-side-effects/run-post-side-effects';
import { toRevalidateWebhookBody } from '@web/server/revalidate/to-revalidate-webhook-body/to-revalidate-webhook-body';
import { env } from '@web/utils/env/env';
import { logger } from '@web/utils/logger/logger';
import { getRevalidateTagsForType } from '@web/utils/revalidate-tags';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const parseBody = async (request: Request) => {
  try {
    const parsed = contentChangeBodySchema.safeParse(await request.json());
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
};

export async function POST(request: Request): Promise<NextResponse> {
  const secret = env.SITE_CONFIG_REVALIDATE_SECRET;
  if (!secret) {
    logger.error(REVALIDATE_LOG.CONTENT_SECRET_MISSING);
    return messageResponse(
      SECRET_MISSING_MESSAGE,
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    );
  }
  if (!isBearerSecretMatch(request, secret)) {
    return messageResponse(SECRET_REFUSED_MESSAGE, HTTP_STATUS.UNAUTHORIZED);
  }

  const body = await parseBody(request);
  const document = body && toRevalidateWebhookBody(body);
  if (!body || !document) {
    return messageResponse(MALFORMED_BODY_MESSAGE, HTTP_STATUS.BAD_REQUEST);
  }
  const { tenantId, operation } = body;
  const { _type: type, _id: id, slug, previousSlug, ...redirect } = document;

  const webhookTenant = await resolveWebhookTenant(tenantId, null);
  if ('refusal' in webhookTenant) {
    return webhookTenant.refusal;
  }
  const { tenant: row } = webhookTenant;
  if (row?.contentSource !== CONTENT_SOURCE.POSTGRES) {
    logger.warn(REVALIDATE_LOG.CONTENT_SANITY_TENANT_REFUSED, { tenantId });
    return messageResponse(
      'Tenant content is on Sanity.',
      HTTP_STATUS.CONFLICT,
    );
  }
  await recordTenantActivity(tenantId, new Date());
  const tenant = toTenantContentContext(row, false);

  const revalidated = await buildRevalidatedTags({
    baseTags: getRevalidateTagsForType(type, id),
    type,
    id,
    tenantId,
    cacheScope: tenantId,
    tenant,
  });
  const pathPurged = await purgeRevalidatedCache({
    tags: revalidated,
    type,
    id,
    slug: slug ?? undefined,
    previousSlug: previousSlug ?? undefined,
    operation,
    redirect,
    tenantId,
    tenant,
  });
  const bookmarksRemoved = await runPostSideEffects({
    operation,
    type,
    id,
    tenantId,
    tenant,
  });

  return NextResponse.json(
    { revalidated, pathPurged, type, id, bookmarksRemoved },
    { status: HTTP_STATUS.OK },
  );
}
