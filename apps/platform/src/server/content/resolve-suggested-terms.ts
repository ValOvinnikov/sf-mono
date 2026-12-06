import 'server-only';

import { AI_TERM_FIELDS } from '@platform/constants/post-editor';
import { listContentRows } from '@platform/server/content-editor/list-content-rows';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import {
  type TReferenceCandidate,
  toReferenceCandidate,
} from '@platform/utils/reference-candidate/reference-candidate';
import type { Blog_tag, Blog_topic } from '@shinefold/config';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { isString, isUndefined } from '@shinefold/utils/primitives';
import { indexBy } from 'remeda';

import type { TAiSuggestions } from './ai-suggestions';

const TERM_TYPES: readonly [Blog_topic['_type'], Blog_tag['_type']] = [
  'blog_topic',
  'blog_tag',
];
const [TOPIC_TYPE, TAG_TYPE] = TERM_TYPES;

export const resolveSuggestedTerms = async (
  tenant: TPlatformTenant,
  suggestions: TAiSuggestions,
): Promise<{ suggestions: TAiSuggestions; terms: TReferenceCandidate[] }> => {
  if (AI_TERM_FIELDS.every((field) => isUndefined(suggestions[field]))) {
    return { suggestions, terms: [] };
  }

  const rows = await listContentRows(tenant.id, TERM_TYPES);
  const known = indexBy(
    rows.map((row) => toReferenceCandidate(row, tenant.locale)),
    ({ id }) => id,
  );
  const { [AI_ASSIST_FIELD.TOPIC]: topic, [AI_ASSIST_FIELD.TAGS]: tags } =
    suggestions;
  const isKnownAs = (type: string) => (id: string) => known[id]?.type === type;
  const topicId =
    isString(topic) && isKnownAs(TOPIC_TYPE)(topic) ? topic : null;
  const tagIds = tags?.filter(isKnownAs(TAG_TYPE));

  return {
    suggestions: {
      ...suggestions,
      ...(!isUndefined(topic) && { [AI_ASSIST_FIELD.TOPIC]: topicId }),
      ...(tagIds && { [AI_ASSIST_FIELD.TAGS]: tagIds }),
    },
    terms: [topicId, ...(tagIds ?? [])].flatMap((id) => {
      const term = id ? known[id] : undefined;
      return term ? [term] : [];
    }),
  };
};
