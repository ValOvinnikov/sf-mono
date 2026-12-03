import { arrayMove } from '@dnd-kit/sortable';
import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { toMessageValues } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { getGroupFields } from '@platform/utils/content-field-kind/content-field-kind';
import { findMemberProblem } from '@platform/utils/content-field-problem/content-field-problem';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import {
  buildListMember,
  type TListMemberType,
} from '@platform/utils/list-members/list-members';
import {
  findMemberField,
  readMembers,
  readObject,
  type TContentPath,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { useFormatter, useTranslations } from 'next-intl';

import { memberCopy } from './member-title';
import type { TRowSummaryCopy } from './row-summaries/row-summary';
import { findRowSummary } from './row-summaries/row-summary-registry';

export type TListMember = TRowSummaryCopy & {
  key: string;
  path: TContentPath;
  fieldNames: readonly string[];
  problem: TMaybeUndefined<string>;
};

type TListMembersScope = {
  path: TContentPath;
  types: readonly TListMemberType[];
  value: unknown;
  onChange: (value: unknown) => void;
  listCopyKey: string;
  label: string;
};

export const useListMembers = ({
  path,
  types,
  value,
  onChange,
  listCopyKey,
  label,
}: TListMembersScope) => {
  const t = useTranslations('contentModel');
  const tSummary = useTranslations('sortableListField.rowSummary');
  const format = useFormatter();
  const {
    context,
    language,
    site: { currency },
    problems,
    revealProblemsUnder,
  } = useContentDocumentForm();
  const stored = readMembers(value).map(readObject);
  const scope = { t, language, listCopyKey };
  const summaryScope = {
    language,
    t: tSummary,
    formatPrice: (amount: number) =>
      format.number(amount, {
        style: currency ? 'currency' : 'decimal',
        currency,
        trailingZeroDisplay: 'stripIfInteger',
      }),
  };

  const members = stored.flatMap((member): readonly TListMember[] => {
    const { _key: key } = member;
    const memberField = findMemberField(
      types.map(({ field }) => field),
      member,
    );
    const memberType = types.find(({ field }) => field === memberField);

    if (!isString(key) || !memberType) {
      return [];
    }

    const memberPath = [...path, { _key: key }];
    const problem = findMemberProblem(problems, memberPath);
    const rowSummary = findRowSummary(memberType.typeName);

    return [
      {
        key,
        path: memberPath,
        fieldNames: (getGroupFields(memberType.field)?.fields ?? []).map(
          ({ name }) => name,
        ),
        problem:
          problem &&
          t(contentModelCopy.rule(problem.code), toMessageValues(problem)),
        ...(rowSummary
          ? rowSummary(member, summaryScope)
          : memberCopy(member, memberType, scope, label)),
      },
    ];
  });

  return {
    members,
    add: (memberType: TListMemberType): string => {
      const member = buildListMember(memberType, context);

      onChange([...stored, member]);

      return String(member._key);
    },
    remove: (key: string) =>
      onChange(stored.filter((member) => member._key !== key)),
    move: (from: number, to: number) => {
      const storedIndexOf = (index: number) =>
        stored.findIndex(({ _key: key }) => key === members[index]?.key);

      onChange(arrayMove([...stored], storedIndexOf(from), storedIndexOf(to)));
    },
    reveal: (member: TListMember) => revealProblemsUnder(member.path),
  };
};
