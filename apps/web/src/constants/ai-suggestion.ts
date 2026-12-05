export const AI_SUGGESTION_LOG = {
  MODE_LOOKUP_FAILED: 'ai_suggestion.mode_lookup_failed',
  ASSISTANCE_OFF: 'ai_suggestion.assistance_off',
  SOURCE_READ_FAILED: 'ai_suggestion.source_read_failed',
  POST_NOT_FOUND: 'ai_suggestion.post_not_found',
  GENERATION_FAILED: 'ai_suggestion.generation_failed',
} as const;

// Long enough for two sentences under a post's heading; the field itself has no stored limit.
export const AI_SUGGESTION_INTRODUCTION_MAX_LENGTH = 280;

// Screen readers commonly cut alt text off near 125 characters.
export const AI_SUGGESTION_IMAGE_ALT_MAX_LENGTH = 125;

export const CLAUDE_IMAGE_MEDIA_TYPE = {
  JPEG: 'image/jpeg',
  PNG: 'image/png',
  GIF: 'image/gif',
  WEBP: 'image/webp',
} as const;
