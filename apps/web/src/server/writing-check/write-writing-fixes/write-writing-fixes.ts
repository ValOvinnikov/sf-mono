import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { WRITING_CHECK_MAX_TOKENS } from '@web/constants/writing-check';
import { parseClaudeOutput } from '@web/server/skim/parse-claude-output/parse-claude-output';
import type { TWritingSource } from '@web/server/writing-check/read-writing-paragraphs/read-writing-paragraphs';
import { buildWritingCheckPrompt } from '@web/server/writing-check/write-writing-fixes/build-writing-check-prompt';
import { z } from 'zod';

export type TWritingFix = {
  key: string;
  phrase: string;
  replacement: string;
  reason: string;
};

export const writeWritingFixes = async (
  source: TWritingSource,
  editorLanguage: TLocaleIsoCode,
  apiKey: string,
): Promise<TWritingFix[]> => {
  const keys = source.paragraphs.map(({ key }) => key);
  if (!hasArrayGotItems(keys)) return [];

  const schema = z.object({
    fixes: z.array(
      z.object({
        key: z.enum(keys),
        phrase: z.string(),
        replacement: z.string(),
        reason: z.string(),
      }),
    ),
  });
  const { fixes } = await parseClaudeOutput(
    apiKey,
    [{ type: 'text', text: buildWritingCheckPrompt(source, editorLanguage) }],
    schema,
    WRITING_CHECK_MAX_TOKENS,
  );
  return fixes;
};
