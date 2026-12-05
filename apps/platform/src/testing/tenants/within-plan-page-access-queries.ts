export const withinPlanPageAccessQueries = () => ({
  leads: { countLeadsForTenant: vi.fn(async () => 0) },
  membershipInvites: {
    countSeatsInUse: vi.fn(async () => 1),
    countUnlockedSeatsInUse: vi.fn(async () => 1),
  },
});
