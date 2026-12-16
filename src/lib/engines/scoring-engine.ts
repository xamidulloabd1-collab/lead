import { db, ScoringRule } from '../db/schema';
import { generateId } from '../db/repositories';

export const DEFAULT_SCORING_RULES = [
  { name: 'Aniq mahsulot qiziqishi', field: 'productInterest', operator: 'exists', value: true, points: 25 },
  { name: 'Aloqa so\'rovi tasdiqlangan', field: 'consentContact', operator: '=', value: true, points: 20 },
  { name: 'Byudjet mosligi', field: 'estimatedValue', operator: '>=', value: 1000000, points: 20 },
  { name: 'Xizmat talabi', field: 'productInterest', operator: 'exists', value: true, points: 20 },
  { name: 'Xarid muddati', field: 'tags', operator: 'includes', value: 'ready-to-buy', points: 15 },
];

export async function seedDefaultScoringRules(workspaceId: string): Promise<void> {
  const existing = await db.scoringRules.where('workspaceId').equals(workspaceId).count();
  if (existing > 0) return;

  for (const r of DEFAULT_SCORING_RULES) {
    await db.scoringRules.add({
      id: generateId('scr'),
      workspaceId,
      name: r.name,
      field: r.field,
      operator: r.operator,
      value: r.value,
      points: r.points,
      enabled: true,
      description: r.name,
    });
  }
}

export function getScoreCategory(score: number): 'cold' | 'warm' | 'hot' {
  if (score <= 39) return 'cold';
  if (score <= 69) return 'warm';
  return 'hot';
}
