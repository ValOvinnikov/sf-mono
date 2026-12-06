import {
  AI_ASSIST_FIELD,
  LOCALE_BCP47_TAGS,
  LOCALE_NATIVE_LABEL,
  POST_TAGS_MAX,
  type TAiAssistField,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { AI_SUGGESTION_IMAGE_ALT_MAX_LENGTH } from '@web/constants/ai-suggestion';
import type { TSuggestionSource } from '@web/server/ai-suggestion/read-suggestion-source/read-suggestion-source';
import type { TSuggestionTerm } from '@web/server/ai-suggestion/read-suggestion-source/suggestion-term';
import {
  isSuggestionTextField,
  SUGGESTION_TEXT_MAX_LENGTH,
} from '@web/server/ai-suggestion/suggestion-fields/suggestion-fields';

const FIELD_INSTRUCTION: Record<TAiAssistField, string> = {
  [AI_ASSIST_FIELD.INTRODUCTION]:
    "one or two sentences shown under the post's title that draw the reader in",
  [AI_ASSIST_FIELD.META_TITLE]: 'the title a search engine shows for the post',
  [AI_ASSIST_FIELD.META_DESCRIPTION]:
    'the description a search engine shows under that title',
  [AI_ASSIST_FIELD.SOCIAL_TITLE]: 'the title of the card a shared link shows',
  [AI_ASSIST_FIELD.SOCIAL_DESCRIPTION]:
    'the description of the card a shared link shows',
  [AI_ASSIST_FIELD.TOPIC]:
    'the id of the one topic below the post belongs to, or null when none fits',
  [AI_ASSIST_FIELD.TAGS]: `the ids of at most ${String(POST_TAGS_MAX)} tags below that describe the post, or an empty list when none fits`,
  [AI_ASSIST_FIELD.IMAGE_ALT]: `alt text saying what the attached image shows to someone who cannot see it, in at most ${String(AI_SUGGESTION_IMAGE_ALT_MAX_LENGTH)} characters, or null when the image is only decorative`,
};

const toLimit = (field: TAiAssistField): string =>
  isSuggestionTextField(field)
    ? `, in at most ${String(SUGGESTION_TEXT_MAX_LENGTH[field])} characters`
    : '';

const toTermList = (label: string, terms: readonly TSuggestionTerm[]) =>
  terms.length
    ? [`${label}:`, ...terms.map(({ id, title }) => `- ${id}: ${title}`), '']
    : [];

export const buildSuggestionPrompt = (
  fields: readonly TAiAssistField[],
  language: TLocaleIsoCode,
  { title, bodyText, topics, tags, image }: TSuggestionSource,
): string => {
  const hasPostText = Boolean(title || bodyText);
  return [
    `Suggest values for fields of the ${hasPostText ? 'blog post below' : 'attached image'}, written in ${LOCALE_NATIVE_LABEL[language]} (${LOCALE_BCP47_TAGS[language]}).`,
    'Write in the post\'s own voice, with no meta-commentary like "this post explains". Fill each field:',
    ...fields.map(
      (field) => `- ${field}: ${FIELD_INSTRUCTION[field]}${toLimit(field)}.`,
    ),
    '',
    ...toTermList(
      'Topics',
      fields.includes(AI_ASSIST_FIELD.TOPIC) ? topics : [],
    ),
    ...toTermList('Tags', fields.includes(AI_ASSIST_FIELD.TAGS) ? tags : []),
    ...(image && fields.includes(AI_ASSIST_FIELD.IMAGE_ALT)
      ? ['Text around the image:', '---', image.surroundingText, '---', '']
      : []),
    ...(hasPostText ? [`Title: ${title}`, '---', bodyText, '---'] : []),
  ].join('\n');
};
