import { buildStarterCookieStatement } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { MOCK_TENANT_ID } from '@worker/testing/tenant/fixtures';
import type { TCreatePostgresContentDeps } from '@worker/utils/step-deps/step-deps';
import type { Mock } from 'vitest';

import { seedPostgresCookieStatements } from './seed-postgres-cookie-statements';

const MOCK_LOCALES = [LOCALE_ISO_CODES.NL, LOCALE_ISO_CODES.DE];

describe(seedPostgresCookieStatements, () => {
  let createDocumentIfMissing: Mock<
    TCreatePostgresContentDeps['createDocumentIfMissing']
  >;
  let raiseContentVersion: Mock<
    TCreatePostgresContentDeps['raiseContentVersion']
  >;

  function seed() {
    return seedPostgresCookieStatements(MOCK_TENANT_ID, MOCK_LOCALES, {
      createDocumentIfMissing,
      raiseContentVersion,
    });
  }

  beforeEach(() => {
    createDocumentIfMissing = vi.fn().mockResolvedValue(true);
    raiseContentVersion = vi.fn().mockResolvedValue(1);
  });

  it('creates the starter cookie statement for each requested language where missing', async () => {
    await seed();

    expect(createDocumentIfMissing.mock.calls).toEqual(
      MOCK_LOCALES.map((locale) => [
        MOCK_TENANT_ID,
        buildStarterCookieStatement(locale),
      ]),
    );
    expect(raiseContentVersion).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID);
  });

  it('raises the content version when only some statements were missing', async () => {
    createDocumentIfMissing.mockResolvedValueOnce(false);

    await seed();

    expect(raiseContentVersion).toHaveBeenCalledOnce();
  });

  it('leaves the content version when every statement already existed', async () => {
    createDocumentIfMissing.mockResolvedValue(false);

    await seed();

    expect(raiseContentVersion).not.toHaveBeenCalled();
  });
});
