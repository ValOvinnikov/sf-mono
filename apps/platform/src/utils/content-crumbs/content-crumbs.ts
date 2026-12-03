import type { TBreadcrumbItem } from '@platform/components/shared/breadcrumbs';
import {
  CONTENT_SECTION,
  CONTENT_SEGMENT,
} from '@platform/constants/content-editor';
import { contentSectionName } from '@platform/utils/content-section-copy/content-section-copy';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';
import type { TMaybeUndefined } from '@shinefold/config';
import { isOneOf, isUndefined } from '@shinefold/utils/primitives';

const MORE_SUFFIX = `/${CONTENT_SEGMENT}/${CONTENT_SECTION.MORE}`;

export const contentSectionsBase = (
  moreHref: string,
): TMaybeUndefined<string> =>
  moreHref.endsWith(MORE_SUFFIX)
    ? moreHref.slice(0, -CONTENT_SECTION.MORE.length)
    : undefined;

type TContentCrumbsInput = {
  pathname: string;
  moreHref: string;
  tNavSections: TLooseTranslator;
  tContentEditor: TLooseTranslator;
};

export const contentCrumbs = ({
  pathname,
  moreHref,
  tNavSections,
  tContentEditor,
}: TContentCrumbsInput): TMaybeUndefined<TBreadcrumbItem[]> => {
  const base = contentSectionsBase(moreHref);

  if (isUndefined(base) || !pathname.startsWith(base)) {
    return undefined;
  }

  const [section] = pathname.slice(base.length).split('/');
  const moreLabel = tNavSections('contentMore');

  if (section === CONTENT_SECTION.MORE) {
    return [{ label: moreLabel }];
  }

  if (section === CONTENT_SECTION.PAGES || section === CONTENT_SECTION.MEDIA) {
    return [{ label: contentSectionName(tContentEditor, section) }];
  }

  return [
    { label: moreLabel, href: moreHref },
    ...(isOneOf(Object.values(CONTENT_SECTION), section)
      ? [{ label: contentSectionName(tContentEditor, section) }]
      : []),
  ];
};
