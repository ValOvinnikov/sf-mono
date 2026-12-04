import type { TValueOf } from '@shinefold/config/utils';

export const CODE_LANGUAGE = {
  BATCHFILE: 'batchfile',
  CSHARP: 'csharp',
  CSS: 'css',
  GOLANG: 'golang',
  GROQ: 'groq',
  HTML: 'html',
  JAVA: 'java',
  JAVASCRIPT: 'javascript',
  JSON: 'json',
  JSX: 'jsx',
  MARKDOWN: 'markdown',
  MYSQL: 'mysql',
  PHP: 'php',
  TEXT: 'text',
  PYTHON: 'python',
  RUBY: 'ruby',
  SASS: 'sass',
  SCSS: 'scss',
  SH: 'sh',
  SQL: 'sql',
  TSX: 'tsx',
  TYPESCRIPT: 'typescript',
  XML: 'xml',
  YAML: 'yaml',
} as const;

export type TCodeLanguage = TValueOf<typeof CODE_LANGUAGE>;

export const CODE_LANGUAGE_FIELD = 'language';

export const CODE_FILENAME_FIELD = 'filename';

export const CODE_TEXT_FIELD = 'code';

export const CODE_HIGHLIGHTED_LINES_FIELD = 'highlightedLines';
