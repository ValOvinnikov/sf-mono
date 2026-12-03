import { findRichTextInsert } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/registry';
import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import { findContentType, readObject } from '@shinefold/config/content-model';
import { isString } from '@shinefold/utils/primitives';

export const formedMemberType = (member: unknown) => {
  const { _type: typeName } = readObject(member);
  const type =
    isString(typeName) && findRichTextInsert(typeName)?.Form
      ? findContentType(typeName)
      : undefined;

  return type?.kind === CONTENT_TYPE_KIND.OBJECT ? type : undefined;
};
