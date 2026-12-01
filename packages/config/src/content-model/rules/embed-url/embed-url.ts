import {
  type TContentRuleParams,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';
import { parseEmbedUrl } from '@shinefold/config/embed/parse-embed-url';
import { hasLength, isString } from '@shinefold/utils/primitives';

const toHostParams = (value: string): TContentRuleParams => {
  const trimmed = value.trim();

  return URL.canParse(trimmed) ? { host: new URL(trimmed).hostname } : {};
};

export const checkEmbedUrl: TRuleCheck = ({ value }) =>
  isString(value) && hasLength(value) && !parseEmbedUrl(value)
    ? [{ params: toHostParams(value) }]
    : [];
