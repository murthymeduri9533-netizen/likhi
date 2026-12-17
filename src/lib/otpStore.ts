const otpStore = new Map<string, { code: string; expiresAt: number; lastSentAt: number }>();

export function getOtpEntry(identifier: string) {
  return otpStore.get(identifier.trim().toLowerCase());
}

export function setOtpEntry(identifier: string, entry: { code: string; expiresAt: number; lastSentAt: number }) {
  otpStore.set(identifier.trim().toLowerCase(), entry);
}

export function clearOtpEntry(identifier: string) {
  otpStore.delete(identifier.trim().toLowerCase());
}
