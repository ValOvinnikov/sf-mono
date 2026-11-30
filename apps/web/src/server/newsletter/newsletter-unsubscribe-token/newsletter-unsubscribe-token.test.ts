import { faker } from '@faker-js/faker';
import type { TMaybeUndefined } from '@shinefold/config';
import { KEY_ENCODING } from '@shinefold/utils/encryption';
import { NEWSLETTER_LOG } from '@web/constants/newsletter';
import { MOCK_SUBSCRIBER_ID } from '@web/testing/server/newsletter/fixtures';
import { env } from '@web/utils/env/env';
import { logger } from '@web/utils/logger/logger';

import {
  mintNewsletterUnsubscribeToken,
  readNewsletterUnsubscribeSubscriberId,
} from './newsletter-unsubscribe-token';

vi.mock('@web/utils/env/env');

faker.seed(6010);

const mockKey = (): string =>
  Buffer.from(faker.string.alphanumeric(32)).toString(KEY_ENCODING);

const MOCK_KEY = mockKey();
const MOCK_PREVIOUS_KEY = mockKey();

const setKey = (key: TMaybeUndefined<string>): void => {
  Object.assign(env, { NEWSLETTER_UNSUBSCRIBE_KEY: key });
};

const setPreviousKey = (key: TMaybeUndefined<string>): void => {
  Object.assign(env, { NEWSLETTER_UNSUBSCRIBE_PREVIOUS_KEY: key });
};

beforeEach(() => {
  setKey(MOCK_KEY);
  setPreviousKey(undefined);
});

describe(mintNewsletterUnsubscribeToken, () => {
  it('throws without a key', () => {
    setKey(undefined);

    expect(() => mintNewsletterUnsubscribeToken(MOCK_SUBSCRIBER_ID)).toThrow();
  });

  it('signs with the current key only while a previous key is set', () => {
    setPreviousKey(MOCK_PREVIOUS_KEY);
    const token = mintNewsletterUnsubscribeToken(MOCK_SUBSCRIBER_ID);
    setKey(MOCK_PREVIOUS_KEY);
    setPreviousKey(mockKey());

    expect(readNewsletterUnsubscribeSubscriberId(token)).toBeNull();
  });
});

describe(readNewsletterUnsubscribeSubscriberId, () => {
  let token: string;

  beforeEach(() => {
    token = mintNewsletterUnsubscribeToken(MOCK_SUBSCRIBER_ID);
  });

  it('reads back the subscriber a minted token names', () => {
    expect(readNewsletterUnsubscribeSubscriberId(token)).toBe(
      MOCK_SUBSCRIBER_ID,
    );
  });

  describe('without a key', () => {
    beforeEach(() => {
      setKey(undefined);
    });

    it('rejects every token', () => {
      expect(readNewsletterUnsubscribeSubscriberId(token)).toBeNull();
    });

    it('logs the missing key once per read', () => {
      readNewsletterUnsubscribeSubscriberId(token);

      expect(logger.error).toHaveBeenCalledExactlyOnceWith(
        NEWSLETTER_LOG.UNSUBSCRIBE_KEY_MISSING,
      );
    });
  });

  describe('signed with the previous key', () => {
    beforeEach(() => {
      setKey(MOCK_PREVIOUS_KEY);
      token = mintNewsletterUnsubscribeToken(MOCK_SUBSCRIBER_ID);
      setKey(MOCK_KEY);
    });

    it('reads back the subscriber while the previous key is set', () => {
      setPreviousKey(MOCK_PREVIOUS_KEY);

      expect(readNewsletterUnsubscribeSubscriberId(token)).toBe(
        MOCK_SUBSCRIBER_ID,
      );
    });

    it('rejects the token once the previous key is unset', () => {
      expect(readNewsletterUnsubscribeSubscriberId(token)).toBeNull();
    });
  });

  it('rejects a token signed with neither key', () => {
    setPreviousKey(MOCK_PREVIOUS_KEY);
    setKey(mockKey());
    const strangerToken = mintNewsletterUnsubscribeToken(MOCK_SUBSCRIBER_ID);
    setKey(MOCK_KEY);

    expect(readNewsletterUnsubscribeSubscriberId(strangerToken)).toBeNull();
  });

  it('logs nothing while the key is set', () => {
    readNewsletterUnsubscribeSubscriberId(token);

    expect(logger.error).not.toHaveBeenCalled();
  });
});
