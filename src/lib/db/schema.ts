import Dexie, { Table } from 'dexie';

export interface Workspace {
  id: string;
  name: string;
  logo?: string;
  industry?: string;
  description?: string;
  currency: string;
  timezone: string;
  contactInfo?: string;
  brandColors?: { primary: string; secondary: string };
  createdAt: number;
  archived: boolean;
}

export interface Contact {
  id: string;
  workspaceId: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  telegram?: string;
  createdAt: number;
  updatedAt: number;
  archived: boolean;
  isSample: boolean;
}

export interface Lead {
  id: string;
  workspaceId: string;
  contactId?: string;
  displayName: string;
  email?: string;
  phone?: string;
  company?: string;
  sourceId?: string;
  campaignId?: string;
  pipelineId: string;
  stageId: string;
  status: 'active' | 'won' | 'lost' | 'archived';
  assignedTo?: string;
  tags: string[];
  score: number;
  productInterest?: string;
  estimatedValue: number;
  currency: string;
  consentMarketing: boolean;
  consentContact: boolean;
  createdAt: number;
  updatedAt: number;
  lastInteractionAt?: number;
  nextFollowUpAt?: number;
  notes?: string;
  isSample: boolean;
}

export interface Tag {
  id: string;
  workspaceId: string;
  name: string;
  color: string;
  description?: string;
  archived: boolean;
  createdAt: number;
}

export interface Source {
  id: string;
  workspaceId: string;
  name: string;
  icon: string;
  color: string;
  description?: string;
  archived: boolean;
}

export interface Pipeline {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  stages: PipelineStage[];
  isDefault: boolean;
  createdAt: number;
}

export interface PipelineStage {
  id: string;
  name: string;
  color: string;
  order: number;
  description?: string;
  isTerminal: boolean;
  stageType: 'open' | 'won' | 'lost';
}

export interface StageTransition {
  id: string;
  leadId: string;
  fromStageId: string;
  toStageId: string;
  timestamp: number;
  note?: string;
}

export interface Campaign {
  id: string;
  workspaceId: string;
  name: string;
  objective?: string;
  channel: string;
  funnelId?: string;
  landingPageId?: string;
  formId?: string;
  startDate?: number;
  endDate?: number;
  plannedBudget: number;
  currency: string;
  targetAudience?: string;
  status: 'draft' | 'scheduled' | 'active' | 'paused' | 'completed' | 'archived';
  notes?: string;
  createdAt: number;
  isSample: boolean;
}

export interface CampaignExpense {
  id: string;
  campaignId: string;
  category: string;
  amount: number;
  currency: string;
  date: number;
  note?: string;
}

export interface Funnel {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  status: 'draft' | 'ready' | 'active' | 'paused' | 'archived';
  version: number;
  nodes: FunnelNode[];
  edges: FunnelEdge[];
  createdAt: number;
  updatedAt: number;
  isSample: boolean;
}

export interface FunnelNode {
  id: string;
  type: string;
  label: string;
  position: { x: number; y: number };
  config: Record<string, any>;
}

export interface FunnelEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface FunnelEvent {
  id: string;
  funnelId: string;
  journeyId: string;
  nodeId: string;
  eventType: string;
  timestamp: number;
  isSimulated: boolean;
}

export interface Form {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  fields: FormField[];
  logic: FormLogic[];
  settings: {
    successMessage: Record<string, string>;
    pipelineId?: string;
    sourceId?: string;
    tags: string[];
  };
  status: 'draft' | 'published';
  createdAt: number;
  updatedAt: number;
  isSample: boolean;
}

export interface FormField {
  id: string;
  type: string;
  label: Record<string, string>;
  placeholder?: Record<string, string>;
  helpText?: Record<string, string>;
  required: boolean;
  options?: Array<{ value: string; label: Record<string, string> }>;
  validation?: Record<string, any>;
  order: number;
}

export interface FormLogic {
  id: string;
  fieldId: string;
  condition: { fieldId: string; operator: string; value: any };
  action: 'show' | 'hide' | 'require';
}

export interface FormSubmission {
  id: string;
  formId: string;
  data: Record<string, any>;
  leadId?: string;
  contactId?: string;
  submittedAt: number;
  sourceId?: string;
  campaignId?: string;
  idempotencyKey: string;
}

export interface LandingPage {
  id: string;
  workspaceId: string;
  name: string;
  sections: LandingSection[];
  theme: { mode: string; colors?: Record<string, string> };
  status: 'draft' | 'published';
  createdAt: number;
  updatedAt: number;
  isSample: boolean;
}

export interface LandingSection {
  id: string;
  type: string;
  config: Record<string, any>;
  order: number;
}

export interface Touchpoint {
  id: string;
  workspaceId: string;
  leadId?: string;
  contactId?: string;
  journeyId: string;
  sourceId?: string;
  medium?: string;
  campaignId?: string;
  content?: string;
  timestamp: number;
  origin: string;
  isSimulated: boolean;
}

