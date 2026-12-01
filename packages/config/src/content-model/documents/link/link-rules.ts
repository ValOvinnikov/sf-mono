import {
  readLocalizedStrings,
  type TFieldScope,
} from '@shinefold/config/content-model/format';
import { hasLength } from '@shinefold/utils/primitives';

import { LINK_TYPE, type TLinkType } from '@shinefold/config/constants';

export const LINK_TYPE_FIELD = 'linkType';

const WEB_ADDRESS_PROTOCOL = /^https?:$/;

export const isWebAddress = (address: string): boolean =>
  URL.canParse(address) &&
  WEB_ADDRESS_PROTOCOL.test(new URL(address).protocol) &&
  hasLength(new URL(address).hostname);

export const isLinkType =
  (linkType: TLinkType) =>
  ({ document }: TFieldScope): boolean =>
    document[LINK_TYPE_FIELD] === linkType;

const isExternal = isLinkType(LINK_TYPE.EXTERNAL);

export const hasLinkLabel = ({ value }: TFieldScope): boolean =>
  hasLength(readLocalizedStrings(value));

export const isInternalPageSet = (scope: TFieldScope): boolean =>
  !isLinkType(LINK_TYPE.INTERNAL)(scope) || Boolean(scope.value);

export const hasExternalUrl = (scope: TFieldScope): boolean =>
  !isExternal(scope) || hasLength(readLocalizedStrings(scope.value));

export const isEveryExternalUrlWebAddress = (scope: TFieldScope): boolean =>
  !isExternal(scope) || readLocalizedStrings(scope.value).every(isWebAddress);
