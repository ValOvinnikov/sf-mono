'use client';

import {
  TextLink,
  type TTextLinkProps,
} from '@platform/components/shared/text-link';
import { useContentLanguageHref } from '@platform/context/content-language-provider';

export const ContentLanguageLink = ({ href, ...link }: TTextLinkProps) => (
  <TextLink href={useContentLanguageHref(href)} {...link} />
);