export interface ConversionEvent {
  id: string;
  workspaceId: string;
  leadId?: string;
  journeyId?: string;
  type: string;
  value?: number;
  currency?: string;
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface RevenueRecord {
  id: string;
  workspaceId: string;
  leadId: string;
  amount: number;
  currency: string;
  type: 'won' | 'received' | 'refund';
  transactionDate: number;
  note?: string;
}

export interface ScoringRule {
  id: string;
  workspaceId: string;
  name: string;
  field: string;
  operator: string;
  value: any;
  points: number;
  enabled: boolean;
  description?: string;
}

export interface Automation {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  status: 'draft' | 'active' | 'paused';
  version: number;
  nodes: AutomationNode[];
  edges: AutomationEdge[];
  createdAt: number;
  updatedAt: number;
  isSample: boolean;
}

export interface AutomationNode {
  id: string;
  type: 'trigger' | 'condition' | 'action' | 'delay' | 'branch' | 'end';
  label: string;
  position: { x: number; y: number };
  config: Record<string, any>;
}

export interface AutomationEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface AutomationRun {
  id: string;
  automationId: string;
  triggerEvent: string;
  leadId?: string;
  status: 'running' | 'completed' | 'failed';
  startedAt: number;
  completedAt?: number;
  error?: string;
  logs: Array<{ nodeId: string; timestamp: number; result: string }>;
}

export interface AutomationJob {
  id: string;
  automationId: string;
  runId: string;
  nodeId: string;
  executeAt: number;
  status: 'pending' | 'executed' | 'cancelled';
  payload: Record<string, any>;
}

export interface Task {
  id: string;
  workspaceId: string;
  leadId?: string;
  title: string;
  description?: string;
  dueDate?: number;
  priority: 'low' | 'medium' | 'high';
  assignedTo?: string;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: number;
  completedAt?: number;
  isSample: boolean;
}

export interface Note {
  id: string;
  leadId: string;
  content: string;
  createdAt: number;
}

export interface InboxItem {
  id: string;
  workspaceId: string;
  source: string;
  subject: string;
  body: string;
  leadId?: string;
  read: boolean;
  archived: boolean;
  createdAt: number;
}

export interface MessageTemplate {
  id: string;
  workspaceId: string;
  name: string;
  category: string;
  content: Record<string, string>;
  variables: string[];
  createdAt: number;
}

export interface Experiment {
  id: string;
  workspaceId: string;
  name: string;
  hypothesis?: string;
  status: 'draft' | 'running' | 'completed';
  primaryMetric: string;
  startDate?: number;
  endDate?: number;
  variants: ExperimentVariant[];
  createdAt: number;
}

export interface ExperimentVariant {
  id: string;
  name: string;
  allocation: number;
  config: Record<string, any>;
}

export interface ExperimentAssignment {
  id: string;
  experimentId: string;
  journeyId: string;
  variantId: string;
  assignedAt: number;
}

export interface ConsentRecord {
  id: string;
  contactId?: string;
  leadId?: string;
  type: 'contact_request' | 'marketing';
  granted: boolean;
  textVersion: string;
  timestamp: number;
  source: string;
}

export interface BotConfiguration {
  id: string;
  workspaceId: string;
  name: string;
  avatar?: string;
  welcomeMessage: Record<string, string>;
  menu: Array<{ command: string; label: Record<string, string> }>;
  languages: string[];
  products: Array<{ id: string; name: Record<string, string>; description: Record<string, string> }>;
  services: Array<{ id: string; name: Record<string, string>; description: Record<string, string> }>;
  qualificationQuestions: Array<{ id: string; question: Record<string, string>; type: string }>;
  consentText: Record<string, string>;
  confirmationMessage: Record<string, string>;
  pipelineId?: string;
  defaultTags: string[];
  helpText: Record<string, string>;
}

export interface BotSession {
  id: string;
  botConfigId: string;
  state: string;
  language: string;
  data: Record<string, any>;
  createdAt: number;
  updatedAt: number;
}

export interface BotMessage {
  id: string;
  sessionId: string;
  direction: 'in' | 'out';
  content: string;
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface DomainEvent {
  id: string;
  type: string;
  aggregateId: string;
  aggregateType: string;
  payload: Record<string, any>;
  timestamp: number;
  idempotencyKey?: string;
}

export interface AuditEvent {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  userId?: string;
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface CustomFieldDefinition {
  id: string;
  workspaceId: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'boolean' | 'select' | 'multiselect' | 'url';
  options?: string[];
  required: boolean;
  archived: boolean;
}

export interface CustomFieldValue {
  id: string;
  leadId: string;
  fieldId: string;
  value: any;
}

export interface Segment {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  type: 'dynamic' | 'static';
  conditions: Array<{ field: string; operator: string; value: any }>;
  logic: 'AND' | 'OR';
  leadIds?: string[];
  createdAt: number;
}

export interface ScoreEvent {
  id: string;
  leadId: string;
  ruleId: string;
  points: number;
  timestamp: number;
  reason: string;
}

export interface MediaAsset {
  id: string;
  workspaceId: string;
  name: string;
  type: string;
  dataUrl: string;
  size: number;
  createdAt: number;
}

export interface LocalProfile {
  id: string;
  name: string;
  role: 'owner' | 'marketing' | 'sales' | 'analyst' | 'viewer';
  avatar?: string;
}

export class LeadBotDB extends Dexie {
  workspaces!: Table<Workspace, string>;
  localProfiles!: Table<LocalProfile, string>;
  contacts!: Table<Contact, string>;
  leads!: Table<Lead, string>;
  tags!: Table<Tag, string>;
  sources!: Table<Source, string>;
  pipelines!: Table<Pipeline, string>;
  stageTransitions!: Table<StageTransition, string>;
  campaigns!: Table<Campaign, string>;
  campaignExpenses!: Table<CampaignExpense, string>;
  funnels!: Table<Funnel, string>;
  funnelEvents!: Table<FunnelEvent, string>;
  forms!: Table<Form, string>;
  formSubmissions!: Table<FormSubmission, string>;
  landingPages!: Table<LandingPage, string>;
  touchpoints!: Table<Touchpoint, string>;
  conversionEvents!: Table<ConversionEvent, string>;
  revenueRecords!: Table<RevenueRecord, string>;
  scoringRules!: Table<ScoringRule, string>;
  automations!: Table<Automation, string>;
  automationRuns!: Table<AutomationRun, string>;
  automationJobs!: Table<AutomationJob, string>;
  tasks!: Table<Task, string>;
  notes!: Table<Note, string>;
  inboxItems!: Table<InboxItem, string>;
  messageTemplates!: Table<MessageTemplate, string>;
  experiments!: Table<Experiment, string>;
  experimentAssignments!: Table<ExperimentAssignment, string>;
  consentRecords!: Table<ConsentRecord, string>;
  botConfigurations!: Table<BotConfiguration, string>;
  botSessions!: Table<BotSession, string>;
  botMessages!: Table<BotMessage, string>;
  domainEvents!: Table<DomainEvent, string>;
  auditEvents!: Table<AuditEvent, string>;
  customFieldDefinitions!: Table<CustomFieldDefinition, string>;
  customFieldValues!: Table<CustomFieldValue, string>;
  segments!: Table<Segment, string>;
  scoreEvents!: Table<ScoreEvent, string>;
  mediaAssets!: Table<MediaAsset, string>;

