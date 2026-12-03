import type { THeroStatementModule } from '@shinefold/service';
import { Hero } from '@shinefold/ui/components/organisms/hero';
import type { THeadingLevel } from '@shinefold/ui/lib/react';
import { HeroModuleShell } from '@web/components/shared/hero-module-shell';

export interface IHeroStatementModuleViewProps {
  id: string;
  headingLevel?: THeadingLevel;
  module: THeroStatementModule;
}

export const HeroStatementModuleView = ({
  id,
  headingLevel,
  module,
}: IHeroStatementModuleViewProps) => {
  const {
    brandVariant,
    presentation,
    eyebrow,
    headingBlock,
    sanityImage,
    ctaButtons,
    footnote,
    layout,
  } = module;
  const { supportingText } = headingBlock;

  return (
    <HeroModuleShell
      brandVariant={brandVariant}
      presentation={presentation}
      eyebrow={eyebrow}
      headingLevel={headingLevel}
      title={headingBlock}
      excerpt={supportingText}
      layout={layout}
      dataTestId={`hero-statement-module-${id}`}
      ctaButtons={ctaButtons}
      sanityImage={sanityImage}
    >
      {footnote ? <Hero.Footnote>{footnote}</Hero.Footnote> : undefined}
    </HeroModuleShell>
  );
};
