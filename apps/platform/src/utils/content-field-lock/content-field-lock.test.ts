import { CONTENT_FIELD_LOCK } from '@platform/constants/content-editor';
import { MOCK_CONTENT_MODEL_CONTEXT } from '@platform/testing/content-editor/fixtures';
import { CAPABILITY, MODULE_PACK } from '@shinefold/config/constants';
import { field } from '@shinefold/config/content-model';

import { contentFieldLock } from './content-field-lock';

const NEWSLETTER_FIELD = field.named('module_newsletter');
const CORE_CONTEXT = {
  ...MOCK_CONTENT_MODEL_CONTEXT,
  entitledModulePacks: [MODULE_PACK.CORE],
};

describe(contentFieldLock, () => {
  it.each([
    {
      case: 'a module the plan leaves out',
      field: field.named('module_pricing'),
      context: CORE_CONTEXT,
      expected: CONTENT_FIELD_LOCK.NOT_ON_PLAN,
    },
    {
      case: 'a module whose feature is off',
      field: NEWSLETTER_FIELD,
      context: CORE_CONTEXT,
      expected: CONTENT_FIELD_LOCK.FEATURE_OFF,
    },
    {
      case: 'a module whose feature is on',
      field: NEWSLETTER_FIELD,
      context: {
        ...CORE_CONTEXT,
        enabledCapabilities: [CAPABILITY.NEWSLETTER],
      },
      expected: undefined,
    },
    {
      case: 'a field that is not a module',
      field: field.string('title'),
      context: MOCK_CONTENT_MODEL_CONTEXT,
      expected: undefined,
    },
  ])('locks $case as $expected', ({ field: target, context, expected }) => {
    expect(contentFieldLock(target, context)).toBe(expected);
  });
});
