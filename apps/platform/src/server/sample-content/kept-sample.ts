import {
  SAMPLE_KIND,
  type TSampleKind,
} from '@platform/constants/sample-content';
import { TEMPLATE_TYPE_PREFIX } from '@shinefold/config/constants';
import { z } from 'zod';

type TKeptSample = { id: string; kind: TSampleKind; title?: string };

export type TKeptSamples = {
  keptEdited: TKeptSample[];
  keptReferenced: TKeptSample[];
};

const keptSampleSchema = z.object({
  id: z.string(),
  type: z.string(),
  title: z.string().optional(),
});

const contentDocumentSchema = z.looseObject({
  _id: z.string(),
  _type: z.string(),
  language: z.string().optional(),
});

const changedPublishedCopySchema = z.object({
  before: contentDocumentSchema,
  after: contentDocumentSchema.optional(),
});

export const sampleRemovalResponseSchema = z.object({
  removed: z.array(z.string()),
  keptEdited: z.array(keptSampleSchema),
  keptReferenced: z.array(keptSampleSchema),
  changedPublishedCopies: z.array(changedPublishedCopySchema).default([]),
});

export type TChangedPublishedCopy = z.infer<typeof changedPublishedCopySchema>;

const KIND_BY_TYPE_PREFIX = [
  ['module_', SAMPLE_KIND.SECTION],
  ['page_', SAMPLE_KIND.PAGE],
  [TEMPLATE_TYPE_PREFIX, SAMPLE_KIND.TEMPLATE],
] as const;

const KIND_BY_TYPE: Record<string, TSampleKind> = {
  page_post: SAMPLE_KIND.POST,
  link: SAMPLE_KIND.LINK,
  person: SAMPLE_KIND.AUTHOR,
  blog_topic: SAMPLE_KIND.TOPIC,
};

const kindOf = (type: string): TSampleKind =>
  KIND_BY_TYPE[type] ??
  KIND_BY_TYPE_PREFIX.find(([prefix]) => type.startsWith(prefix))?.[1] ??
  SAMPLE_KIND.OTHER;

export const toKeptSample = ({
  id,
  type,
  title,
}: z.infer<typeof keptSampleSchema>): TKeptSample => ({
  id,
  kind: kindOf(type),
  ...(title && { title }),
});
