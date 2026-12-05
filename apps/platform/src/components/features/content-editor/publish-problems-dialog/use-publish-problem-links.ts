import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { useContentProblemMessage } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { contentCardTitleKey } from '@platform/utils/content-document-cards/content-document-cards';
import { contentFieldAt } from '@platform/utils/content-field-at/content-field-at';
import {
  fieldCardOf,
  revealedFieldPath,
} from '@platform/utils/content-field-reveal/content-field-reveal';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { toContentPathKey } from '@platform/utils/content-path/content-path';
import { contentProblemLanguage } from '@platform/utils/content-problem-language/content-problem-language';
import { toRequiredChildProblems } from '@platform/utils/required-child-problems/required-child-problems';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import {
  CONTENT_TYPE_KIND,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import {
  findContentType,
  type TContentPath,
  type TContentProblem,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

import {
  sectionProblemField,
  type TSectionProblemField,
} from './section-problem-link';
import { useProblemFieldName } from './use-problem-field-name';

export type TPublishProblemLink = {
  key: string;
  label: string;
  message: string;
  path: TContentPath;
  language: TMaybeUndefined<TLocaleIsoCode>;
};

export const usePublishProblemLinks = (
  problems: readonly TContentProblem[],
): readonly TPublishProblemLink[] => {
  const t = useTranslations('contentModel');
  const tEditor = useTranslations('contentEditor');
  const tPublish = useTranslations('contentEditor.publish');
  const problemMessage = useContentProblemMessage();
  const {
    document,
    context,
    references: { documents },
  } = useContentDocumentForm();
  const type = findContentType(document._type);
  const fieldName = useProblemFieldName(context.liveLanguages);

  if (type?.kind !== CONTENT_TYPE_KIND.DOCUMENT) {
    return [];
  }

  const sectionLink = (
    problem: TContentProblem,
    section: TSectionProblemField,
  ): TPublishProblemLink => {
    const { path, code } = problem;
    const { sectionTitle, sectionType, copyKey = sectionType } = section;
    const language = contentProblemLanguage(
      {},
      problem,
      context.defaultLanguage,
    );

    return {
      key: `${toContentPathKey(path)}:${code}`,
      label: tPublish('problemLink', {
        card: sectionTitle ?? untitledContentTitle(tEditor, t, sectionType),
        field: fieldName(copyKey, language),
      }),
      message: problemMessage(copyKey, problem, sectionType),
      path,
      language,
    };
  };

  return toRequiredChildProblems(document, problems).map((problem) => {
    const { path, code } = problem;
    const section = sectionProblemField(document, documents, path);
    if (section) return sectionLink(problem, section);

    const at = contentFieldAt(
      type,
      revealedFieldPath(type, document, path),
      document,
    );
    const card = fieldCardOf(type, path[0]);
    const cardTitle = t(
      card
        ? contentCardTitleKey(type.name, card)
        : contentModelCopy.typeTitle(type.name),
    );
    const copyKey = at?.copyKey ?? type.name;
    const language = contentProblemLanguage(
      document,
      problem,
      context.defaultLanguage,
    );

    return {
      key: `${toContentPathKey(path)}:${code}`,
      label: at
        ? tPublish('problemLink', {
            card: at.blockType
              ? t(contentModelCopy.typeTitle(at.blockType))
              : cardTitle,
            field: fieldName(copyKey, language),
          })
        : cardTitle,
      message: problemMessage(copyKey, problem, type.name),
      path,
      language,
    };
  });
};
