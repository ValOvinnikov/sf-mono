'use client';

import { ContentFieldGroup } from '@platform/components/features/content-editor/content-document-form/components/content-field-group/content-field-group';
import { ComingSoonField } from '@platform/components/features/content-editor/content-document-form/field-kinds/coming-soon-field/coming-soon-field';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { SortableListField } from '@platform/components/features/content-editor/fields/sortable-list-field';
import { countMemberSegments } from '@platform/utils/content-path/content-path';
import { listMemberTypes } from '@platform/utils/list-members/list-members';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';

const MAX_LIST_DEPTH = 1;

export const ArrayOfObjectsField = (props: TFieldKindProps) => {
  const { path, field, value, onChange, copy, access } = props;

  if (!listMemberTypes(field) || countMemberSegments(path) > MAX_LIST_DEPTH) {
    return <ComingSoonField {...props} />;
  }

  return (
    <ContentFieldGroup
      copy={copy}
      lockReason={access.lockReason}
      isList={true}
      isNested={hasArrayGotMultipleItems(path)}
    >
      <SortableListField
        path={path}
        field={field}
        value={value}
        onChange={onChange}
        label={copy.label}
        isReadOnly={access.isReadOnly}
      />
    </ContentFieldGroup>
  );
};
