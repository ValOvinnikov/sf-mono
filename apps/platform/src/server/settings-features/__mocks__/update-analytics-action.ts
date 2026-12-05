import type { updateAnalyticsAction as real } from '@platform/server/settings-features/update-analytics-action';

export const updateAnalyticsAction = vi.fn<typeof real>();
