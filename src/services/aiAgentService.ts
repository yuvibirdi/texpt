import { Presentation, Slide, Theme, createDefaultBackground, createDefaultPresentationMetadata, createDefaultPresentationSettings, createDefaultSlideLayout, createDefaultTheme } from '../types/presentation';
import { latexGenerator } from './latexGenerator';
import { IChatLLM, ChatMessage } from './providers/types';

export interface PromptToSlidesOptions {
  prompt: string;
  maxSlides?: number;
  themeId?: string;
  aspect?: '169' | '43';
  model?: string;
}

export interface PromptToSlidesResult {
  presentation: Presentation;
  latex: string;
}

export class AIAgentService {
  constructor(private llm: IChatLLM) {}

  /**
   * Generate an outline and slide bullets from a prompt only (no project indexing),
   * then produce a Presentation and LaTeX via existing generator.
   */
  async promptToSlides(opts: PromptToSlidesOptions): Promise<PromptToSlidesResult> {
    const maxSlides = Math.min(Math.max(opts.maxSlides ?? 10, 1), 30);

    const sys: ChatMessage = {
      role: 'system',
      content: [
        'You are a senior engineer producing a concise technical presentation in JSON.',
        'Only output valid JSON. No backticks. The schema is:',
        '{ "title": string, "subtitle"?: string, "author"?: string, "slides": [ { "title": string, "bullets": string[] } ] }',
        `Limit slides to ${maxSlides}. Bullets should be terse (<= 12 words).`,
      ].join(' '),
    };
    const user: ChatMessage = { role: 'user', content: opts.prompt };
    const raw = await this.llm.chat([sys, user], { model: opts.model, maxTokens: 1500, temperature: 0.3 });

    let parsed: { title: string; subtitle?: string; author?: string; slides: Array<{ title: string; bullets: string[] }> };
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      // Guard: attempt quick fix if model wrapped code fences
      const cleaned = raw.replace(/^```json\n?|```$/g, '').trim();
      parsed = JSON.parse(cleaned);
    }

    const theme: Theme = {
      ...createDefaultTheme(),
      id: opts.themeId || 'default',
      latexOptions: { aspectratio: opts.aspect === '43' ? '43' : '169' },
      latexClass: 'beamer',
    };

    const slides: Slide[] = (parsed.slides || []).map((s, idx) => ({
      id: `slide-${idx + 1}`,
      title: s.title || `Slide ${idx + 1}`,
      elements: [
        {
          id: `el-${idx + 1}-1`,
          type: 'text',
          position: { x: 60, y: 160 },
          size: { width: 680, height: 380 },
          properties: { textAlign: 'left', fontSize: 20 },
          content: (s.bullets || []).map(b => `• ${b}`).join('\n'),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      connections: [],
      layout: createDefaultSlideLayout(),
      background: createDefaultBackground(),
      notes: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    const presentation: Presentation = {
      id: `pres-${Date.now()}`,
      title: parsed.title || 'Generated Presentation',
      slides,
      theme,
      metadata: {
        ...createDefaultPresentationMetadata(),
        title: parsed.title || 'Generated Presentation',
        subtitle: parsed.subtitle,
        author: parsed.author || '',
      },
      settings: createDefaultPresentationSettings(),
      createdAt: new Date(),
      updatedAt: new Date(),
      version: '1.0.0',
    };

    const latex = latexGenerator.generateDocument(presentation, { includeDocumentClass: true });
    return { presentation, latex };
  }
}

// Simple factory to choose provider by environment
export const createAIAgent = (): AIAgentService => {
  // Prefer Cerebras when API key exists; else fall back to Ollama
  const hasCerebras = typeof process !== 'undefined' && !!process.env.CEREBRAS_API_KEY;
  if (hasCerebras) {
    const { CerebrasChatAdapter } = require('./providers/cerebrasAdapter');
    return new AIAgentService(new CerebrasChatAdapter());
  }
  const { OllamaChatAdapter } = require('./providers/ollamaAdapter');
  return new AIAgentService(new OllamaChatAdapter());
};

// Convenience helper for app integration: create presentation from prompt
export const generatePresentationFromPrompt = async (prompt: string, opts: Partial<PromptToSlidesOptions> = {}) => {
  const agent = createAIAgent();
  return agent.promptToSlides({ prompt, ...opts });
};
