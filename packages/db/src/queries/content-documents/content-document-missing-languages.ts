import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { currentCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import { parseJsonText } from '@shinefold/db/queries/content-documents/content-document-rows';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { type SQL, sql } from 'drizzle-orm';

export type TContentLanguages = {
  defaultLanguage: TLocaleIsoCode;
  languages: readonly TLocaleIsoCode[];
};

function localizedValueIn(node: SQL, language: SQL): SQL {
  return sql`(select entry -> 'value' from jsonb_array_elements(${node}) with ordinality as entries(entry, position) where entry ->> 'language' = ${language} order by position limit 1)`;
}

// The characters JavaScript's trim() removes, so presence agrees with the content model.
const NON_SPACE_PATTERN =
  '[^[:space:]\\u00a0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000\\ufeff]';

function hasPresentValue(value: SQL): SQL {
  return sql`(case jsonb_typeof(${value})
    when 'string' then ${value} #>> '{}' ~ ${NON_SPACE_PATTERN}
    when 'array' then jsonb_array_length(${value}) > 0
    when 'object' then jsonb_typeof(${value} -> '_ref') = 'string' and ${value} ->> '_ref' ~ ${NON_SPACE_PATTERN}
    else false end)`;
}

function offeredLanguages(languages: readonly TLocaleIsoCode[]): SQL {
  const codes = languages.map((language) => sql`${language}`);

  return sql`array[${sql.join(codes, sql`, `)}]::text[]`;
}

export function missingLanguagesColumn(
  contentLanguages: TMaybeUndefined<TContentLanguages>,
): SQL<TMaybeNull<string>> {
  if (!contentLanguages) return sql`null`;

  const { defaultLanguage, languages } = contentLanguages;
  const node = sql`arrays.node`;
  const language = sql`offered.language`;

  return sql`case when ${contentDocuments.language} is null then (
    select coalesce(jsonb_agg(distinct ${language}), '[]'::jsonb)
    from jsonb_path_query(${currentCopy()}, 'strict $.** ? (@.type() == "array")') as arrays(node)
    cross join unnest(${offeredLanguages(languages)}) as offered(language)
    cross join lateral (
      select ${localizedValueIn(node, sql`${defaultLanguage}`)} as default_value,
        ${localizedValueIn(node, language)} as language_value
    ) as localized
    where ${hasPresentValue(sql`localized.default_value`)}
      and not ${hasPresentValue(sql`localized.language_value`)}
  )::text else '[]' end`;
}

export function toMissingLanguages(
  missingJson: TMaybeNull<string>,
  contentLanguages: TMaybeUndefined<TContentLanguages>,
): TMaybeUndefined<TLocaleIsoCode[]> {
  const missing = parseJsonText(missingJson);

  return contentLanguages && Array.isArray(missing)
    ? contentLanguages.languages.filter((language) =>
        missing.includes(language),
      )
    : undefined;
}
