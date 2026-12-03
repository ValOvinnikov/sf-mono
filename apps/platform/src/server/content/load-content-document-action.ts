'use server';

import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import {
  inPlaceTypesOf,
  isEditableContentSection,
} from '@platform/utils/content-editor-section/content-editor-section';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';

import {
  reloadContentDocument,
  type TReloadContentDocumentResult,
} from './reload-content-document';

export type TLoadContentDocument = (
  documentId: string,
) => Promise<TReloadContentDocumentResult>;

export const loadContentDocumentAction = async (
  tenantId: string,
  section: string,
  documentId: string,
): Promise<TReloadContentDocumentResult> =>
  isEditableContentSection(section)
    ? reloadContentDocument(tenantId, inPlaceTypesOf(section), documentId)
    : refusedOutcome(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);
