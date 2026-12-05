'use client';

import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { useRevealOpen } from '@platform/components/features/content-editor/content-document-form/use-reveal-open';
import { ListAdd } from '@platform/components/features/content-editor/fields/sortable-list-field/components/list-add/list-add';
import { ListRow } from '@platform/components/features/content-editor/fields/sortable-list-field/components/list-row/list-row';
import { ListRowOverlay } from '@platform/components/features/content-editor/fields/sortable-list-field/components/list-row-overlay/list-row-overlay';
import { SortableRows } from '@platform/components/shared/sortable-rows';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import {
  countMemberSegments,
  startsWithContentPath,
} from '@platform/utils/content-path/content-path';
import {
  listMemberTypes,
  readMaxMembers,
} from '@platform/utils/list-members/list-members';
import type { TContentPath, TField } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength, isUndefined } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useContext, useState } from 'react';

import { listAddLabel } from './list-add-label';
import { memberKindName } from './member-title';
import { ParentMemberTitleContext } from './member-title-context';
import { sortableListFieldVariants } from './sortable-list-field-variants';
import { useListMembers } from './use-list-members';

export type TSortableListFieldProps = {
  path: TContentPath;
  field: TField;
  value: unknown;
  onChange: (value: unknown) => void;
  label: string;
  isReadOnly: boolean;
};

export const SortableListField = ({
  path,
  field,
  value,
  onChange,
  label,
  isReadOnly,
}: TSortableListFieldProps) => {
  const t = useTranslations('sortableListField');
  const tModel = useTranslations('contentModel');
  const parentTitle = useContext(ParentMemberTitleContext);
  const listCopyKey = useContentField(path)?.at.copyKey ?? '';
  const types = listMemberTypes(field) ?? [];
  const { members, add, remove, move, reveal } = useListMembers({
    path,
    types,
    value,
    onChange,
    listCopyKey,
    label,
  });
  const [openKey, setOpenKey] = useState<TMaybeUndefined<string>>();
  useRevealOpen((fieldPath) => {
    const revealed = members.find((member) =>
      startsWithContentPath(fieldPath, member.path),
    );
    if (revealed) setOpenKey(revealed.key);
  });
  const isNested = countMemberSegments(path) > 0;
  const max = readMaxMembers(field);
  const options = types.map((memberType) => ({
    type: memberType.type,
    name: memberKindName(memberType, { t: tModel, listCopyKey }) ?? label,
  }));
  const addLabel = listAddLabel({
    t,
    onlyOption: options.length === 1 ? options[0] : undefined,
    label,
    parentTitle: isNested ? parentTitle : undefined,
  });
  const ids = members.map(({ key }) => key);
  const titleOf = (id: string) =>
    members.find(({ key }) => key === id)?.title ?? '';
  const { root, list } = sortableListFieldVariants({ isNested });

  const handleAdd = (type: string) => {
    const memberType = types.find((candidate) => candidate.type === type);

    if (memberType) {
      setOpenKey(add(memberType));
    }
  };

  return (
    <div className={root()}>
      {hasLength(members) && (
        <SortableRows
          ids={ids}
          titleOf={titleOf}
          onMove={move}
          renderOverlay={(id) => <ListRowOverlay title={titleOf(id)} />}
        >
          <ul role={ARIA_ROLE.LIST} className={list()}>
            {members.map((member, index) => (
              <ListRow
                key={member.key}
                member={member}
                position={{ index, total: members.length }}
                disclosure={{
                  isOpen: openKey === member.key,
                  onOpenChange: (isOpen) => {
                    if (isOpen && member.problem) {
                      reveal(member);
                    }
                    setOpenKey(isOpen ? member.key : undefined);
                  },
                }}
                remove={{
                  label: t('remove'),
                  onRemove: () => remove(member.key),
                }}
                isReadOnly={isReadOnly}
              >
                {member.fieldNames.map((name) => (
                  <ContentField key={name} path={[...member.path, name]} />
                ))}
              </ListRow>
            ))}
          </ul>
        </SortableRows>
      )}
      {!isReadOnly && (
        <ListAdd
          label={addLabel}
          options={options}
          onAdd={handleAdd}
          lockReason={
            !isUndefined(max) && members.length >= max
              ? t('addLimit', { max })
              : undefined
          }
          isLink={isNested}
        />
      )}
    </div>
  );
};
