'use server';

import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { isEditableContentSection } from '@platform/utils/content-editor-section/content-editor-section';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';

import {
  reloadContentDocument,
  type TReloadContentDocumentResult,
} from './reload-content-document';

export type TLoadContentDraft = () => Promise<TReloadContentDocumentResult>;

export const loadContentDraftAction = async (
  tenantId: string,
  section: string,
  documentId: string,
): Promise<TReloadContentDocumentResult> =>
  isEditableContentSection(section)
    ? reloadContentDocument(
        tenantId,
        CONTENT_SECTION_EDITORS[section].types,
        documentId,
      )
    : refusedOutcome(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);
