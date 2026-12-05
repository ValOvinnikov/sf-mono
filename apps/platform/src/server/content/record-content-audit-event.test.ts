import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { recordAuditEvent } from '@platform/server/audit/record-audit-event';
import { recordedAuditEvents } from '@platform/testing/audit-events/recorded-audit-event';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  MOCK_TOPIC_ID,
  mockLinkDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockRedirectDocument } from '@platform/testing/content-editor/redirect-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { AUDIT_ACTION, AUDIT_TARGET_TYPE } from '@shinefold/config';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';

import {
  recordContentAuditEvent,
  recordContentPublished,
} from './record-content-audit-event';

vi.mock('@platform/server/audit/record-audit-event');

const MOCK_LINK = mockLinkDocument();
const MOCK_TOPIC = mockLinkDocument({ _id: MOCK_TOPIC_ID });
const MOCK_REDIRECT = mockRedirectDocument();

const published = (id: string, before: TMaybeUndefined<TContentDocument>) => ({
  id,
  revision: MOCK_CONTENT_REVISION,
  before,
  after: MOCK_LINK,
});

describe(recordContentAuditEvent, () => {
  it('records a content event against the tenant, logging a lost write', async () => {
    await recordContentAuditEvent(
      MOCK_TENANT_ID,
      AUDIT_ACTION.CONTENT_TRASH_EMPTIED,
      { count: 2 },
    );

    expect(recordAuditEvent).toHaveBeenCalledExactlyOnceWith({
      logEvent: CONTENT_EDITOR_LOG.AUDIT_FAILED,
      action: AUDIT_ACTION.CONTENT_TRASH_EMPTIED,
      targetType: AUDIT_TARGET_TYPE.CONTENT,
      targetId: MOCK_TENANT_ID,
      details: { count: 2 },
    });
  });
});

describe(recordContentPublished, () => {
  it('records one event per published document, marking a first publish', async () => {
    await recordContentPublished(MOCK_TENANT_ID, {
      rootId: MOCK_CONTENT_DOCUMENT_ID,
      documents: [
        published(MOCK_CONTENT_DOCUMENT_ID, undefined),
        published(MOCK_TOPIC_ID, MOCK_TOPIC),
      ],
      redirects: [],
    });

    expect(recordedAuditEvents(vi.mocked(recordAuditEvent))).toEqual([
      {
        action: AUDIT_ACTION.CONTENT_PUBLISHED,
        targetType: AUDIT_TARGET_TYPE.CONTENT,
        targetId: MOCK_TENANT_ID,
        details: {
          documentId: MOCK_CONTENT_DOCUMENT_ID,
          documentType: MOCK_LINK._type,
          isFirstPublish: true,
        },
      },
      {
        action: AUDIT_ACTION.CONTENT_PUBLISHED,
        targetType: AUDIT_TARGET_TYPE.CONTENT,
        targetId: MOCK_TENANT_ID,
        details: {
          documentId: MOCK_TOPIC_ID,
          documentType: MOCK_TOPIC._type,
          isFirstPublish: false,
        },
      },
    ]);
  });

  it('counts the redirects a publish created on the published root only', async () => {
    await recordContentPublished(MOCK_TENANT_ID, {
      rootId: MOCK_CONTENT_DOCUMENT_ID,
      documents: [
        published(MOCK_CONTENT_DOCUMENT_ID, MOCK_LINK),
        published(MOCK_TOPIC_ID, MOCK_TOPIC),
      ],
      redirects: [
        { id: MOCK_TOPIC_ID, before: undefined, after: MOCK_REDIRECT },
        { id: MOCK_TOPIC_ID, before: undefined, after: MOCK_REDIRECT },
        { id: MOCK_TOPIC_ID, before: MOCK_REDIRECT, after: MOCK_REDIRECT },
        { id: MOCK_TOPIC_ID, before: MOCK_REDIRECT, after: undefined },
      ],
    });

    expect(
      recordedAuditEvents(vi.mocked(recordAuditEvent)).map(
        ({ details }) => details?.['redirectsCreated'],
      ),
    ).toEqual([2, undefined]);
  });
});
