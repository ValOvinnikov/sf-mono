import {
  CONTENT_LOOKUP_RULE,
  REDIRECT_CHAIN_CASE,
  type TRedirectChainCase,
} from '@shinefold/config/constants';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  insertTestPublishedDocuments,
  MOCK_DESTINATION_PATH,
  MOCK_OTHER_LANGUAGE,
  MOCK_OTHER_PATH,
  MOCK_SOURCE_PATH,
  mockRedirect,
} from '@shinefold/db/testing/content-rules/fixtures';

import {
  validateRedirectDestinationNotChained,
  validateRedirectSourceNotChained,
} from './validate-redirect-chain';

vi.mock('@shinefold/db/client');

const { tenant } = useContentDocumentTestDb();

const redirect = mockRedirect();

function sourceProblem(sourceCase: TRedirectChainCase) {
  return {
    path: ['source'],
    code: CONTENT_LOOKUP_RULE.REDIRECT_SOURCE_NOT_CHAINED,
    params: { case: sourceCase },
  };
}

const destinationProblem = {
  path: ['destination'],
  code: CONTENT_LOOKUP_RULE.REDIRECT_DESTINATION_NOT_CHAINED,
  params: {},
};

describe(validateRedirectSourceNotChained, () => {
  function check(document = redirect) {
    return validateRedirectSourceNotChained(tenant().id, document);
  }

  it.each([
    [
      'starts from the same address',
      mockRedirect({ destination: MOCK_OTHER_PATH }),
      REDIRECT_CHAIN_CASE.DUPLICATE,
    ],
    [
      'sends visitors to its address',
      mockRedirect({ source: MOCK_OTHER_PATH, destination: MOCK_SOURCE_PATH }),
      REDIRECT_CHAIN_CASE.SENT_HERE,
    ],
  ])('reports a redirect when another %s', async (_case, other, sourceCase) => {
    await insertTestPublishedDocuments(tenant().id, [other]);

    expect(await check()).toEqual([sourceProblem(sourceCase)]);
  });

  it('reports a sub-page sent to its address when it includes sub-pages', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      mockRedirect({
        source: MOCK_OTHER_PATH,
        destination: `${MOCK_SOURCE_PATH}${MOCK_OTHER_PATH}`,
      }),
    ]);

    expect(await check(mockRedirect({ isPrefix: true }))).toEqual([
      sourceProblem(REDIRECT_CHAIN_CASE.SENT_HERE),
    ]);
  });

  it('reports a loop naming both addresses', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      mockRedirect({
        source: MOCK_DESTINATION_PATH,
        destination: MOCK_SOURCE_PATH,
      }),
    ]);

    expect(await check()).toEqual([
      {
        path: ['source'],
        code: CONTENT_LOOKUP_RULE.REDIRECT_SOURCE_NOT_CHAINED,
        params: {
          case: REDIRECT_CHAIN_CASE.LOOP,
          source: MOCK_SOURCE_PATH,
          destination: MOCK_DESTINATION_PATH,
        },
      },
    ]);
  });

  it.each([
    ['in another language', mockRedirect({ language: MOCK_OTHER_LANGUAGE })],
    [
      'between other addresses',
      mockRedirect({ source: MOCK_OTHER_PATH, destination: MOCK_OTHER_PATH }),
    ],
  ])('passes beside a redirect %s', async (_case, other) => {
    await insertTestPublishedDocuments(tenant().id, [other]);

    expect(await check()).toEqual([]);
  });

  it('passes a redirect with no language', async () => {
    await insertTestPublishedDocuments(tenant().id, [mockRedirect()]);

    expect(await check(mockRedirect({ language: undefined }))).toEqual([]);
  });
});

describe(validateRedirectDestinationNotChained, () => {
  function check(document = redirect) {
    return validateRedirectDestinationNotChained(tenant().id, document);
  }

  it('reports a destination another redirect starts from', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      mockRedirect({
        source: MOCK_DESTINATION_PATH,
        destination: MOCK_OTHER_PATH,
      }),
    ]);

    expect(await check()).toEqual([destinationProblem]);
  });

  it('reports a destination beneath a redirect that includes sub-pages', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      mockRedirect({
        source: MOCK_OTHER_PATH,
        destination: MOCK_SOURCE_PATH,
        isPrefix: true,
      }),
    ]);

    expect(
      await check(
        mockRedirect({
          source: MOCK_DESTINATION_PATH,
          destination: `${MOCK_OTHER_PATH}${MOCK_DESTINATION_PATH}`,
        }),
      ),
    ).toEqual([destinationProblem]);
  });

  it('reports a destination inside a loop', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      mockRedirect({
        source: MOCK_DESTINATION_PATH,
        destination: MOCK_SOURCE_PATH,
      }),
    ]);

    expect(await check()).toEqual([destinationProblem]);
  });

  it('passes beside a redirect in another language', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      mockRedirect({
        source: MOCK_DESTINATION_PATH,
        destination: MOCK_OTHER_PATH,
        language: MOCK_OTHER_LANGUAGE,
      }),
    ]);

    expect(await check()).toEqual([]);
  });
});
