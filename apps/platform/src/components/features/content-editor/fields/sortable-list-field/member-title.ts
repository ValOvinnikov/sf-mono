import type { TContentFieldCopy } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { contentPreviewTitlePath } from '@platform/utils/content-document-title/content-document-title';
import { getGroupFields } from '@platform/utils/content-field-kind/content-field-kind';
import {
  contentFieldCopyKey,
  contentModelCopy,
} from '@platform/utils/content-model-copy/content-model-copy';
import type { TListMemberType } from '@platform/utils/list-members/list-members';
import { FIELD_KIND, type TLocaleIsoCode } from '@shinefold/config/constants';
import {
  readLocalizedValue,
  type TContentValue,
  type TNamedField,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength, isString } from '@shinefold/utils/primitives';

import type { TRowSummaryCopy } from './row-summaries/row-summary';

type TTranslate = ((key: string) => string) & { has: (key: string) => boolean };

type TMemberTitleScope = {
  t: TTranslate;
  language: TLocaleIsoCode;
  listCopyKey: string;
};

const isTextField = (field: TNamedField) =>
  field.kind === FIELD_KIND.STRING ||
  (field.kind === FIELD_KIND.LOCALIZED && field.of.kind === FIELD_KIND.STRING);

const memberCopyKey = (
  { type, typeName }: TListMemberType,
  listCopyKey: string,
) => typeName ?? contentFieldCopyKey(listCopyKey, type);

export const memberKindName = (
  memberType: TListMemberType,
  { t, listCopyKey }: Omit<TMemberTitleScope, 'language'>,
): TMaybeUndefined<string> => {
  const key = memberType.typeName
    ? contentModelCopy.typeTitle(memberType.typeName)
    : contentModelCopy.label(memberCopyKey(memberType, listCopyKey));

  return t.has(key) ? t(key) : undefined;
};

const readTitleText = (
  field: TNamedField,
  member: TContentValue,
  { t, language }: TMemberTitleScope,
  copyKey: string,
): string => {
  const value = member[field.name];
  const text =
    field.kind === FIELD_KIND.LOCALIZED
      ? readLocalizedValue(value, language)
      : value;

  if (!isString(text)) {
    return '';
  }

  return field.kind === FIELD_KIND.STRING && field.options
    ? t(contentModelCopy.option(contentFieldCopyKey(copyKey, field.name), text))
    : text;
};

export const memberCopy = (
  member: TContentValue,
  memberType: TListMemberType,
  scope: TMemberTitleScope,
  fallback: TContentFieldCopy['label'],
): TRowSummaryCopy => {
  const fields = getGroupFields(memberType.field)?.fields ?? [];
  const previewTitle =
    memberType.typeName && contentPreviewTitlePath(memberType.typeName);
  const titleField =
    fields.find(({ name }) => name === previewTitle) ??
    fields.find(isTextField);
  const text = titleField
    ? readTitleText(
        titleField,
        member,
        scope,
        memberCopyKey(memberType, scope.listCopyKey),
      )
    : '';
  const kind = memberKindName(memberType, scope);

  return hasLength(text)
    ? { title: text, detail: kind, badge: undefined }
    : { title: kind ?? fallback, detail: undefined, badge: undefined };
};
