import { CONTENT_SECTION } from '@platform/constants/content-editor';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { backListSection } from '@platform/utils/content-editor-section/content-editor-section';
import { contentSectionName } from '@platform/utils/content-section-copy/content-section-copy';
import { getTranslations } from 'next-intl/server';

export const loadEditorBack = async (
  section: TEditableContentSection,
  href: string,
) => {
  const backSection = backListSection(section);
  if (!backSection) return undefined;

  if (backSection === CONTENT_SECTION.MORE) {
    const tNavSections = await getTranslations('navSections');

    return { href, label: tNavSections('contentMore') };
  }

  const tContentEditor = await getTranslations('contentEditor');

  return { href, label: contentSectionName(tContentEditor, backSection) };
};
