import type { removeSubscriberAction as TAction } from '@platform/server/subscribers/remove-subscriber-action';

export const removeSubscriberAction = vi.fn<typeof TAction>();
