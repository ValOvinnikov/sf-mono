import {
  getMemberSegment,
  readMembers,
  readObject,
  type TContentPath,
  type TContentProblem,
  type TRichTextType,
} from '@shinefold/config/content-model/format';
import { isString } from '@shinefold/utils/primitives';

import { toUndeclaredMemberProblem } from './member-field';

type TCheckMember = (member: unknown, path: TContentPath) => TContentProblem[];

type TCheckNamedValue = (
  typeName: string,
  value: unknown,
  path: TContentPath,
) => TContentProblem[];

export const checkMembers = (
  value: unknown,
  path: TContentPath,
  checkMember: TCheckMember,
): TContentProblem[] =>
  readMembers(value).flatMap((member, index) =>
    checkMember(member, [...path, getMemberSegment(member, index)]),
  );

const checkDeclared =
  (declared: readonly string[], checkNamed: TCheckNamedValue): TCheckMember =>
  (member, path) => {
    const { _type: type } = readObject(member);

    return isString(type) && declared.includes(type)
      ? checkNamed(type, member, path)
      : [toUndeclaredMemberProblem(member, path)];
  };

export const checkRichText = (
  { embeds, annotations }: TRichTextType,
  value: unknown,
  path: TContentPath,
  checkNamed: TCheckNamedValue,
): TContentProblem[] =>
  checkMembers(value, path, (block, blockPath) => {
    const { _type: type, markDefs } = readObject(block);

    return type === 'block'
      ? checkMembers(
          markDefs,
          [...blockPath, 'markDefs'],
          checkDeclared(annotations, checkNamed),
        )
      : checkDeclared(embeds, checkNamed)(block, blockPath);
  });
