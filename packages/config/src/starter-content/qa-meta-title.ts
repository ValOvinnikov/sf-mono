const QA_META_TITLE_SUFFIX = ' | Shinefold QA fixture page';

export function qaMetaTitle(title: string): string {
  return `${title}${QA_META_TITLE_SUFFIX}`;
}
