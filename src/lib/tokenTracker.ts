import type { ChannelId, PersonaId, TokenUsageRecord, TokenUsageSummary } from '@/types/likhi';

export function estimateTokens(text: string): number {
  if (!text) return 0;
  return Math.max(1, Math.ceil(text.length / 4));
}

export function createEmptyTokenSummary(): TokenUsageSummary {
  return {
    totalInputTokens: 0,
    totalOutputTokens: 0,
    totalTokens: 0,
    estimatedCostUsd: 0,
    softCapTokens: 50_000,
    hardCapTokens: 120_000,
    byPersona: {},
    byChannel: {},
    byMilestone: {},
    records: []
  };
}

export function recordTokenUsage(
  summary: TokenUsageSummary,
  entry: Omit<TokenUsageRecord, 'id' | 'timestamp' | 'totalTokens' | 'estimatedCostUsd'>
): TokenUsageSummary {
  const totalTokens = entry.inputTokens + entry.outputTokens;
  // Rough blended estimate ($0.50 / 1M tokens) clearly labeled as an estimate in UI
  const estimatedCostUsd = Number(((totalTokens / 1_000_000) * 0.5).toFixed(6));

  const record: TokenUsageRecord = {
    ...entry,
    id: `tok-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    totalTokens,
    estimatedCostUsd,
    timestamp: new Date().toISOString()
  };

  const byPersona = { ...summary.byPersona };
  byPersona[entry.personaId] = (byPersona[entry.personaId] || 0) + totalTokens;

  const byChannel = { ...summary.byChannel };
  byChannel[entry.channel] = (byChannel[entry.channel] || 0) + totalTokens;

  const byMilestone = { ...summary.byMilestone };
  byMilestone[entry.milestoneId] = (byMilestone[entry.milestoneId] || 0) + totalTokens;

  return {
    ...summary,
    totalInputTokens: summary.totalInputTokens + entry.inputTokens,
    totalOutputTokens: summary.totalOutputTokens + entry.outputTokens,
    totalTokens: summary.totalTokens + totalTokens,
    estimatedCostUsd: Number((summary.estimatedCostUsd + estimatedCostUsd).toFixed(6)),
    byPersona: byPersona as Record<PersonaId, number>,
    byChannel: byChannel as Record<ChannelId, number>,
    byMilestone,
    records: [...summary.records.slice(-49), record]
  };
}
