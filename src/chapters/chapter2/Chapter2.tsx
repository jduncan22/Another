import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { expoOut, float, progress, sec } from '../../effects/motion';
import { chapter2 as cue } from './cues';
import { type Glyph, type GraphNode, links, nodes, rings } from './arrangement';
import './chapter2.css';

const TITLE = ['Teamwork', 'Graph'];

const GlyphIcon: React.FC<{ glyph: Glyph }> = ({ glyph }) => {
  const common = { fill: 'none', stroke: 'white', strokeWidth: 9, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  switch (glyph) {
    case 'chevron':
      return <path d="M30 62 L50 40 L70 62" {...common} />;
    case 'stack':
      return (
        <g {...common}>
          <rect x="28" y="28" width="30" height="30" rx="6" />
          <rect x="42" y="42" width="30" height="30" rx="6" />
        </g>
      );
    case 'dot':
      return <circle cx="50" cy="50" r="18" fill="white" />;
    case 'bars':
      return <path d="M32 70 V50 M50 70 V32 M68 70 V58" {...common} />;
    case 'triangle':
      return <path d="M50 30 L72 68 H28 Z" {...common} />;
    case 'diamond':
      return <path d="M50 26 L74 50 L50 74 L26 50 Z" fill="white" />;
    case 'check':
      return <path d="M30 52 L44 66 L72 36" {...common} />;
    case 'wave':
      return <path d="M24 56 Q37 34 50 50 T76 44" {...common} />;
  }
};

const Person: React.FC<{ node: Extract<GraphNode, { kind: 'person' }> }> = ({ node }) => (
  <svg viewBox="0 0 100 100" className="person-art">
    <circle cx="50" cy="50" r="50" fill={node.bg} />
    <clipPath id={`clip-${node.angle}-${node.ring}`}>
      <circle cx="50" cy="50" r="50" />
    </clipPath>
    <g clipPath={`url(#clip-${node.angle}-${node.ring})`}>
      <ellipse cx="50" cy="96" rx="34" ry="28" fill={node.shirt} />
      <circle cx="50" cy="42" r="19" fill={node.skin} />
    </g>
  </svg>
);

export const Chapter2: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  const placed = nodes.map((node, i) => {
    const ring = rings[node.ring];
    const dir = node.ring === 0 ? 1 : -1;
    const deg = node.angle + dir * cue.orbit.degreesPerSecond * t;
    const rad = (deg * Math.PI) / 180;
    const start = sec(cue.nodes.at + i * cue.nodes.gap);
    const out = progress(frame, start, start + sec(cue.nodes.flyOut), expoOut);
    const pop = progress(frame, start, start + sec(cue.nodes.flyOut * 0.6), Easing.out(Easing.back(2)));
    const depth = Math.sin(rad);
    return {
      node,
      x: Math.cos(rad) * (ring.width / 2) * out,
      y: Math.sin(rad) * (ring.height / 2) * out + float(frame, cue.orbit.bobAmount, 70 + i * 7, i * 13),
      scale: pop * (0.9 + 0.1 * depth),
      depth,
    };
  });

  const linesIn = progress(frame, sec(cue.lines.at), sec(cue.lines.at + cue.lines.fade));
  const camera = interpolate(frame, [0, sec(cue.length)], [1, cue.camera.pushIn]);

  let letterIndex = 0;
  return (
    <AbsoluteFill className="ch2">
      <div className="ch2-camera" style={{ transform: `scale(${camera})` }}>
        <svg className="stage ch2-lines" viewBox="-960 -540 1920 1080" style={{ opacity: linesIn }}>
          {links.map(([a, b]) => (
            <line key={`${a}-${b}`} x1={placed[a].x} y1={placed[a].y} x2={placed[b].x} y2={placed[b].y} />
          ))}
          {placed.map((p, i) => (
            <line key={`spoke-${i}`} className="spoke" x1={p.x * 0.4} y1={p.y * 0.4} x2={p.x} y2={p.y} />
          ))}
        </svg>

        <h1 className="ch2-title">
          {TITLE.map((word, w) => (
            <span className="ch2-word" key={word}>
              {word.split('').map((ch) => {
                const start = sec(cue.title.at + letterIndex++ * cue.title.letterGap + w * cue.title.wordGap);
                const rise = progress(frame, start, start + sec(cue.title.rise), Easing.out(Easing.cubic));
                return (
                  <span
                    className="ch2-letter"
                    key={letterIndex}
                    style={{ transform: `translateY(${(1 - rise) * 0.5}em)`, opacity: progress(frame, start, start + 2) }}
                  >
                    {ch}
                  </span>
                );
              })}
            </span>
          ))}
        </h1>

        {placed.map(({ node, x, y, scale, depth }, i) => (
          <div
            key={i}
            className={node.kind === 'app' ? 'ch2-tile' : 'ch2-person'}
            style={{
              width: node.size,
              height: node.size,
              backgroundColor: node.kind === 'app' ? node.color : undefined,
              transform: `translate(${x - node.size / 2}px, ${y - node.size / 2}px) scale(${scale})`,
              zIndex: depth > 0 ? 3 : 1,
            }}
          >
            {node.kind === 'app' ? (
              <svg viewBox="0 0 100 100">
                <GlyphIcon glyph={node.glyph} />
              </svg>
            ) : (
              <Person node={node} />
            )}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
