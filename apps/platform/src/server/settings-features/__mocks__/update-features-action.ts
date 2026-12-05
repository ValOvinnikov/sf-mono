import type { updateFeaturesAction as real } from '@platform/server/settings-features/update-features-action';

export const updateFeaturesAction = vi.fn<typeof real>();
