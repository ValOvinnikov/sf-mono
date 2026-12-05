import { hasLength, isUndefined } from '@shinefold/utils/primitives';
import type { TWritingParagraph } from '@web/server/writing-check/read-writing-paragraphs/read-writing-paragraphs';
import type { TWritingFix } from '@web/server/writing-check/write-writing-fixes/write-writing-fixes';
import { indexBy } from 'remeda';

const isFoundOnce = (text: string, phrase: string): boolean => {
  const index = text.indexOf(phrase);
  return index !== -1 && index === text.lastIndexOf(phrase);
};

export const toLocatedFixes = (
  fixes: readonly TWritingFix[],
  paragraphs: readonly TWritingParagraph[],
): TWritingFix[] => {
  const paragraphByKey = indexBy(paragraphs, ({ key }) => key);
  return fixes.filter(({ key, phrase, replacement }) => {
    const paragraph = paragraphByKey[key];
    return (
      !isUndefined(paragraph) &&
      hasLength(phrase) &&
      phrase !== replacement &&
      isFoundOnce(paragraph.text, phrase)
    );
  });
};
