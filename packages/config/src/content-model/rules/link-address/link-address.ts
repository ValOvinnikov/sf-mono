import {
  readLocalizedStrings,
  reportWhen,
  type TRuleCheck,
  type TRuleFinding,
} from '@shinefold/config/content-model/format';
import { hasLength, isOneOf, isUndefined } from '@shinefold/utils/primitives';

import {
  LINK_ADDRESS_PROBLEM,
  LINK_TYPE,
  URI_SCHEME,
} from '@shinefold/config/constants';

const WEB_SCHEMES = [URI_SCHEME.HTTP, URI_SCHEME.HTTPS] as const;

const isWebAddress = (address: string): boolean => {
  if (!URL.canParse(address)) {
    return false;
  }

  const { protocol, hostname } = new URL(address);

  return (
    isOneOf(WEB_SCHEMES, protocol.replace(/:$/, '')) && hasLength(hostname)
  );
};

export const checkLinkAddress = (address: string): readonly TRuleFinding[] =>
  hasLength(address.trim())
    ? reportWhen(!isWebAddress(address), {
        reason: LINK_ADDRESS_PROBLEM.INVALID,
      })
    : [{ params: { reason: LINK_ADDRESS_PROBLEM.MISSING } }];

export const checkLinkAddressField: TRuleCheck = ({ value, document }) => {
  if (document.linkType !== LINK_TYPE.EXTERNAL) {
    return [];
  }

  const addresses = readLocalizedStrings(value);

  if (!hasLength(addresses)) {
    return checkLinkAddress('');
  }

  const invalid = addresses.find((address) => !isWebAddress(address));

  return isUndefined(invalid) ? [] : checkLinkAddress(invalid);
};
