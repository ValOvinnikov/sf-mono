import { PAGE_KIND, type TPageKind } from '@platform/constants/page-kind';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import {
  isTranslatedPageType,
  type TPageType,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';

const PAGE_KIND_BY_TYPE = {
  page_home: PAGE_KIND.HOME,
  [ADDED_PAGE_TYPE]: PAGE_KIND.PAGE,
  page_post: PAGE_KIND.POST,
  page_postIndex: PAGE_KIND.BLOG,
  page_topic: PAGE_KIND.TOPIC,
  page_topicIndex: PAGE_KIND.TOPICS,
  page_tag: PAGE_KIND.TAG,
  page_tagIndex: PAGE_KIND.TAGS,
  page_privacyIndex: PAGE_KIND.PRIVACY,
  page_privacyDocument: PAGE_KIND.PRIVACY,
  page_legalIndex: PAGE_KIND.LEGAL,
  page_legalDocument: PAGE_KIND.LEGAL,
  page_cookieStatement: PAGE_KIND.COOKIES,
} as const satisfies Record<TPageType, TPageKind>;

export const pageTypeKind = (type: string): TMaybeUndefined<TPageKind> =>
  isTranslatedPageType(type) ? PAGE_KIND_BY_TYPE[type] : undefined;

export const pageTreeRowKind = ({
  type,
  isGuide,
  children,
}: Pick<
  TPageTreeRow,
  'type' | 'isGuide' | 'children'
>): TMaybeUndefined<TPageKind> => {
  if (type !== ADDED_PAGE_TYPE) return pageTypeKind(type);
  if (isGuide) return PAGE_KIND.GUIDE;

  return hasLength(children) ? PAGE_KIND.PARENT_PAGE : PAGE_KIND.PAGE;
};
