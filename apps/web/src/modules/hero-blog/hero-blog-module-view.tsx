import type { THeroBlogModule } from '@shinefold/service';
import type { THeadingLevel } from '@shinefold/ui/lib/react';
import { HeroModuleShell } from '@web/components/shared/hero-module-shell';

export interface IHeroBlogModuleViewProps {
  id: string;
  headingLevel?: THeadingLevel;
  module: Extract<THeroBlogModule, { hasPost: true }>;
}

export const HeroBlogModuleView = ({
  id,
  headingLevel,
  module,
}: IHeroBlogModuleViewProps) => {
  const {
    brandVariant,
    presentation,
    eyebrow,
    heading,
    supportingText,
    sanityImage,
    ctaButtons,
    layout,
  } = module;

  return (
    <HeroModuleShell
      brandVariant={brandVariant}
      presentation={presentation}
      eyebrow={eyebrow}
      headingLevel={headingLevel}
      title={{ heading }}
      excerpt={supportingText}
      layout={layout}
      dataTestId={`hero-blog-module-${id}`}
      ctaButtons={ctaButtons}
      sanityImage={sanityImage}
    />
  );
};
