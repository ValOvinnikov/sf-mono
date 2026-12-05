import type {
  recordContentAuditEvent as TRecordContentAuditEvent,
  recordContentPublished as TRecordContentPublished,
} from '@platform/server/content/record-content-audit-event';

export const recordContentAuditEvent = vi.fn<typeof TRecordContentAuditEvent>();

export const recordContentPublished = vi.fn<typeof TRecordContentPublished>();
