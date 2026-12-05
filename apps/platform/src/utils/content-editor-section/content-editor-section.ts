import type { TContentSection } from '@platform/constants/content-editor';
import {
  CONTENT_SECTION_EDITORS,
  type TContentSectionEditor,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import {
  LINK_SET_SECTIONS,
  type TLinkSetSection,
} from '@platform/constants/link-set-sections';
import {
  SINGLETON_EDITORS,
  type TSingletonContentSection,
} from '@platform/constants/singleton-editors';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isOneOf } from '@shinefold/utils/primitives';
import { keys } from 'remeda';

export const isEditableContentSection = (
  section: string,
): section is TEditableContentSection =>
  isOneOf(keys(CONTENT_SECTION_EDITORS), section);

export const isSingletonContentSection = (
  section: string,
): section is TSingletonContentSection =>
  isOneOf(keys(SINGLETON_EDITORS), section);

export const isLinkSetSection = (section: string): section is TLinkSetSection =>
  isOneOf(LINK_SET_SECTIONS, section);

export const isContentDocumentSection = (
  section: string,
): section is Exclude<TEditableContentSection, TSingletonContentSection> =>
  !isSingletonContentSection(section) && isEditableContentSection(section);

export const contentSectionOfType = (
  typeName: string,
): TMaybeUndefined<TEditableContentSection> =>
  keys(CONTENT_SECTION_EDITORS).find((section) =>
    isOneOf(CONTENT_SECTION_EDITORS[section].types, typeName),
  );

export const inPlaceTypesOf = (
  section: TEditableContentSection,
): readonly string[] => {
  const editor: TContentSectionEditor = CONTENT_SECTION_EDITORS[section];

  return editor.inPlaceTypes ?? [];
};

export const backListSection = (
  section: TEditableContentSection,
): TMaybeUndefined<TContentSection> => {
  if (!isSingletonContentSection(section)) return section;
  const { listSection } = SINGLETON_EDITORS[section];

  return listSection === section ? undefined : listSection;
};
