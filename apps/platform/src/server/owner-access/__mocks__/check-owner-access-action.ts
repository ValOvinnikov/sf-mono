import type { checkOwnerAccessAction as TAction } from '@platform/server/owner-access/check-owner-access-action';

export const checkOwnerAccessAction = vi.fn<typeof TAction>();