  constructor() {
    super('LeadBotDB');
    this.version(1).stores({
      workspaces: 'id, name, archived',
      localProfiles: 'id, role',
      contacts: 'id, workspaceId, email, phone, name, createdAt, archived',
      leads: 'id, workspaceId, contactId, pipelineId, stageId, status, sourceId, campaignId, createdAt, score, isSample',
      tags: 'id, workspaceId, name, archived',
      sources: 'id, workspaceId, name, archived',
      pipelines: 'id, workspaceId, isDefault',
      stageTransitions: 'id, leadId, timestamp',
      campaigns: 'id, workspaceId, status, createdAt, isSample',
      campaignExpenses: 'id, campaignId, date',
      funnels: 'id, workspaceId, status, updatedAt, isSample',
      funnelEvents: 'id, funnelId, journeyId, nodeId, timestamp',
      forms: 'id, workspaceId, status, updatedAt, isSample',
      formSubmissions: 'id, formId, leadId, submittedAt, idempotencyKey',
      landingPages: 'id, workspaceId, status, updatedAt, isSample',
      touchpoints: 'id, workspaceId, leadId, journeyId, timestamp',
      conversionEvents: 'id, workspaceId, leadId, type, timestamp',
      revenueRecords: 'id, workspaceId, leadId, transactionDate',
      scoringRules: 'id, workspaceId, enabled',
      automations: 'id, workspaceId, status, updatedAt, isSample',
      automationRuns: 'id, automationId, leadId, status, startedAt',
      automationJobs: 'id, automationId, runId, nodeId, executeAt, status',
      tasks: 'id, workspaceId, leadId, status, dueDate, isSample',
      notes: 'id, leadId, createdAt',
      inboxItems: 'id, workspaceId, read, archived, createdAt',
      messageTemplates: 'id, workspaceId, category',
      experiments: 'id, workspaceId, status',
      experimentAssignments: 'id, experimentId, journeyId, variantId',
      consentRecords: 'id, contactId, leadId, type, timestamp',
      botConfigurations: 'id, workspaceId',
      botSessions: 'id, botConfigId, state, updatedAt',
      botMessages: 'id, sessionId, timestamp',
      domainEvents: 'id, type, aggregateId, timestamp, idempotencyKey',
      auditEvents: 'id, action, entityType, entityId, timestamp',
      customFieldDefinitions: 'id, workspaceId',
      customFieldValues: 'id, leadId, fieldId',
      segments: 'id, workspaceId, type',
      scoreEvents: 'id, leadId, ruleId, timestamp',
      mediaAssets: 'id, workspaceId',
    });
  }
}

export const db = new LeadBotDB();
