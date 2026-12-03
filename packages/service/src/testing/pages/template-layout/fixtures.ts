import type { TRawModule } from '@shinefold/service/shared/transformers/module/to-module';
import {
  mockRawHeroRef,
  mockRawPostLatestRef,
} from '@shinefold/service/testing/pages/fixtures';
import { mockReference } from '@shinefold/service/testing/shared/fixtures';

export const MOCK_TEMPLATE_REFERENCE = mockReference('template-a');

export function mockModuleReferences(modules: readonly TRawModule[]) {
  return modules.map(({ _id }) => mockReference(_id, { _key: _id }));
}

export function mockTemplatedPageDocument({
  template,
  ...fields
}: { _type: string; template?: typeof MOCK_TEMPLATE_REFERENCE } & Record<
  string,
  unknown
>) {
  return { _id: 'page-a', ...fields, ...(template ? { template } : {}) };
}

export function mockTemplateLayoutDocuments({
  _type,
  modules = [mockRawPostLatestRef()],
}: {
  _type: string;
  modules?: readonly TRawModule[];
}) {
  return [
    {
      _id: MOCK_TEMPLATE_REFERENCE._ref,
      _type,
      hero: mockReference(mockRawHeroRef()._id),
      modules: mockModuleReferences(modules),
    },
    mockRawHeroRef(),
    ...modules,
  ];
}
