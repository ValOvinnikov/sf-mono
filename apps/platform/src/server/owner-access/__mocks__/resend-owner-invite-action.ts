import type { resendOwnerInviteAction as TAction } from '@platform/server/owner-access/resend-owner-invite-action';

export const resendOwnerInviteAction = vi.fn<typeof TAction>();
