import { contentSectionOfType } from '@platform/utils/content-editor-section/content-editor-section';
import { isModuleContentType } from '@platform/utils/module-content-type/module-content-type';

export const changedElsewhereSection = (typeName: string) =>
  contentSectionOfType(typeName) ??
  (isModuleContentType(typeName) ? 'section' : 'other');
