import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import { findContentType } from '@shinefold/config/content-model';

export const isModuleContentType = (typeName: string): boolean => {
  const type = findContentType(typeName);

  return type?.kind === CONTENT_TYPE_KIND.DOCUMENT && Boolean(type.moduleKind);
};
