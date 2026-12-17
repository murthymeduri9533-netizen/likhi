import { decryptSecret, encryptSecret, redactSecrets, validateLoopbackUrl, validateRemoteHttpsUrl } from './security';

export type AiProviderMode = 'builtin' | 'byo-ai' | 'local-laptop';

export interface StoredAiConfig {
  mode: AiProviderMode;
  model: string;
  remoteEndpoint?: string;
  localEndpoint?: string;
  localOptIn?: boolean;
  encryptedApiKey?: string;
}

export interface PublicAiConfig {
  mode: AiProviderMode;
  model: string;
  remoteEndpoint?: string;
  localEndpoint?: string;
  localOptIn: boolean;
  hasKey: boolean;
}

// Session-scoped in-memory AI configuration (never written to client localStorage or logs)
const sessionAiConfigs = new Map<string, StoredAiConfig>();

export function getPublicAiConfig(sessionId: string): PublicAiConfig {
  const cfg = sessionAiConfigs.get(sessionId);
  if (!cfg) {
    return {
      mode: 'builtin',
      model: 'likhi-deterministic-v2',
      localOptIn: false,
      hasKey: false
    };
  }
  return {
    mode: cfg.mode,
    model: cfg.model,
    remoteEndpoint: cfg.remoteEndpoint,
    localEndpoint: cfg.localEndpoint,
    localOptIn: Boolean(cfg.localOptIn),
    hasKey: Boolean(cfg.encryptedApiKey)
  };
}

export function setAiConfig(
  sessionId: string,
  input: {
    mode: AiProviderMode;
    model?: string;
    remoteEndpoint?: string;
    localEndpoint?: string;
    localOptIn?: boolean;
    apiKey?: string;
  }
): PublicAiConfig {
  if (input.mode === 'builtin') {
    sessionAiConfigs.set(sessionId, { mode: 'builtin', model: 'likhi-deterministic-v2' });
    return getPublicAiConfig(sessionId);
  }

  if (input.mode === 'byo-ai') {
    const endpoint = input.remoteEndpoint?.trim() || 'https://api.openai.com/v1/chat/completions';
    validateRemoteHttpsUrl(endpoint);
    const prev = sessionAiConfigs.get(sessionId);
    const encryptedApiKey = input.apiKey?.trim()
      ? encryptSecret(input.apiKey.trim())
      : prev?.encryptedApiKey;
    if (!encryptedApiKey) {
      throw new Error('BYO-AI mode requires an API key.');
    }
    sessionAiConfigs.set(sessionId, {
      mode: 'byo-ai',
      model: input.model?.trim() || 'gpt-4o-mini',
      remoteEndpoint: endpoint,
      encryptedApiKey
    });
    return getPublicAiConfig(sessionId);
  }

  const localUrl = input.localEndpoint?.trim() || 'http://127.0.0.1:11434/v1/chat/completions';
  validateLoopbackUrl(localUrl, Boolean(input.localOptIn));
  sessionAiConfigs.set(sessionId, {
    mode: 'local-laptop',
    model: input.model?.trim() || 'llama3.2',
    localEndpoint: localUrl,
    localOptIn: true
  });
  return getPublicAiConfig(sessionId);
}

export function clearAiConfig(sessionId: string): PublicAiConfig {
  sessionAiConfigs.delete(sessionId);
  return getPublicAiConfig(sessionId);
}

export async function checkLocalHealth(
  rawEndpoint: string,
  optIn: boolean
): Promise<{ reachable: boolean; models: string[]; message: string }> {
  const url = validateLoopbackUrl(rawEndpoint, optIn);
  const baseOrigin = `${url.protocol}//${url.host}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);

  try {
    // Try Ollama /api/tags or OpenAI-compatible /v1/models
    const res = await fetch(`${baseOrigin}/api/tags`, { signal: controller.signal }).catch(() => null);
    if (res && res.ok) {
      const data = (await res.json()) as { models?: Array<{ name: string }> };
      const models = (data.models || []).map((m) => m.name);
      return { reachable: true, models, message: `Connected to local runtime (${models.length} models found).` };
    }
    const v1Res = await fetch(`${baseOrigin}/v1/models`, { signal: controller.signal }).catch(() => null);
    if (v1Res && v1Res.ok) {
      const data = (await v1Res.json()) as { data?: Array<{ id: string }> };
      const models = (data.data || []).map((m) => m.id);
      return { reachable: true, models, message: `Connected to local OpenAI-compatible runtime (${models.length} models).` };
    }
    return { reachable: false, models: [], message: 'Local runtime unreachable. Falling back gracefully to built-in engine.' };
  } catch {
    return { reachable: false, models: [], message: 'Local health check timed out. Falling back to built-in engine.' };
  } finally {
    clearTimeout(timer);
  }
}

export async function callConfiguredModel(
  sessionId: string,
  systemPrompt: string,
  userPrompt: string
): Promise<{ text: string; inputTokens: number; outputTokens: number } | null> {
  const cfg = sessionAiConfigs.get(sessionId);
  if (!cfg || cfg.mode === 'builtin') return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const endpoint = cfg.mode === 'byo-ai' ? cfg.remoteEndpoint! : cfg.localEndpoint!;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (cfg.mode === 'byo-ai' && cfg.encryptedApiKey) {
      headers.Authorization = `Bearer ${decryptSecret(cfg.encryptedApiKey)}`;
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model: cfg.model,
        messages: [
          { role: 'system', content: redactSecrets(systemPrompt) },
          { role: 'user', content: redactSecrets(userPrompt) }
        ],
        temperature: 0.6,
        max_tokens: 320
      })
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) return null;

    return {
      text: redactSecrets(text),
      inputTokens: data.usage?.prompt_tokens ?? Math.ceil((systemPrompt.length + userPrompt.length) / 4),
      outputTokens: data.usage?.completion_tokens ?? Math.ceil(text.length / 4)
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
