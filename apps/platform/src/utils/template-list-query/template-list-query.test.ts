import { CONTENT_LIST_SEARCH_PARAM } from '@platform/constants/content-list';
import { TEMPLATE_LIST_SEARCH_PARAM } from '@platform/constants/template-list';
import { MOCK_LINK_TYPE_NAME } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_HOME_TEMPLATE_TYPE,
  MOCK_TEMPLATE_LIST_PATH,
  mockTemplateListQuery,
} from '@platform/testing/content-editor/template-list-fixtures';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import {
  parseTemplateListQuery,
  templateListHref,
} from './template-list-query';

const MOCK_SEARCH = createMockFaker(89933).lorem.word();

describe(parseTemplateListQuery, () => {
  it('reads an empty query as every kind, unsearched', () => {
    expect(parseTemplateListQuery({})).toEqual(mockTemplateListQuery());
  });

  it('reads the kind and search from the URL', () => {
    expect(
      parseTemplateListQuery({
        [TEMPLATE_LIST_SEARCH_PARAM.KIND]: MOCK_HOME_TEMPLATE_TYPE,
        [CONTENT_LIST_SEARCH_PARAM.SEARCH]: ` ${MOCK_SEARCH} `,
      }),
    ).toEqual(
      mockTemplateListQuery({
        kind: MOCK_HOME_TEMPLATE_TYPE,
        search: MOCK_SEARCH,
      }),
    );
  });

  it('falls back to every kind for a type that is not a template', () => {
    expect(
      parseTemplateListQuery({
        [TEMPLATE_LIST_SEARCH_PARAM.KIND]: MOCK_LINK_TYPE_NAME,
      }),
    ).toEqual(mockTemplateListQuery());
  });
});

describe(templateListHref, () => {
  it('leaves the defaults out of the address', () => {
    expect(
      templateListHref(MOCK_TEMPLATE_LIST_PATH, mockTemplateListQuery()),
    ).toBe(MOCK_TEMPLATE_LIST_PATH);
  });

  it('round-trips a filtered, searched list through the address', () => {
    const query = mockTemplateListQuery({
      kind: MOCK_HOME_TEMPLATE_TYPE,
      search: MOCK_SEARCH,
    });
    const [, search] = templateListHref(MOCK_TEMPLATE_LIST_PATH, query).split(
      '?',
    );

    expect(
      parseTemplateListQuery(Object.fromEntries(new URLSearchParams(search))),
    ).toEqual(query);
  });
});
