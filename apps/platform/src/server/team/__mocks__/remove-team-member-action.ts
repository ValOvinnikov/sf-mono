import type { removeTeamMemberAction as TAction } from '@platform/server/team/remove-team-member-action';

export const removeTeamMemberAction = vi.fn<typeof TAction>();
