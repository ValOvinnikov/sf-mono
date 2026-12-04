import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_MODULE_ID,
  mockCtaModuleDocument,
  mockLandingPageDocument,
  mockModuleMember,
} from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockContentProblem,
  mockLookupProblem,
} from '@platform/testing/content-editor/problem-fixtures';
import { act, renderHook } from '@platform/testing/custom-render';
import { MODULES_FIELD, TITLE_FIELD } from '@shinefold/config/content-model';
import type { IWithChildren } from '@shinefold/config/react';

import { ReturnedProblemsContext } from './returned-problems-context';
import { useReturnedProblems } from './use-returned-problems';

const MOCK_MEMBER = mockModuleMember(MOCK_CTA_MODULE_TYPE, MOCK_MODULE_ID);
const MOCK_PAGE = mockLandingPageDocument({ modules: [MOCK_MEMBER] });
const MOCK_SECTION_PATH = [MODULES_FIELD, { _key: String(MOCK_MEMBER._key) }];
const MOCK_PAGE_PROBLEM = mockLookupProblem([]);
const MOCK_SECTION_PROBLEM = mockLookupProblem([
  ...MOCK_SECTION_PATH,
  TITLE_FIELD,
]);

const renderPageAndSection = () => {
  const page = renderHook(() => useReturnedProblems(MOCK_PAGE));
  const wrapper = ({ children }: IWithChildren) => (
    <ReturnedProblemsContext value={page.result.current.store}>
      {children}
    </ReturnedProblemsContext>
  );
  act(() =>
    page.result.current.store.show([
      MOCK_PAGE_PROBLEM,
      MOCK_SECTION_PROBLEM,
      mockContentProblem([TITLE_FIELD]),
    ]),
  );
  const section = renderHook(
    () => useReturnedProblems(mockCtaModuleDocument()),
    { wrapper },
  );

  return { page, section };
};

describe(useReturnedProblems, () => {
  let page: ReturnType<typeof renderPageAndSection>['page'];
  let section: ReturnType<typeof renderPageAndSection>['section'];

  beforeEach(() => {
    ({ page, section } = renderPageAndSection());
  });

  it('keeps only the problems the form cannot find itself', () => {
    expect(page.result.current.problems).toEqual([
      MOCK_PAGE_PROBLEM,
      MOCK_SECTION_PROBLEM,
    ]);
  });

  it('gives a section the problems under its place on the page', () => {
    expect(section.result.current.problems).toEqual([
      { ...MOCK_SECTION_PROBLEM, path: [TITLE_FIELD] },
    ]);
  });

  it('drops a problem when its field changes in the section', () => {
    act(() => section.result.current.clearAt([TITLE_FIELD]));

    expect(page.result.current.problems).toEqual([MOCK_PAGE_PROBLEM]);
  });

  it('keeps a problem with no field when a field changes', () => {
    act(() => page.result.current.clearAt([MODULES_FIELD]));

    expect(page.result.current.problems).toEqual([MOCK_PAGE_PROBLEM]);
  });
});
