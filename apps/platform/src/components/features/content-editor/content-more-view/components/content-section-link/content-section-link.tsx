import {
  Icon,
  type TRegisteredIconName,
} from '@platform/components/shared/icon';
import { Text } from '@platform/components/shared/text';
import { Link } from '@platform/i18n/navigation';
import { ICONS } from '@shinefold/config';

import { contentSectionLinkVariants } from './content-section-link-variants';

export type TContentSectionLinkProps = {
  href: string;
  icon: TRegisteredIconName;
  name: string;
  description: string;
  countLabel?: string;
};

export const ContentSectionLink = ({
  href,
  icon,
  name,
  description,
  countLabel,
}: TContentSectionLinkProps) => {
  const {
    row,
    icon: iconSlot,
    text,
    name: nameSlot,
    description: descriptionSlot,
    count,
    chevron,
  } = contentSectionLinkVariants();

  return (
    <Link href={href} className={row()}>
      <span className={iconSlot()}>
        <Icon name={icon} />
      </span>
      <span className={text()}>
        <span className={nameSlot()}>{name}</span>
        <span className={descriptionSlot()}>{description}</span>
      </span>
      {countLabel && (
        <Text as="span" variant="meta" className={count()}>
          {countLabel}
        </Text>
      )}
      <Icon name={ICONS.CHEVRON_RIGHT} className={chevron()} />
    </Link>
  );
};
