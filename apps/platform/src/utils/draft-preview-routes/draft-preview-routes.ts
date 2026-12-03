export const DRAFT_PREVIEW_SEGMENT = 'preview';

// next.config.ts loads this file and cannot follow an alias out of it, so the editor routes are spelled out.
const CONTENT_EDITOR_PREVIEW_ROUTES = ['content/pages'];

export const DRAFT_PREVIEW_ROUTE_SOURCES = [
  `/dashboard/${DRAFT_PREVIEW_SEGMENT}/:documentId`,
  `/tenants/:tenantId/${DRAFT_PREVIEW_SEGMENT}/:documentId`,
  ...CONTENT_EDITOR_PREVIEW_ROUTES.flatMap((route) => [
    `/dashboard/${route}/:documentId`,
    `/tenants/:tenantId/${route}/:documentId`,
  ]),
];
