import type { checkMemberAccessAction as TAction } from '@platform/server/team/check-member-access-action';

export const checkMemberAccessAction = vi.fn<typeof TAction>();
