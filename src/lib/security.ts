import crypto from 'crypto';

// Ephemeral server-memory encryption key for session-scoped BYO-AI credentials
const EPHEMERAL_KEY = crypto.randomBytes(32);

export function encryptSecret(plain: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', EPHEMERAL_KEY, iv);
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptSecret(payload: string): string {
  const [ivHex, tagHex, dataHex] = payload.split(':');
  if (!ivHex || !tagHex || !dataHex) throw new Error('Invalid encrypted secret');
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    EPHEMERAL_KEY,
    Buffer.from(ivHex, 'hex')
  );
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, 'hex')),
    decipher.final()
  ]);
  return decrypted.toString('utf8');
}

export function redactSecrets(input: string): string {
  return input
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(/sk-[A-Za-z0-9_-]{12,}/g, '[REDACTED_KEY]')
    .replace(/AIza[A-Za-z0-9_-]{16,}/g, '[REDACTED_KEY]');
}

export function validateRemoteHttpsUrl(rawUrl: string): URL {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:') {
    throw new Error('Security Policy: Remote AI endpoints must use HTTPS.');
  }
  const host = parsed.hostname.toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1' || host === '::1') {
    throw new Error('Security Policy: Use Local Laptop AI mode for loopback endpoints.');
  }
  return parsed;
}

const APPROVED_LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost']);
const APPROVED_LOCAL_PORTS = new Set(['11434', '1234', '8080', '8000']);

export function validateLoopbackUrl(rawUrl: string, explicitOptIn: boolean): URL {
  if (!explicitOptIn) {
    throw new Error('Security Policy: Explicit user opt-in is required for local laptop AI connections.');
  }
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Security Policy: Invalid protocol for local AI endpoint.');
  }
  if (!APPROVED_LOOPBACK_HOSTS.has(parsed.hostname.toLowerCase())) {
    throw new Error('Security Policy: Only 127.0.0.1 or localhost are permitted for local AI.');
  }
  const port = parsed.port || (parsed.protocol === 'https:' ? '443' : '80');
  if (!APPROVED_LOCAL_PORTS.has(port)) {
    throw new Error(`Security Policy: Local port ${port} is not in the approved loopback list (11434, 1234, 8080, 8000).`);
  }
  return parsed;
}
