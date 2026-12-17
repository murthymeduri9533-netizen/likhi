import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Ephemeral server signing secret (or env-provided) for httpOnly session cookies
const COOKIE_SECRET = process.env.LIKHI_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
export const SESSION_COOKIE_NAME = 'likhi_auth';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  sessionId?: string | null;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  sessionId?: string | null;
}

function loadUsers(): Record<string, StoredUser> {
  try {
    if (!fs.existsSync(USERS_FILE)) return {};
    return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function saveUsers(users: Record<string, StoredUser>): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hashHex] = storedHash.split(':');
  if (!salt || !hashHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function toPublicUser(u: StoredUser): PublicUser {
  return { id: u.id, name: u.name, email: u.email, sessionId: u.sessionId ?? null };
}

export function createUser(name: string, email: string, password: string): PublicUser {
  const normalized = email.trim().toLowerCase();
  const users = loadUsers();
  if (users[normalized]) {
    throw new Error('An account with this email already exists. Please Sign In.');
  }
  const user: StoredUser = {
    id: `usr-${Date.now()}`,
    name: name.trim(),
    email: normalized,
    passwordHash: hashPassword(password),
    sessionId: null,
    createdAt: new Date().toISOString()
  };
  users[normalized] = user;
  saveUsers(users);
  return toPublicUser(user);
}

export function authenticateUser(email: string, password: string): PublicUser {
  const normalized = email.trim().toLowerCase();
  const users = loadUsers();
  const user = users[normalized];
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new Error('Invalid email or password.');
  }
  return toPublicUser(user);
}

export function findUserByEmail(email: string): PublicUser | null {
  const users = loadUsers();
  const user = users[email.trim().toLowerCase()];
  return user ? toPublicUser(user) : null;
}

export function linkUserSession(email: string, sessionId: string): void {
  const normalized = email.trim().toLowerCase();
  const users = loadUsers();
  if (users[normalized]) {
    users[normalized].sessionId = sessionId;
    saveUsers(users);
  }
}

export function signAuthToken(email: string): string {
  const payload = Buffer.from(JSON.stringify({ email: email.toLowerCase(), iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', COOKIE_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAuthToken(token: string | undefined): string | null {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', COOKIE_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { email?: string };
    return parsed.email || null;
  } catch {
    return null;
  }
}
