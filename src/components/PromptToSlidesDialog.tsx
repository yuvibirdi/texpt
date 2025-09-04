import React, { useState } from 'react';
import './PromptToSlidesDialog.css';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { prompt: string; maxSlides: number; aspect: '169' | '43'; compileNow?: boolean }) => void;
}

export const PromptToSlidesDialog: React.FC<Props> = ({ open, onClose, onSubmit }) => {
  const [prompt, setPrompt] = useState('Create 8 slides explaining our architecture and key components');
  const [maxSlides, setMaxSlides] = useState(8);
  const [aspect, setAspect] = useState<'169' | '43'>('169');
  const [compileNow, setCompileNow] = useState(true);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
  onSubmit({ prompt: prompt.trim(), maxSlides: Math.max(1, Math.min(30, maxSlides)), aspect, compileNow });
  };

  return (
    <div className="prompt-modal-overlay" role="dialog" aria-modal="true">
      <div className="prompt-modal">
        <div className="prompt-modal-header">
          <h3>Prompt → Slides</h3>
          <button className="close-btn" onClick={onClose} aria-label="Close">×</button>
        </div>
        <form onSubmit={handleSubmit} className="prompt-modal-body">
          <label className="field">
            <span>Prompt</span>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={5}
              placeholder="Describe your deck..."
            />
          </label>

          <div className="row">
            <label className="field small">
              <span>Max slides</span>
              <input
                type="number"
                min={1}
                max={30}
                value={maxSlides}
                onChange={(e) => setMaxSlides(parseInt(e.target.value || '8', 10))}
              />
            </label>

            <label className="field small">
              <span>Aspect</span>
              <select value={aspect} onChange={(e) => setAspect(e.target.value === '43' ? '43' : '169')}>
                <option value="169">16:9</option>
                <option value="43">4:3</option>
              </select>
            </label>
          </div>

          <div className="actions">
            <button type="button" className="secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary">Generate</button>
          </div>

          <label className="field" style={{ alignItems: 'flex-start' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="checkbox"
                checked={compileNow}
                onChange={(e) => setCompileNow(e.target.checked)}
              />
              <span>Compile to PDF immediately (Electron only)</span>
            </span>
          </label>
        </form>
      </div>
    </div>
  );
};

export default PromptToSlidesDialog;
