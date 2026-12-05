export const DRAFT_PREVIEW_SEGMENT = 'preview';

// next.config.ts loads this file and cannot follow an alias out of it, so the editor routes are spelled out.
const CONTENT_EDITOR_PREVIEW_ROUTES = [
  'content/pages',
  'content/pages/guides',
  'content/modules',
  'content/templates',
];

export const DRAFT_PREVIEW_ROUTE_SOURCES = [
  `/dashboard/${DRAFT_PREVIEW_SEGMENT}/:documentId`,
  `/tenants/:tenantId/${DRAFT_PREVIEW_SEGMENT}/:documentId`,
  ...CONTENT_EDITOR_PREVIEW_ROUTES.flatMap((route) => [
    `/dashboard/${route}/:documentId`,
    `/tenants/:tenantId/${route}/:documentId`,
  ]),
];

const DRAFT_PREVIEW_ROUTE_PATTERNS = DRAFT_PREVIEW_ROUTE_SOURCES.map(
  (source) => new RegExp(`^${source.replaceAll(/:\w+/g, '[^/]+')}(?:[?#]|$)`),
);

// A route's framing policy comes from a response header, so a client-side navigation into one keeps the previous page's policy.
export const isFramingRoute = (href: string) =>
  DRAFT_PREVIEW_ROUTE_PATTERNS.some((pattern) => pattern.test(href));
