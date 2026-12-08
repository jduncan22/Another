import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Player, type PlayerRef } from '@remotion/player';
import { HypeVideo } from '../src/HypeVideo';
import { VIDEO, chapters, totalFrames } from '../src/timeline';
import './preview.css';

const App: React.FC = () => {
  const player = useRef<PlayerRef>(null);
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const p = player.current;
    if (!p) return;
    const onFrame = (e: { detail: { frame: number } }) => setFrame(e.detail.frame);
    p.addEventListener('frameupdate', onFrame);
    return () => p.removeEventListener('frameupdate', onFrame);
  }, []);

  const jumpTo = (from: number) => {
    player.current?.seekTo(from);
    player.current?.play();
  };

  const active = chapters.findIndex((c) => frame >= c.from && frame < c.from + c.frames);

  return (
    <div className="preview">
      <header className="preview-header">
        <span className="preview-title">Hype video · first pass</span>
        <span className="preview-time">
          {(frame / VIDEO.fps).toFixed(2)}s / {(totalFrames / VIDEO.fps).toFixed(2)}s
        </span>
      </header>

      <main className="preview-stage">
        <Player
          ref={player}
          component={HypeVideo}
          durationInFrames={totalFrames}
          fps={VIDEO.fps}
          compositionWidth={VIDEO.width}
          compositionHeight={VIDEO.height}
          className="preview-player"
          controls
          loop
        />
      </main>

      <nav className="chapter-bar">
        {chapters.map((c, i) => (
          <button
            key={c.label}
            className={`chapter-button${i === active ? ' is-active' : ''}`}
            onClick={() => jumpTo(c.from)}
          >
            <span className="chapter-number">{i + 1}</span>
            {c.label}
          </button>
        ))}
      </nav>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(<App />);
