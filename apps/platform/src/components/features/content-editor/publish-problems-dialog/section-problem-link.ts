import { contentFieldAt } from '@platform/utils/content-field-at/content-field-at';
import { startsWithContentPath } from '@platform/utils/content-path/content-path';
import type { TReferencedDocuments } from '@platform/utils/reference-candidate/reference-candidate';
import { publishSetMembers } from '@platform/utils/section-members/section-members';
import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import {
  findContentType,
  type TContentPath,
} from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';

export type TSectionProblemField = {
  sectionTitle: TMaybeUndefined<string>;
  sectionType: string;
  copyKey: TMaybeUndefined<string>;
};

export const sectionProblemField = (
  document: TContentDocument,
  referenced: TReferencedDocuments,
  path: TContentPath,
): TMaybeUndefined<TSectionProblemField> => {
  const member = publishSetMembers(document).find(
    ({ prefix }) =>
      path.length > prefix.length && startsWithContentPath(path, prefix),
  );
  const candidate = member && referenced[member.id];
  if (!member || !candidate) return undefined;

  const type = findContentType(candidate.type);
  const at =
    type?.kind === CONTENT_TYPE_KIND.DOCUMENT
      ? contentFieldAt(type, path.slice(member.prefix.length), {})
      : undefined;

  return {
    sectionTitle: candidate.title,
    sectionType: candidate.type,
    copyKey: at?.copyKey,
  };
};
