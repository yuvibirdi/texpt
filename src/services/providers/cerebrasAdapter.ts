import { IChatLLM, ChatMessage, ChatOptions } from './types';

export interface CerebrasConfig {
  apiKey?: string;
  baseUrl?: string; // e.g., https://api.cerebras.ai/v1 or docs endpoint
  defaultModel?: string;
}

export class CerebrasChatAdapter implements IChatLLM {
  public name = 'cerebras';
  private cfg: Required<CerebrasConfig>;

  constructor(config: CerebrasConfig = {}) {
    const apiKey = config.apiKey || (typeof process !== 'undefined' ? process.env.CEREBRAS_API_KEY : undefined) || '';
    this.cfg = {
      apiKey,
      baseUrl: config.baseUrl || 'https://api.cerebras.ai/v1',
      defaultModel: config.defaultModel || 'qwen-3-coder-480b',
    } as Required<CerebrasConfig>;
  }

  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<string> {
    const model = options?.model || this.cfg.defaultModel;
    const body = {
      model,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
      temperature: options?.temperature ?? 0.2,
      max_tokens: options?.maxTokens ?? 1024,
    } as any;

    const res = await fetch(`${this.cfg.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.cfg.apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`Cerebras API error ${res.status}: ${text}`);
    }

    const data = await res.json();
    // Expect OpenAI-like shape
    const content = data?.choices?.[0]?.message?.content || data?.choices?.[0]?.text || '';
    return String(content);
  }
}
