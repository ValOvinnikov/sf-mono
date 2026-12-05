import {
  getMemberSegment,
  readMembers,
  readObject,
  type TContentPath,
  type TRuleProblem,
  type TRichTextShape,
} from '@shinefold/config/content-model/format';
import { isString } from '@shinefold/utils/primitives';
import { isNumber } from 'remeda';

import {
  CONTENT_RULE,
  RULE_LEVEL,
  RULE_MEASURE,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { toUndeclaredMemberProblem } from './member-field';

type TCheckMember = (member: unknown, path: TContentPath) => TRuleProblem[];

type TCheckNamedValue = (
  typeName: string,
  value: unknown,
  path: TContentPath,
) => TRuleProblem[];

export const checkMembers = (
  value: unknown,
  path: TContentPath,
  checkMember: TCheckMember,
): TRuleProblem[] =>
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

const checkBlockLimit = (
  maxBlocks: TMaybeUndefined<number>,
  value: unknown,
  path: TContentPath,
): TRuleProblem[] =>
  isNumber(maxBlocks) && readMembers(value).length > maxBlocks
    ? [
        {
          path,
          level: RULE_LEVEL.ERROR,
          code: CONTENT_RULE.MAX,
          params: { limit: maxBlocks, measure: RULE_MEASURE.ITEMS },
        },
      ]
    : [];

export const checkRichText = (
  { embeds, annotations, maxBlocks }: TRichTextShape,
  value: unknown,
  path: TContentPath,
  checkNamed: TCheckNamedValue,
): TRuleProblem[] => [
  ...checkBlockLimit(maxBlocks, value, path),
  ...checkMembers(value, path, (block, blockPath) => {
    const { _type: type, markDefs } = readObject(block);

    return type === 'block'
      ? checkMembers(
          markDefs,
          [...blockPath, 'markDefs'],
          checkDeclared(annotations, checkNamed),
        )
      : checkDeclared(embeds, checkNamed)(block, blockPath);
  }),
];
