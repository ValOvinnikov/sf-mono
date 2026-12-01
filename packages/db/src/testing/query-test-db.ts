import { getDb } from '@shinefold/db/client';

import type { TTestDb } from './fixtures';
import { createMockFaker } from './mock-faker';
import { getWorkerTestDb, truncateAllTables } from './worker-test-db';

const MOCK_DATABASE_ERROR = new Error(createMockFaker(83752).lorem.sentence());

export function useQueryTestDb(): () => TTestDb {
  let db: TTestDb;

  beforeAll(async () => {
    db = await getWorkerTestDb();
    await truncateAllTables(db);
  }, 30_000);

  beforeEach(() => {
    vi.mocked(getDb).mockReturnValue(db);
  });

  return () => db;
}

export function failNextDatabaseCall(): Error {
  vi.mocked(getDb).mockImplementationOnce(() => {
    throw MOCK_DATABASE_ERROR;
  });

  return MOCK_DATABASE_ERROR;
}
