// Server-side in-memory vault for real Gmail OAuth tokens.
// Tokens are never logged, never stored in client storage, and never exposed in API responses.

interface GmailEntry {
  accessToken: string;
  email: string;
  connectedAt: string;
}

const g = globalThis as typeof globalThis & {
  __likhiGmailVault?: Map<string, GmailEntry>;
};

const vault: Map<string, GmailEntry> = g.__likhiGmailVault ?? new Map<string, GmailEntry>();
g.__likhiGmailVault = vault;

export function setGmailConnection(sessionId: string, accessToken: string, email: string) {
  vault.set(sessionId, {
    accessToken,
    email,
    connectedAt: new Date().toISOString()
  });
}

export function getGmailConnection(sessionId: string): GmailEntry | null {
  return vault.get(sessionId) || null;
}

export function revokeGmailConnection(sessionId: string) {
  vault.delete(sessionId);
}
