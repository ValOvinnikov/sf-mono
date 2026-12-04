import type { TMaybeUndefined } from '@shinefold/config';
import { queries, type schema } from '@shinefold/db';
import { CONTACT_FORM_LOG } from '@web/constants/contact-form';
import { tenantLogger } from '@web/utils/logger/logger';

export const storeLead = async (
  input: queries.leads.TCreateLeadInput,
): Promise<TMaybeUndefined<Pick<schema.TLead, 'id'>>> => {
  try {
    return await queries.leads.createLead(input);
  } catch (error) {
    tenantLogger(input.tenantId).error(CONTACT_FORM_LOG.LEAD_STORE_FAILED, {
      error,
    });
    return undefined;
  }
};
