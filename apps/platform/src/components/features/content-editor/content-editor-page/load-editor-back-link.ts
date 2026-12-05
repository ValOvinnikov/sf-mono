import { CONTENT_SECTION } from '@platform/constants/content-editor';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { backListSection } from '@platform/utils/content-editor-section/content-editor-section';
import { contentSectionName } from '@platform/utils/content-section-copy/content-section-copy';
import { getTranslations } from 'next-intl/server';

export const loadEditorBackLink = async (
  section: TEditableContentSection,
  href: string,
) => {
  const backSection = backListSection(section);
  if (!backSection) return undefined;
  const [tNavSections, tContentEditor] = await Promise.all([
    getTranslations('navSections'),
    getTranslations('contentEditor'),
  ]);

  return {
    href,
    label:
      backSection === CONTENT_SECTION.MORE
        ? tNavSections('contentMore')
        : contentSectionName(tContentEditor, backSection),
  };
};
