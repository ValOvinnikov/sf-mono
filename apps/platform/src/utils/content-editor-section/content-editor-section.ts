import {
  CONTENT_SECTION,
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-editor';
import { isOneOf } from '@shinefold/utils/primitives';
import { keys } from 'remeda';

export const isContentDocumentSection = (
  section: string,
): section is Exclude<
  TEditableContentSection,
  typeof CONTENT_SECTION.SITE_DETAILS
> =>
  section !== CONTENT_SECTION.SITE_DETAILS &&
  isOneOf(keys(CONTENT_SECTION_EDITORS), section);
