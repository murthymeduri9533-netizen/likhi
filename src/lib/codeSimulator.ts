import type { LikhiSession } from '@/types/likhi';

export interface CodePracticeResult {
  passed: boolean;
  checks: Array<{ name: string; ok: boolean; detail: string }>;
  tracedTo: string;
}

/**
 * Evaluates a user's API/schema contract or validation logic against
 * the active project's requirements (UC-001, NFRs, and async fallback rules).
 */
export function runCodePracticeSimulation(
  session: LikhiSession,
  codeSnippet: string
): CodePracticeResult {
  const lower = codeSnippet.toLowerCase();
  const checks = [
    {
      name: 'Mandatory Field Validation (US-001)',
      ok: /validate|required|if\s*\(!|throw|400/.test(lower),
      detail: 'Checks for missing/invalid mandatory fields before downstream submission.'
    },
    {
      name: 'Async Fallback / Timeout Resilience (EF-1)',
      ok: /queue|retry|fallback|timeout|async|catch/.test(lower),
      detail: 'Handles core API timeout (>5s) via async supervisor fallback queue.'
    },
    {
      name: 'Audit Trail / Correlation ID (NFR)',
      ok: /audit|log|trace|correlation|id/.test(lower),
      detail: 'Logs correlation/audit metadata for compliance and QA traceability.'
    }
  ];

  return {
    passed: checks.every((c) => c.ok),
    checks,
    tracedTo: `REQ-001 -> UC-001 -> TC-001 (${session.scenario.clientName})`
  };
}
