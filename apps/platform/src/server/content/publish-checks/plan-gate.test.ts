import {
  MOCK_PRICING_MODULE_TYPE,
  mockLandingPageDocument,
  mockModuleMember,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockContentProblem } from '@platform/testing/content-editor/problem-fixtures';
import {
  CONTENT_RULE,
  MODULE_PACK,
  RULE_LEVEL,
} from '@shinefold/config/constants';
import {
  MODULES_FIELD,
  type TContentProblem,
} from '@shinefold/config/content-model';

import { gatePlanProblems } from './plan-gate';

const MOCK_MODULE = mockModuleMember(MOCK_PRICING_MODULE_TYPE);
const MOCK_DRAFT = mockLandingPageDocument({ modules: [MOCK_MODULE] });
const MOCK_MODULE_PATH = [MODULES_FIELD, { _key: String(MOCK_MODULE._key) }];
const MOCK_PARAMS = { modulePack: MODULE_PACK.GROWTH };

const mockEntitlementWarning = (): TContentProblem => ({
  path: MOCK_MODULE_PATH,
  level: RULE_LEVEL.WARNING,
  code: CONTENT_RULE.MODULES_ENTITLED,
  params: MOCK_PARAMS,
});

describe(gatePlanProblems, () => {
  it('raises a module outside the plan that was never published to an error naming it', () => {
    expect(
      gatePlanProblems([mockEntitlementWarning()], MOCK_DRAFT, undefined),
    ).toEqual([
      {
        ...mockEntitlementWarning(),
        level: RULE_LEVEL.ERROR,
        params: { ...MOCK_PARAMS, moduleType: MOCK_PRICING_MODULE_TYPE },
      },
    ]);
  });

  it('raises a module added since the page was last published', () => {
    const published = mockLandingPageDocument({
      modules: [mockModuleMember(MOCK_PRICING_MODULE_TYPE)],
    });

    expect(
      gatePlanProblems([mockEntitlementWarning()], MOCK_DRAFT, published),
    ).toEqual([expect.objectContaining({ level: RULE_LEVEL.ERROR })]);
  });

  it('keeps a module already published as a warning', () => {
    expect(
      gatePlanProblems([mockEntitlementWarning()], MOCK_DRAFT, MOCK_DRAFT),
    ).toEqual([mockEntitlementWarning()]);
  });

  it('leaves every other problem as it is', () => {
    const problem = mockContentProblem(MOCK_MODULE_PATH, RULE_LEVEL.WARNING);

    expect(gatePlanProblems([problem], MOCK_DRAFT, undefined)).toEqual([
      problem,
    ]);
  });
});
