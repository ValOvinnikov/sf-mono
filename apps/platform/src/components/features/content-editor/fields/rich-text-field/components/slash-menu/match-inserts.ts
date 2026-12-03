import type { TRichTextInsert } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';

export const matchInserts = (
  inserts: readonly TRichTextInsert[],
  query: string,
  nameOf: (insert: TRichTextInsert) => string,
): readonly TRichTextInsert[] =>
  inserts.filter((insert) =>
    nameOf(insert).toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );
