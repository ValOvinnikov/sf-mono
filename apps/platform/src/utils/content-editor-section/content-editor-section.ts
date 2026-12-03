import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  CONTENT_SECTION_EDITORS,
  type TContentSectionEditor,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isOneOf } from '@shinefold/utils/primitives';
import { keys } from 'remeda';

export const isEditableContentSection = (
  section: string,
): section is TEditableContentSection =>
  isOneOf(keys(CONTENT_SECTION_EDITORS), section);

export const isContentDocumentSection = (
  section: string,
): section is Exclude<
  TEditableContentSection,
  typeof CONTENT_SECTION.SITE_DETAILS
> =>
  section !== CONTENT_SECTION.SITE_DETAILS && isEditableContentSection(section);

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
