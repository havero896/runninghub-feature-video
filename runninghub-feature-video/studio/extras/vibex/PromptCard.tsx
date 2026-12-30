import React, {type CSSProperties} from 'react';
import {Img, staticFile} from 'remotion';
import './prompt.css';

type PromptCardProps = {
  text: string;
  model: string;
  accent: string;
  caret?: boolean;
  pressScale?: number;
  glow?: number;
};

export const PromptCard = ({
  text,
  model,
  accent,
  caret = false,
  pressScale = 1,
  glow = 0,
}: PromptCardProps) => (
  <div className="vibex-prompt-card" style={{'--send-accent': accent} as CSSProperties}>
    <div className="vibex-prompt-copy" lang="zh-CN">
      {text}
      {caret && <span className="vibex-prompt-caret" aria-hidden="true" />}
    </div>

    <footer className="vibex-prompt-footer">
      <div className="vibex-prompt-meta">
        <Img
          src={staticFile('extras/brand/vibex-horizontal.svg')}
          alt="VibeX"
          className="vibex-prompt-logo"
        />
        {model ? <span className="vibex-prompt-model">{model}</span> : null}
      </div>

      <div className="vibex-prompt-action" role="img" aria-label="发送">
        <span
          className="vibex-prompt-glow"
          aria-hidden="true"
          style={{opacity: glow, scale: 1 + 0.32 * glow}}
        />
        <span className="vibex-prompt-send" style={{scale: pressScale}}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path
              d="M16 24.5V7.5M8.5 15L16 7.5 23.5 15"
              stroke="currentColor"
              strokeWidth="2.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </footer>
  </div>
);
