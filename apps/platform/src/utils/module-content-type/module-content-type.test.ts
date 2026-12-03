import { MOCK_LINK_TYPE_NAME } from '@platform/testing/content-editor/fixtures';
import { MOCK_CTA_MODULE_TYPE } from '@platform/testing/content-editor/page-editor-fixtures';

import { isModuleContentType } from './module-content-type';

describe(isModuleContentType, () => {
  it.each([
    [MOCK_CTA_MODULE_TYPE, true],
    [MOCK_LINK_TYPE_NAME, false],
    ['not_a_type', false],
  ])('says whether %s is a page section', (typeName, isModule) => {
    expect(isModuleContentType(typeName)).toBe(isModule);
  });
});
