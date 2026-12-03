import { contentSectionOfType } from '@platform/utils/content-editor-section/content-editor-section';

export const changedElsewhereSection = (typeName: string) =>
  contentSectionOfType(typeName) ?? 'other';
