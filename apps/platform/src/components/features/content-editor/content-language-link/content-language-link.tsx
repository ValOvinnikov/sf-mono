'use client';

import {
  TextLink,
  type TTextLinkProps,
} from '@platform/components/shared/text-link';
import { useContentLanguageHref } from '@platform/context/content-language-provider';

export const ContentLanguageLink = ({ href, children }: TTextLinkProps) => (
  <TextLink href={useContentLanguageHref(href)}>{children}</TextLink>
);
