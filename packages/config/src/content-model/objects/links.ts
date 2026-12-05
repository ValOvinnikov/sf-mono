import {
  FOOTER_LINK_GROUP_HEADING_FIELD,
  FOOTER_LINK_GROUP_LINKS_FIELD,
  linkReferenceField,
  markerField,
  filledLocalizedStringField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_TYPE_KIND,
  FIELD_DISPLAY,
  PORTABLE_TEXT_BLOCK_TYPE,
  SOCIAL_PLATFORMS,
} from '@shinefold/config/constants';

const linkRefsField = (name: string) =>
  field.array(name, {
    of: [field.named(PORTABLE_TEXT_BLOCK_TYPE.LINK_REF)],
    rules: [rule.required(), rule.min(1)],
  });

const footerHeadingField = filledLocalizedStringField(
  FOOTER_LINK_GROUP_HEADING_FIELD,
);

const logoNameField = field.string('name', { rules: [rule.required()] });

const logoImageField = field.image('image', { rules: [rule.required()] });

export const linkRefWithSubItemsType = contentType({
  name: 'linkRefWithSubItems',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [linkReferenceField({ isRequired: true }), linkRefsField('subItems')],
});

export const socialProfileType = contentType({
  name: 'socialProfile',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [
    linkReferenceField({ isRequired: true }),
    field.string('platform', {
      options: SOCIAL_PLATFORMS,
      display: FIELD_DISPLAY.RADIO,
      rules: [rule.required()],
    }),
  ],
});

export const footerLinkGroupType = contentType({
  name: 'footerLinkGroup',
  kind: CONTENT_TYPE_KIND.OBJECT,
  preview: { title: footerHeadingField.name },
  fields: [footerHeadingField, linkRefsField(FOOTER_LINK_GROUP_LINKS_FIELD)],
});

export const cookieSettingsItemType = contentType({
  name: 'cookieSettingsItem',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [markerField()],
});

export const logoItemType = contentType({
  name: 'logoItem',
  kind: CONTENT_TYPE_KIND.OBJECT,
  preview: { title: logoNameField.name, media: logoImageField.name },
  fields: [
    logoNameField,
    logoImageField,
    field.image('imageDark'),
    linkReferenceField(),
  ],
});
