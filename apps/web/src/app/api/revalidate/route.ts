import { SIGNATURE_HEADER_NAME } from '@sanity/webhook';
import { HTTP_STATUS } from '@shinefold/config/constants';
import { hasLength } from '@shinefold/utils/primitives';
import {
  MALFORMED_BODY_MESSAGE,
  REVALIDATE_LOG,
  SECRET_MISSING_MESSAGE,
  TENANT_LOOKUP_FAILED_MESSAGE,
} from '@web/constants/revalidate';
import { buildRevalidatedTags } from '@web/server/revalidate/build-revalidated-tags/build-revalidated-tags';
import { isRevalidateWebhookBody } from '@web/server/revalidate/is-revalidate-webhook-body/is-revalidate-webhook-body';
import { loadTenantSanityCredentials } from '@web/server/revalidate/load-tenant-sanity-credentials/load-tenant-sanity-credentials';
import { purgeRevalidatedCache } from '@web/server/revalidate/purge-revalidated-cache/purge-revalidated-cache';
import { recordTenantActivity } from '@web/server/revalidate/record-tenant-activity/record-tenant-activity';
import { resolveWebhookTenant } from '@web/server/revalidate/resolve-webhook-tenant/resolve-webhook-tenant';
import { runPostSideEffects } from '@web/server/revalidate/run-post-side-effects/run-post-side-effects';
import { verifyRevalidateSignature } from '@web/server/revalidate/verify-revalidate-signature/verify-revalidate-signature';
import { env } from '@web/utils/env/env';
import { logger } from '@web/utils/logger/logger';
import { getRevalidateTagsForType } from '@web/utils/revalidate-tags';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

// Sent by Sanity on every webhook request; no Sanity SDK exports it.
export const SANITY_PROJECT_ID_HEADER = 'sanity-project-id';

// Unpublish arrives as 'delete' too: it deletes the published document and spawns a draft.
export const SANITY_OPERATION_HEADER = 'sanity-operation';

export async function POST(request: Request): Promise<NextResponse> {
  const secret = env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    logger.error(REVALIDATE_LOG.SECRET_MISSING);
    return NextResponse.json(
      { message: SECRET_MISSING_MESSAGE },
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR },
    );
  }

  const tenantProjectId = request.headers.get(SANITY_PROJECT_ID_HEADER);
  const rawBody = await request.text();

  let verified;
  try {
    verified = await verifyRevalidateSignature({
      rawBody,
      signature: request.headers.get(SIGNATURE_HEADER_NAME),
      projectId: tenantProjectId,
      sharedSecret: secret,
      now: Date.now(),
    });
  } catch (error) {
    logger.error(REVALIDATE_LOG.TENANT_ID_LOOKUP_FAILED, {
      tenantProjectId,
      error,
    });
    return NextResponse.json(
      { message: TENANT_LOOKUP_FAILED_MESSAGE },
      { status: HTTP_STATUS.BAD_GATEWAY },
    );
  }

  if (!verified.ok) {
    return NextResponse.json(
      { message: 'Invalid signature.' },
      { status: HTTP_STATUS.UNAUTHORIZED },
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawBody);
  } catch {
    parsedBody = undefined;
  }

  if (!isRevalidateWebhookBody(parsedBody)) {
    return NextResponse.json(
      { message: MALFORMED_BODY_MESSAGE },
      { status: HTTP_STATUS.BAD_REQUEST },
    );
  }

  const { _type: type, _id: id, slug, previousSlug, ...redirect } = parsedBody;
  const tenantId = verified.data;

  const webhookTenant = await resolveWebhookTenant(tenantId, tenantProjectId);
  if ('refusal' in webhookTenant) {
    return webhookTenant.refusal;
  }
  if (webhookTenant.tenant) {
    await recordTenantActivity(webhookTenant.tenant.id, new Date());
  }

  const baseTags = getRevalidateTagsForType(type, id);
  const tenantSanity =
    tenantId && hasLength(baseTags)
      ? await loadTenantSanityCredentials({ type, id, tenantId })
      : undefined;

  const revalidated = await buildRevalidatedTags({
    baseTags,
    type,
    id,
    tenantId,
    cacheScope: tenantProjectId,
    tenant: tenantSanity,
  });
  const operation = request.headers.get(SANITY_OPERATION_HEADER);
  const pathPurged = await purgeRevalidatedCache({
    tags: revalidated,
    type,
    id,
    slug: slug ?? undefined,
    previousSlug: previousSlug ?? undefined,
    operation,
    redirect,
    tenantId,
    tenant: tenantSanity,
  });
  const bookmarksRemoved = await runPostSideEffects({
    operation,
    type,
    id,
    tenantId,
    tenant: tenantSanity,
  });

  return NextResponse.json(
    { revalidated, pathPurged, type, id, bookmarksRemoved },
    { status: HTTP_STATUS.OK },
  );
}
