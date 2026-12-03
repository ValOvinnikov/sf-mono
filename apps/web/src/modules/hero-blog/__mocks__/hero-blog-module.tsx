import { headingTags } from '@shinefold/ui/lib/react';
import type { IHeroModuleComponentProps } from '@web/modules/module-renderer';
import { MOCK_HERO_STUB_TEST_ID } from '@web/testing/shared/module-renderer-contract/fixtures';
import type { ReactNode } from 'react';

export const HeroBlogModule = vi.fn(
  async ({
    id,
    headingLevel,
  }: IHeroModuleComponentProps): Promise<ReactNode> => {
    const HeadingTag = headingTags[headingLevel ?? 1];

    return <HeadingTag data-testid={MOCK_HERO_STUB_TEST_ID}>{id}</HeadingTag>;
  },
);
