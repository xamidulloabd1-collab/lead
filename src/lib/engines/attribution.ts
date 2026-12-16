import { db, Touchpoint } from '../db/schema';

export type AttributionModel = 'first_touch' | 'last_touch' | 'linear';

export interface AttributionResult {
  sourceId: string;
  sourceName: string;
  revenue: number;
  touchpoints: number;
}

export async function calculateAttribution(
  workspaceId: string,
  model: AttributionModel
): Promise<AttributionResult[]> {
  const touchpoints = await db.touchpoints.where('workspaceId').equals(workspaceId).toArray();
  const revenues = await db.revenueRecords.where('workspaceId').equals(workspaceId).toArray();
  const sources = await db.sources.where('workspaceId').equals(workspaceId).toArray();
  const sourceMap = new Map(sources.map(s => [s.id, s.name]));

  // Group touchpoints by lead
  const byLead = new Map<string, Touchpoint[]>();
  for (const tp of touchpoints) {
    if (!tp.leadId) continue;
    if (!byLead.has(tp.leadId)) byLead.set(tp.leadId, []);
    byLead.get(tp.leadId)!.push(tp);
  }

  // Group revenue by lead
  const revByLead = new Map<string, number>();
  for (const r of revenues) {
    if (r.type === 'refund') continue;
    revByLead.set(r.leadId, (revByLead.get(r.leadId) || 0) + r.amount);
  }

  const results = new Map<string, AttributionResult>();

  for (const [leadId, tps] of byLead.entries()) {
    const revenue = revByLead.get(leadId) || 0;
    if (revenue <= 0) continue;
    const sorted = [...tps].sort((a, b) => a.timestamp - b.timestamp);

    let allocations: Array<{ sourceId: string; amount: number }> = [];

    if (model === 'first_touch') {
      const first = sorted[0];
      if (first.sourceId) allocations.push({ sourceId: first.sourceId, amount: revenue });
    } else if (model === 'last_touch') {
      const last = sorted[sorted.length - 1];
      if (last.sourceId) allocations.push({ sourceId: last.sourceId, amount: revenue });
    } else {
      // Linear: divide equally among unique sources
      const uniqueSources = Array.from(new Set(sorted.map(t => t.sourceId).filter(Boolean))) as string[];
      if (uniqueSources.length > 0) {
        const share = revenue / uniqueSources.length;
        allocations = uniqueSources.map(sid => ({ sourceId: sid, amount: share }));
      }
    }

    for (const alloc of allocations) {
      const existing = results.get(alloc.sourceId) || {
        sourceId: alloc.sourceId,
        sourceName: sourceMap.get(alloc.sourceId) || 'Unknown',
        revenue: 0,
        touchpoints: 0,
      };
      existing.revenue += alloc.amount;
      existing.touchpoints += 1;
      results.set(alloc.sourceId, existing);
    }
  }

  return Array.from(results.values()).sort((a, b) => b.revenue - a.revenue);
}

export function calculateMetrics(leads: any[], revenues: any[], expenses: any[]) {
  const uniqueLeads = leads.length;
  const qualified = leads.filter(l => l.score >= 40).length;
  const won = leads.filter(l => l.status === 'won').length;
  const closed = leads.filter(l => l.status === 'won' || l.status === 'lost').length;

  const totalRevenue = revenues.filter(r => r.type !== 'refund').reduce((s, r) => s + r.amount, 0);
  const totalSpending = expenses.reduce((s, e) => s + e.amount, 0);

  const leadConversionRate = uniqueLeads > 0 ? (uniqueLeads / 1000) * 100 : 0;
  const qualificationRate = uniqueLeads > 0 ? (qualified / uniqueLeads) * 100 : 0;
  const winRate = closed > 0 ? (won / closed) * 100 : 0;
  const costPerLead = uniqueLeads > 0 ? totalSpending / uniqueLeads : 0;
  const roas = totalSpending > 0 ? totalRevenue / totalSpending : 0;

  return {
    uniqueLeads,
    qualified,
    won,
    leadConversionRate,
    qualificationRate,
    winRate,
    totalRevenue,
    totalSpending,
    costPerLead,
    roas,
  };
}
