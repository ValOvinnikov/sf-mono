import {
  readObject,
  type TContentPath,
  type TContentProblem,
} from '@shinefold/config/content-model/format';
import { isString } from '@shinefold/utils/primitives';

import { CONTENT_RULE, RULE_LEVEL } from '@shinefold/config/constants';

export const toUndeclaredTypeProblem = (
  type: string,
  path: TContentPath,
): TContentProblem => ({
  path,
  level: RULE_LEVEL.ERROR,
  code: CONTENT_RULE.MEMBER_TYPE_DECLARED,
  params: { type },
});

export const toUndeclaredMemberProblem = (
  member: unknown,
  path: TContentPath,
): TContentProblem => {
  const { _type: type } = readObject(member);

  return toUndeclaredTypeProblem(isString(type) ? type : typeof member, path);
};
