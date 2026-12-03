import { contentSectionOfType } from '@platform/utils/content-editor-section/content-editor-section';
import { getModulePack } from '@shinefold/config';

export const changedElsewhereSection = (typeName: string) =>
  contentSectionOfType(typeName) ??
  (getModulePack(typeName) ? 'section' : 'other');
