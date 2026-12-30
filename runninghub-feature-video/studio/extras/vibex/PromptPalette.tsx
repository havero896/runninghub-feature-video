import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PromptCard} from './PromptCard';

const colors = [
  {id: 'A', label: '松石青', hex: '#078578'},
  {id: 'B', label: '海蓝青', hex: '#087F99'},
  {id: 'C', label: '翡翠绿', hex: '#0B7763'},
  {id: 'D', label: '深湖青', hex: '#23687A'},
];

export const PromptPalette = () => (
  <AbsoluteFill className="vibex-palette">
    <header className="vibex-palette-header">
      <h1>VibeX 浅色对话框</h1>
      <span>确认按钮配色</span>
    </header>
    <div className="vibex-palette-grid">
      {colors.map(({id, label, hex}) => (
        <section className="vibex-palette-choice" key={id}>
          <div className="vibex-palette-label">
            <span className="vibex-palette-letter">{id}</span>
            <span>{label}</span>
            <span className="vibex-palette-hex">{hex}</span>
          </div>
          <div className="vibex-palette-sample">
            <PromptCard text="帮我搭建一个短剧的剧本生成器" model="模型示例" accent={hex} />
          </div>
        </section>
      ))}
    </div>
  </AbsoluteFill>
);
