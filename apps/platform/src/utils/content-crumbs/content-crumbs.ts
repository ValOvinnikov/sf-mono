import type { TBreadcrumbItem } from '@platform/components/shared/breadcrumbs';
import {
  CONTENT_SECTION,
  CONTENT_SEGMENT,
} from '@platform/constants/content-editor';
import { CONTENT_NAV_SECTIONS } from '@platform/constants/content-nav';
import type { TDocumentCrumb } from '@platform/context/document-crumb-provider';
import { withContentLanguageParam } from '@platform/utils/content-language-param/content-language-param';
import { contentSectionName } from '@platform/utils/content-section-copy/content-section-copy';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';
import type { TMaybeUndefined } from '@shinefold/config';
import type { TLocaleBcp47Tag } from '@shinefold/config/constants';
import { isOneOf, isUndefined } from '@shinefold/utils/primitives';

const MORE_SUFFIX = `/${CONTENT_SEGMENT}/${CONTENT_SECTION.MORE}`;

export const contentSectionsBase = (
  moreHref: string,
): TMaybeUndefined<string> =>
  moreHref.endsWith(MORE_SUFFIX)
    ? moreHref.slice(0, -CONTENT_SECTION.MORE.length)
    : undefined;

export const contentNavSectionAt = (base: string, pathname: string) => {
  const [section] = pathname.slice(base.length).split('/');

  return CONTENT_NAV_SECTIONS.find(
    (candidate) => candidate.section === section,
  );
};

const sectionTrail = (
  label: string,
  document: TMaybeUndefined<TDocumentCrumb>,
): TBreadcrumbItem[] =>
  document
    ? [
        { label, href: document.listHref },
        { label: document.title, isShrinkable: true },
      ]
    : [{ label }];

type TContentCrumbsInput = {
  pathname: string;
  moreHref: string;
  document: TMaybeUndefined<TDocumentCrumb>;
  languageTag: TMaybeUndefined<TLocaleBcp47Tag>;
  tNavSections: TLooseTranslator;
  tContentEditor: TLooseTranslator;
};

export const contentCrumbs = ({
  pathname,
  moreHref,
  document,
  languageTag,
  tNavSections,
  tContentEditor,
}: TContentCrumbsInput): TMaybeUndefined<TBreadcrumbItem[]> => {
  const base = contentSectionsBase(moreHref);

  if (isUndefined(base) || !pathname.startsWith(base)) {
    return undefined;
  }

  const [section, documentId] = pathname.slice(base.length).split('/');
  const moreLabel = tNavSections('contentMore');

  if (section === CONTENT_SECTION.MORE) {
    return [{ label: moreLabel }];
  }

  const navSection = contentNavSectionAt(base, pathname);
  const isKnownSection = isOneOf(Object.values(CONTENT_SECTION), section);
  const sectionCrumbs: TBreadcrumbItem[] = isKnownSection
    ? sectionTrail(
        contentSectionName(tContentEditor, section),
        document && documentId === encodeURIComponent(document.documentId)
          ? {
              ...document,
              listHref: withContentLanguageParam(
                document.listHref,
                languageTag,
              ),
            }
          : undefined,
      )
    : [];

  return navSection
    ? sectionCrumbs
    : [
        {
          label: moreLabel,
          href: withContentLanguageParam(moreHref, languageTag),
        },
        ...sectionCrumbs,
      ];
};
