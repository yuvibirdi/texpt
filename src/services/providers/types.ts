export type ChatRole = 'system' | 'user' | 'assistant';

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface ChatOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface IChatLLM {
  chat(messages: ChatMessage[], options?: ChatOptions): Promise<string>;
  name: string;
}
