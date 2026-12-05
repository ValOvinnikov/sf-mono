export const WRITING_CHECK_LOG = {
  SOURCE_READ_FAILED: 'writing_check.source_read_failed',
  CHECK_FAILED: 'writing_check.check_failed',
} as const;

export const WRITING_CHECK_WORDS_PER_ASSIST = 1500;

// Room for a long post's many fixes; the summary's 1024 would cut the list off mid-answer.
export const WRITING_CHECK_MAX_TOKENS = 4096;
