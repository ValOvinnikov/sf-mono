import type * as TContentPermissions from '@platform/utils/content-permissions/content-permissions';

const actual = await vi.importActual<typeof TContentPermissions>(
  '@platform/utils/content-permissions/content-permissions',
);

export const { viewOnlySectionOf } = actual;

export const canTakeContentAction = vi.fn(() => true);
