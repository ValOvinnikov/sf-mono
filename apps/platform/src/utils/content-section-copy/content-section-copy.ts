import type { TContentSection } from '@platform/constants/content-editor';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';

export const contentSectionName = (
  t: TLooseTranslator,
  section: TContentSection,
) => t(`sections.${section}.name`);

export const contentSectionDescription = (
  t: TLooseTranslator,
  section: TContentSection,
) => t(`sections.${section}.description`);

export const contentSectionCount = (
  t: TLooseTranslator,
  section: TContentSection,
  count: number,
) => t(`sections.${section}.count`, { count });
