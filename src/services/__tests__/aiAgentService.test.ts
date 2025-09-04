import { AIAgentService } from '../aiAgentService';
import { IChatLLM, ChatMessage } from '../providers/types';

class MockLLM implements IChatLLM {
  name = 'mock';
  async chat(messages: ChatMessage[]): Promise<string> {
    // Simple fixed JSON payload
    return JSON.stringify({
      title: 'Demo Talk',
      subtitle: 'Mocked Outline',
      author: 'Unit Test',
      slides: [
        { title: 'Intro', bullets: ['Goal', 'Scope'] },
        { title: 'Design', bullets: ['API', 'Adapters'] },
      ],
    });
  }
}

describe('AIAgentService', () => {
  it('should generate presentation and latex from prompt', async () => {
    const svc = new AIAgentService(new MockLLM());
    const { presentation, latex } = await svc.promptToSlides({ prompt: 'Build a RAG plan', maxSlides: 5 });
    expect(presentation.slides.length).toBeGreaterThan(0);
    expect(latex).toContain('\\documentclass');
    expect(latex).toContain('\\begin{document}');
  });
});
