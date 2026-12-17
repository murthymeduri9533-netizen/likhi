export interface PasswordRuleResult {
  id: string;
  label: string;
  passed: boolean;
}

export function evaluatePasswordRules(password: string): {
  valid: boolean;
  score: number;
  rules: PasswordRuleResult[];
} {
  const rules: PasswordRuleResult[] = [
    { id: 'len', label: 'At least 8 characters', passed: password.length >= 8 },
    { id: 'upper', label: 'At least 1 uppercase letter (A-Z)', passed: /[A-Z]/.test(password) },
    { id: 'lower', label: 'At least 1 lowercase letter (a-z)', passed: /[a-z]/.test(password) },
    { id: 'num', label: 'At least 1 number (0-9)', passed: /[0-9]/.test(password) },
    { id: 'special', label: 'At least 1 special character (!@#$%^&*)', passed: /[^A-Za-z0-9]/.test(password) }
  ];
  const score = rules.filter((r) => r.passed).length;
  return { valid: score === rules.length, score, rules };
}
