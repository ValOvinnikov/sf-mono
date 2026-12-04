import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { contentProblemMessage } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { contentCardTitleKey } from '@platform/utils/content-document-cards/content-document-cards';
import { contentFieldAt } from '@platform/utils/content-field-at/content-field-at';
import {
  fieldCardOf,
  revealedFieldPath,
} from '@platform/utils/content-field-reveal/content-field-reveal';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { toContentPathKey } from '@platform/utils/content-path/content-path';
import { contentProblemLanguage } from '@platform/utils/content-problem-language/content-problem-language';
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
  const tPublish = useTranslations('contentEditor.publish');
  const { document, context } = useContentDocumentForm();
  const type = findContentType(document._type);

  if (type?.kind !== CONTENT_TYPE_KIND.DOCUMENT) {
    return [];
  }

  return problems.map((problem) => {
    const { path, code } = problem;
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

    return {
      key: `${toContentPathKey(path)}:${code}`,
      label: at
        ? tPublish('problemLink', {
            card: at.blockType
              ? t(contentModelCopy.typeTitle(at.blockType))
              : cardTitle,
            field: t(contentModelCopy.label(copyKey)),
          })
        : cardTitle,
      message: contentProblemMessage(t, copyKey, problem),
      path,
      language: contentProblemLanguage(
        document,
        problem,
        context.defaultLanguage,
      ),
    };
  });
};
