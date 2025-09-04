import { IChatLLM, ChatMessage, ChatOptions } from './types';

export interface OllamaConfig {
  baseUrl?: string; // default http://localhost:11434
  defaultModel?: string; // e.g., llama3:8b-instruct
}

export class OllamaChatAdapter implements IChatLLM {
  public name = 'ollama';
  private cfg: Required<OllamaConfig>;

  constructor(config: OllamaConfig = {}) {
    this.cfg = {
      baseUrl: config.baseUrl || 'http://localhost:11434',
      defaultModel: config.defaultModel || 'llama3.2:3b-instruct',
    } as Required<OllamaConfig>;
  }

  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<string> {
    const model = options?.model || this.cfg.defaultModel;
    const res = await fetch(`${this.cfg.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages,
        stream: false,
        options: {
          temperature: options?.temperature ?? 0.2,
          num_predict: options?.maxTokens ?? 1024,
        },
      }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`Ollama API error ${res.status}: ${text}`);
    }
    const data = await res.json();
    // Response: { message: { role, content } }
    return data?.message?.content || '';
  }
}
