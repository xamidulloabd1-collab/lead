import { db, Automation, AutomationNode, AutomationRun, Lead } from '../db/schema';
import { generateId } from '../db/repositories';

export async function triggerAutomations(eventType: string, payload: any) {
  const automations = await db.automations.filter(a => a.status === 'active').toArray();

  for (const automation of automations) {
    const triggerNode = automation.nodes.find(n => n.type === 'trigger');
    if (!triggerNode) continue;
    if (triggerNode.config.eventType !== eventType) continue;

    // Prevent infinite loops
    if (automation.version > 0 && payload._triggeredBy) continue;

    await executeAutomation(automation, payload);
  }
}

async function executeAutomation(automation: Automation, payload: any) {
  const runId = generateId('run');
  const logs: Array<{ nodeId: string; timestamp: number; result: string }> = [];

  await db.automationRuns.add({
    id: runId,
    automationId: automation.id,
    triggerEvent: payload.event || 'unknown',
    leadId: payload.leadId,
    status: 'running',
    startedAt: Date.now(),
    logs: [],
  });

  try {
    const trigger = automation.nodes.find(n => n.type === 'trigger');
    if (!trigger) throw new Error('No trigger');

    let current = trigger.id;
    const visited = new Set<string>([current]);

    for (let step = 0; step < 20; step++) {
      const outgoing = automation.edges.filter(e => e.source === current);
      if (outgoing.length === 0) break;

      let nextId: string | null = null;
      for (const edge of outgoing) {
        const target = automation.nodes.find(n => n.id === edge.target);
        if (!target) continue;

        if (target.type === 'condition') {
          const passed = await evaluateCondition(target.config, payload);
          const branchLabel = passed ? 'true' : 'false';
          const branchEdge = outgoing.find(e => e.label === branchLabel) || edge;
          nextId = branchEdge.target;
          logs.push({ nodeId: target.id, timestamp: Date.now(), result: `condition:${passed}` });
        } else if (target.type === 'action') {
          await executeAction(target.config, payload);
          logs.push({ nodeId: target.id, timestamp: Date.now(), result: `action:${target.config.actionType}` });
          nextId = target.id;
        } else if (target.type === 'end') {
          logs.push({ nodeId: target.id, timestamp: Date.now(), result: 'end' });
          nextId = null;
        } else {
          nextId = target.id;
        }
        break;
      }

      if (!nextId || visited.has(nextId)) break;
      visited.add(nextId);
      current = nextId;
    }

    await db.automationRuns.update(runId, {
      status: 'completed',
      completedAt: Date.now(),
      logs,
    });
  } catch (e: any) {
    await db.automationRuns.update(runId, {
      status: 'failed',
      completedAt: Date.now(),
      error: e.message,
      logs,
    });
  }
}

async function evaluateCondition(config: any, payload: any): Promise<boolean> {
  const { field, operator, value } = config;
  const lead = payload.leadId ? await db.leads.get(payload.leadId) : null;
  if (!lead) return false;

  const actual = (lead as any)[field];
  switch (operator) {
    case '=': return actual === value;
    case '!=': return actual !== value;
    case '>': return actual > value;
    case '<': return actual < value;
    case '>=': return actual >= value;
    case '<=': return actual <= value;
    case 'includes': return Array.isArray(actual) && actual.includes(value);
    default: return false;
  }
}

async function executeAction(config: any, payload: any) {
  const { actionType } = config;
  const lead = payload.leadId ? await db.leads.get(payload.leadId) : null;
  if (!lead) return;

  switch (actionType) {
    case 'add_tag':
      if (!lead.tags.includes(config.tag)) {
        await db.leads.update(lead.id, { tags: [...lead.tags, config.tag], updatedAt: Date.now() });
      }
      break;
    case 'remove_tag':
      await db.leads.update(lead.id, { tags: lead.tags.filter(t => t !== config.tag), updatedAt: Date.now() });
      break;
    case 'change_stage':
      await db.leads.update(lead.id, { stageId: config.stageId, updatedAt: Date.now() });
      break;
    case 'create_task':
      await db.tasks.add({
        id: generateId('tsk'),
        workspaceId: lead.workspaceId,
        leadId: lead.id,
        title: config.title || 'Follow-up',
        status: 'open',
        priority: 'medium',
        createdAt: Date.now(),
        isSample: false,
      });
      break;
    case 'add_note':
      await db.notes.add({
        id: generateId('nte'),
        leadId: lead.id,
        content: config.content || 'Automation note',
        createdAt: Date.now(),
      });
      break;
    case 'update_field':
      await db.leads.update(lead.id, { [config.field]: config.value, updatedAt: Date.now() });
      break;
  }
}
