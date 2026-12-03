import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { contentDocumentSchema } from '@platform/utils/content-document-schema/content-document-schema';
import {
  inPlaceTypesOf,
  isEditableContentSection,
} from '@platform/utils/content-editor-section/content-editor-section';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { z } from 'zod';

export type TSaveContentDraftInput = {
  document: TContentDocument;
  revision: number;
};

export const parseSaveContentDraftInput = (
  section: string,
  documentId: string,
  input: TSaveContentDraftInput,
): TMaybeUndefined<TSaveContentDraftInput> => {
  if (!isEditableContentSection(section)) return undefined;

  const parsed = z
    .object({
      revision: z.number().int().nonnegative(),
      document: contentDocumentSchema.extend({
        _id: z.literal(documentId),
        _type: z.enum([
          ...CONTENT_SECTION_EDITORS[section].types,
          ...inPlaceTypesOf(section),
        ]),
      }),
    })
    .safeParse(input);

  return parsed.success ? parsed.data : undefined;
};
