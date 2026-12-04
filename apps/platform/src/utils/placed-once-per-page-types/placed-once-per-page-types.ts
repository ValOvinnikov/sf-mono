import type { TReferenceField } from '@platform/utils/reference-value/reference-value';
import { CONTENT_RULE } from '@shinefold/config/constants';
import {
  readObject,
  type TContentValue,
} from '@shinefold/config/content-model';
import { isString } from '@shinefold/utils/primitives';

const isOncePerPage = ({ rules = [] }: TReferenceField) =>
  rules.some(
    (description) =>
      readObject(description).code === CONTENT_RULE.MODULE_ONCE_PER_PAGE,
  );

export const placedOncePerPageTypes = (
  memberFields: readonly TReferenceField[],
  members: readonly TContentValue[],
): ReadonlySet<string> => {
  const onceTypes = new Set(
    memberFields.filter(isOncePerPage).flatMap(({ to }) => to),
  );

  return new Set(
    members.flatMap(({ _type: type }) =>
      isString(type) && onceTypes.has(type) ? [type] : [],
    ),
  );
};
