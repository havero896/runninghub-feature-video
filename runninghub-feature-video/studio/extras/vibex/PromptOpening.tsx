import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {PromptCard} from './PromptCard';

type PromptOpeningProps = {
  prompt: string;
  model: string;
  accent: string;
  typingStartSeconds: number;
  typingEndSeconds: number;
  sendSeconds: number;
  pushPercent: number;
  slidePixels: number;
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const segmenter = new Intl.Segmenter('zh-CN', {granularity: 'grapheme'});

export const PromptOpening = ({
  prompt,
  model,
  accent,
  typingStartSeconds,
  typingEndSeconds,
  sendSeconds,
  pushPercent,
  slidePixels,
}: PromptOpeningProps) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const characters = Array.from(segmenter.segment(prompt), entry => entry.segment);
  const typingStart = Math.max(0, Math.min(durationInFrames - 3, Math.round(typingStartSeconds * fps)));
  const typingEnd = Math.max(typingStart + 1, Math.min(durationInFrames - 2, Math.round(typingEndSeconds * fps)));
  const sendFrame = Math.max(typingEnd + 1, Math.min(durationInFrames - 1, Math.round(sendSeconds * fps)));
  const typed = Math.floor(interpolate(frame, [typingStart, typingEnd], [0, characters.length], clamp));
  const pressFrame = frame - sendFrame;
  const entryEasing = {...clamp, easing: Easing.out(Easing.cubic)};

  return (
    <AbsoluteFill className="vibex-prompt-stage" style={{display: 'grid', placeItems: 'center'}}>
      <div style={{
        scale: interpolate(frame, [0, 10], [1 - pushPercent / 100, 1], entryEasing),
        translate: `${interpolate(frame, [0, 10], [slidePixels, 0], entryEasing)}px 0px`,
      }}>
        <PromptCard
          text={characters.slice(0, typed).join('')}
          model={model}
          accent={accent}
          caret={frame >= typingStart - 2 && frame < typingEnd + 3}
          pressScale={interpolate(pressFrame, [-1, 1, 4, 8], [1, 0.92, 1.045, 1], clamp)}
          glow={interpolate(pressFrame, [0, 2, 8], [0, 0.68, 0], clamp)}
        />
      </div>
    </AbsoluteFill>
  );
};
