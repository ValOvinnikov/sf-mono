import { LANGUAGE_IS_LOCALE_FILTER } from '@shinefold/service/shared/expressions/localization/language-is-locale';
import { PUBLISHED_POST_FILTER } from '@shinefold/service/shared/expressions/post/published-post';
import { z } from 'zod';

export const POST_COUNT_EXPRESSION = `count(*[_type == "page_post" && references(^._id) && ${LANGUAGE_IS_LOCALE_FILTER} && ${PUBLISHED_POST_FILTER}])`;

export const postCountParser = z.number();
