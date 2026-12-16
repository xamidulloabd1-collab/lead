import { db, Lead, Contact } from './schema';

export function generateId(prefix: string = ''): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 10);
  return `${prefix}${prefix ? '_' : ''}${timestamp}${random}`;
}

export function generateIdempotencyKey(): string {
  return `idem_${Date.now()}_${Math.random().toString(36).substring(2, 12)}`;
}

export async function resolveContact(
  workspaceId: string,
  data: { name: string; email?: string; phone?: string; company?: string }
): Promise<Contact> {
  const normalizedEmail = data.email?.toLowerCase().trim();
  const normalizedPhone = data.phone?.replace(/\D/g, '');

  let existing: Contact | undefined;

  if (normalizedEmail) {
    existing = await db.contacts
      .where('workspaceId').equals(workspaceId)
      .filter(c => !c.archived && c.email?.toLowerCase().trim() === normalizedEmail)
      .first();
  }

  if (!existing && normalizedPhone) {
    existing = await db.contacts
      .where('workspaceId').equals(workspaceId)
      .filter(c => !c.archived && c.phone?.replace(/\D/g, '') === normalizedPhone)
      .first();
  }

  if (existing) {
    await db.contacts.update(existing.id, {
      name: data.name || existing.name,
      company: data.company || existing.company,
      updatedAt: Date.now(),
    });
    return { ...existing, name: data.name || existing.name, company: data.company || existing.company };
  }

  const now = Date.now();
  const contact: Contact = {
    id: generateId('ctc'),
    workspaceId,
    name: data.name,
    email: data.email,
    phone: data.phone,
    company: data.company,
    createdAt: now,
    updatedAt: now,
    archived: false,
    isSample: false,
  };
  await db.contacts.add(contact);
  return contact;
}

export async function createLeadFromSubmission(params: {
  workspaceId: string;
  contactId: string;
  displayName: string;
  email?: string;
  phone?: string;
  company?: string;
  sourceId?: string;
  campaignId?: string;
  pipelineId: string;
  stageId: string;
  productInterest?: string;
  estimatedValue?: number;
  currency?: string;
  consentMarketing?: boolean;
  consentContact?: boolean;
  tags?: string[];
  idempotencyKey: string;
  journeyId?: string;
  formId?: string;
}): Promise<Lead> {
  const existingEvent = await db.domainEvents
    .where('idempotencyKey').equals(params.idempotencyKey)
    .first();
  if (existingEvent) {
    const existingLead = await db.leads.get(existingEvent.aggregateId);
    if (existingLead) return existingLead;
  }

  const now = Date.now();
  const lead: Lead = {
    id: generateId('lead'),
    workspaceId: params.workspaceId,
    contactId: params.contactId,
    displayName: params.displayName,
    email: params.email,
    phone: params.phone,
    company: params.company,
    sourceId: params.sourceId,
    campaignId: params.campaignId,
    pipelineId: params.pipelineId,
    stageId: params.stageId,
    status: 'active',
    tags: params.tags || [],
    score: 0,
    productInterest: params.productInterest,
    estimatedValue: params.estimatedValue || 0,
    currency: params.currency || 'UZS',
    consentMarketing: params.consentMarketing || false,
    consentContact: params.consentContact || false,
    createdAt: now,
    updatedAt: now,
    lastInteractionAt: now,
    isSample: false,
  };

  await db.transaction('rw', [db.leads, db.domainEvents, db.touchpoints, db.consentRecords], async () => {
    await db.leads.add(lead);

    await db.domainEvents.add({
      id: generateId('evt'),
      type: 'LeadCaptured',
      aggregateId: lead.id,
      aggregateType: 'Lead',
      payload: {
        sourceId: params.sourceId,
        campaignId: params.campaignId,
        formId: params.formId,
        journeyId: params.journeyId,
      },
      timestamp: now,
      idempotencyKey: params.idempotencyKey,
    });

    if (params.sourceId) {
      await db.touchpoints.add({
        id: generateId('tch'),
        workspaceId: params.workspaceId,
        leadId: lead.id,
        contactId: params.contactId,
        journeyId: params.journeyId || generateId('jny'),
        sourceId: params.sourceId,
        campaignId: params.campaignId,
        timestamp: now,
        origin: params.formId ? 'form' : 'manual',
        isSimulated: false,
      });
    }

    if (params.consentMarketing !== undefined) {
      await db.consentRecords.add({
        id: generateId('cns'),
        contactId: params.contactId,
        leadId: lead.id,
        type: 'marketing',
        granted: params.consentMarketing,
        textVersion: '1.0',
        timestamp: now,
        source: params.formId || 'manual',
      });
    }
    if (params.consentContact !== undefined) {
      await db.consentRecords.add({
        id: generateId('cns'),
        contactId: params.contactId,
        leadId: lead.id,
        type: 'contact_request',
        granted: params.consentContact,
        textVersion: '1.0',
        timestamp: now,
        source: params.formId || 'manual',
      });
    }
  });

  return lead;
}

export async function calculateLeadScore(leadId: string): Promise<{ score: number; reasons: Array<{ rule: string; points: number }> }> {
  const lead = await db.leads.get(leadId);
  if (!lead) throw new Error('Lead not found');

  const rules = await db.scoringRules
    .where('workspaceId').equals(lead.workspaceId)
    .filter(r => r.enabled)
    .toArray();

  let totalScore = 0;
  const reasons: Array<{ rule: string; points: number }> = [];

  for (const rule of rules) {
    let matches = false;
    switch (rule.field) {
      case 'productInterest':
        matches = !!lead.productInterest;
        break;
      case 'consentContact':
        matches = lead.consentContact === (rule.value as boolean);
        break;
      case 'estimatedValue':
        if (rule.operator === '>=') matches = lead.estimatedValue >= (rule.value as number);
        else if (rule.operator === '<=') matches = lead.estimatedValue <= (rule.value as number);
        break;
      case 'sourceId':
        matches = lead.sourceId === rule.value;
        break;
      case 'tags':
        matches = lead.tags.includes(rule.value as string);
        break;
    }

    if (matches) {
      totalScore += rule.points;
      reasons.push({ rule: rule.name, points: rule.points });
      await db.scoreEvents.add({
        id: generateId('scr'),
        leadId,
        ruleId: rule.id,
        points: rule.points,
        timestamp: Date.now(),
        reason: rule.name,
      });
    }
  }

  totalScore = Math.min(100, totalScore);
  await db.leads.update(leadId, { score: totalScore, updatedAt: Date.now() });

  return { score: totalScore, reasons };
}

export function getScoreLabel(score: number): { label: string; color: string } {
  if (score <= 39) return { label: 'Cold', color: '#6B7280' };
  if (score <= 69) return { label: 'Warm', color: '#FF7849' };
  return { label: 'Hot', color: '#C5F82A' };
}
