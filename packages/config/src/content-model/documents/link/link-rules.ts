import {
  readLocalizedStrings,
  type TFieldScope,
} from '@shinefold/config/content-model/format';
import { hasLength } from '@shinefold/utils/primitives';

import { LINK_TYPE, type TLinkType } from '@shinefold/config/constants';

export const LINK_TYPE_FIELD = 'linkType';

export const isLinkType =
  (linkType: TLinkType) =>
  ({ document }: TFieldScope): boolean =>
    document[LINK_TYPE_FIELD] === linkType;

export const hasLinkLabel = ({ value }: TFieldScope): boolean =>
  hasLength(readLocalizedStrings(value));

export const isInternalPageSet = (scope: TFieldScope): boolean =>
  !isLinkType(LINK_TYPE.INTERNAL)(scope) || Boolean(scope.value);
