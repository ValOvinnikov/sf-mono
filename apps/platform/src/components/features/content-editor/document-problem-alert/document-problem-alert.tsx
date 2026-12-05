'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { useContentProblemMessage } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { Alert } from '@platform/components/shared/alert';
import { DOCUMENT_PROBLEM_ALERT_TEST_ID } from '@platform/constants/content-editor';
import {
  isErrorProblem,
  isPublishOnlyProblem,
} from '@platform/utils/content-field-problem/content-field-problem';
import { toContentPathKey } from '@platform/utils/content-path/content-path';
import { ALERT_TYPE } from '@shinefold/config/constants';
import { hasArrayGotItems, hasLength } from '@shinefold/utils/primitives';

import { documentProblemAlertVariants } from './document-problem-alert-variants';

export const DocumentProblemAlert = () => {
  const { document, problems, documentProblemAlertId } =
    useContentDocumentForm();
  const problemMessage = useContentProblemMessage();
  const documentProblems = problems.filter(
    (problem) => !hasLength(problem.path) && isPublishOnlyProblem(problem),
  );

  if (!hasArrayGotItems(documentProblems)) {
    return null;
  }

  return (
    <div
      id={documentProblemAlertId}
      tabIndex={-1}
      data-testid={DOCUMENT_PROBLEM_ALERT_TEST_ID}
      className={documentProblemAlertVariants()}
    >
      {documentProblems.map((problem) => (
        <Alert
          key={`${toContentPathKey(problem.path)}:${problem.code}`}
          type={isErrorProblem(problem) ? ALERT_TYPE.ERROR : ALERT_TYPE.WARNING}
          description={problemMessage(document._type, problem, document._type)}
        />
      ))}
    </div>
  );
};
