import type { TLocaleIsoCode, TMaybeUndefined } from '@shinefold/config';
import { queries } from '@shinefold/db';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { REQUEST_CONTEXT_LOG } from '@web/constants/request-context';
import { routing } from '@web/i18n/routing';
import { parseTenantSegment } from '@web/server/draft-preview/parse-tenant-segment/parse-tenant-segment';
import {
  buildRequestContext,
  type TRequestContext,
} from '@web/server/request-context/build-request-context/build-request-context';
import {
  type TNotFoundContext,
  toNotFoundContext,
} from '@web/server/request-context/to-not-found-context/to-not-found-context';
import { isValidTenantId } from '@web/utils/is-tenant-shaped-path-segment';
import { logger } from '@web/utils/logger/logger';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { cache } from 'react';

type TRouteParams = { tenant: string; locale: string };

type TRequestedRoute = { tenantId: TMaybeUndefined<string>; locale: string };

type TRequestContextStore = {
  requestedRoute: Promise<TRequestedRoute>;
  recordRequestedRoute: (route: TRequestedRoute) => void;
  tenantRow?: Promise<TMaybeUndefined<TTenant>>;
  entry?: { tenantId: TMaybeUndefined<string>; locale: TLocaleIsoCode };
  context?: Promise<TRequestContext>;
  notFoundContext?: Promise<TNotFoundContext>;
};

const getStore = cache((): TRequestContextStore => {
  let recordRequestedRoute: (route: TRequestedRoute) => void = () => {};
  const requestedRoute = new Promise<TRequestedRoute>((resolve) => {
    recordRequestedRoute = resolve;
  });

  return { requestedRoute, recordRequestedRoute };
});

const loadTenantRow = async (
  tenantId: TMaybeUndefined<string>,
): Promise<TMaybeUndefined<TTenant>> =>
  tenantId && isValidTenantId(tenantId)
    ? queries.tenants.getTenantById(tenantId, { includeArchived: true })
    : undefined;

const loadTenantRowOnce = (
  store: TRequestContextStore,
  tenantId: TMaybeUndefined<string>,
): Promise<TMaybeUndefined<TTenant>> =>
  (store.tenantRow ??= loadTenantRow(tenantId));

/** Must run first in every `[tenant]/[locale]` layout, page and `generateMetadata`; only the shared layout and the draft routes accept a draft preview segment. */
export const enterRequestContext = async (
  params: Promise<TRouteParams>,
  { acceptsDraftPreview = false }: { acceptsDraftPreview?: boolean } = {},
): Promise<void> => {
  const { tenant, locale } = await params;
  const { tenantId, isDraftPreview } = parseTenantSegment(tenant);
  const store = getStore();
  store.recordRequestedRoute({ tenantId, locale });

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  if (isDraftPreview && !acceptsDraftPreview) {
    notFound();
  }

  if (store.entry) {
    if (store.entry.tenantId !== tenantId || store.entry.locale !== locale) {
      throw new Error(
        'enterRequestContext() was called twice in one request with different route params.',
      );
    }
  } else {
    store.entry = { tenantId, locale };
    store.context = buildRequestContext(
      () => loadTenantRowOnce(store, tenantId),
      tenantId,
      locale,
      isDraftPreview,
    );
  }

  setRequestLocale(locale);
  await store.context;
};

export const getRequestContext = (): Promise<TRequestContext> => {
  const { context } = getStore();
  if (!context) {
    throw new Error(
      'The request context was read before enterRequestContext() ran for this request.',
    );
  }
  return context;
};

const loadTenantRowForNotFound = async (
  store: TRequestContextStore,
  tenantId: TMaybeUndefined<string>,
): Promise<TMaybeUndefined<TTenant>> => {
  try {
    return await loadTenantRowOnce(store, tenantId);
  } catch (error) {
    logger.error(REQUEST_CONTEXT_LOG.NOT_FOUND_TENANT_LOAD_FAILED, { error });
    return undefined;
  }
};

const buildNotFoundContext = async (
  store: TRequestContextStore,
): Promise<TNotFoundContext> => {
  const { tenantId, locale } = await store.requestedRoute;
  const row = await loadTenantRowForNotFound(store, tenantId);

  return toNotFoundContext(row, tenantId, locale);
};

export const getNotFoundContext = (): Promise<TNotFoundContext> => {
  const store = getStore();
  return (store.notFoundContext ??= buildNotFoundContext(store));
};

/**
 * The tenant whose Voice overrides apply in this request, or `undefined`
 * without waiting when no `[tenant]` route has entered — so
 * `global-not-found` and `global-error` never block on it.
 */
export const peekVoiceTenant = async (): Promise<TMaybeUndefined<string>> => {
  const { context, notFoundContext } = getStore();
  const entered = await context?.then(
    (resolved) => resolved,
    () => undefined,
  );

  if (entered) return entered.tenantId;
  return (await notFoundContext)?.tenantId;
};
