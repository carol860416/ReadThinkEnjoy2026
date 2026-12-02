import React, { useEffect, useState } from 'react';
import { Captions, Pause, Play, RotateCcw } from 'lucide-react';
import { VideoChapter } from '../types/exhibition';

interface VideoPlayerProps {
  title: string;
  thumbnail: string;
  durationSeconds?: number;
  durationLabel?: string;
  youtubeEmbedUrl?: string;
  chapters?: VideoChapter[];
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = (props) => {
  if (props.youtubeEmbedUrl) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-stone-200 bg-black">
        <iframe
          src={props.youtubeEmbedUrl}
          title={props.title}
          className="h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    );
  }

  return <InteractiveVideoPlayer {...props} />;
};

const InteractiveVideoPlayer: React.FC<VideoPlayerProps> = ({
  title,
  thumbnail,
  durationSeconds = 300,
  durationLabel = '05:00',
  chapters = [],
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);
  const [showCaptions, setShowCaptions] = useState(true);
  const [imgError, setImgError] = useState(false);

  // Determine active chapter based on currentTime
  const activeChapterIndex = chapters.reduce((acc, ch, idx) => {
    return currentTime >= ch.startSeconds ? idx : acc;
  }, 0);
  const activeChapter = chapters[activeChapterIndex] ?? chapters[0];

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + playbackRate;
        if (next >= durationSeconds) {
          setIsPlaying(false);
          return durationSeconds;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, playbackRate, durationSeconds]);

  const handleTogglePlay = () => {
    if (currentTime >= durationSeconds) {
      setCurrentTime(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentTime(Number(e.target.value));
  };

  const handleSelectChapter = (startSec: number) => {
    setCurrentTime(startSec);
    setIsPlaying(true);
  };

  const cycleSpeed = () => {
    setPlaybackRate((prev) => (prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : 1));
  };

  const progressPct = Math.min(100, Math.round((currentTime / durationSeconds) * 100));

  return (
    <div className="space-y-4">
      {/* Video Frame */}
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-stone-200 bg-[#1C1917]">
        {!imgError ? (
          <img
            src={thumbnail}
            alt={title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover transition-transform duration-700 ${
              isPlaying ? 'scale-[1.03]' : 'scale-100'
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#292524] text-stone-300">
            <p className="font-serif text-base">{title}</p>
          </div>
        )}

        {/* Measured Contrast Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/20" />

        {/* Top Chapter Indicator */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3.5 sm:p-4 text-xs text-white/90">
          <span className="font-medium truncate max-w-[70%]">
            {activeChapter ? `${activeChapter.timeLabel} · ${activeChapter.title}` : title}
          </span>
          <span className="tabular-nums text-white/80 shrink-0">
            {formatSeconds(currentTime)} / {durationLabel}
          </span>
        </div>

        {/* Center Play Trigger when paused */}
        {!isPlaying && (
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label="播放自拍影片"
            className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#1C1917] shadow-lg transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-white"
          >
            <Play className="ml-0.5 h-6 w-6 fill-current" />
          </button>
        )}

        {/* Bottom Synchronized Caption & Controls */}
        <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 space-y-3">
          {showCaptions && activeChapter && (
            <div className="mx-auto max-w-2xl rounded-lg bg-black/70 px-3.5 py-2 text-center backdrop-blur-xs">
              <p className="text-xs font-medium text-stone-300">{activeChapter.speaker}</p>
              <p className="mt-0.5 text-sm leading-snug text-white">{activeChapter.caption}</p>
            </div>
          )}

          {/* Scrub Bar */}
          <div className="space-y-1.5">
            <div className="relative flex items-center">
              <input
                type="range"
                min={0}
                max={durationSeconds}
                value={currentTime}
                onChange={handleSeek}
                aria-label="影片播放進度"
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/30 accent-[#0F5E59]"
              />
            </div>

            <div className="flex items-center justify-between text-xs text-white">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? '暫停' : '播放'}
                  className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md hover:bg-white/15"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentTime(0);
                    setIsPlaying(false);
                  }}
                  aria-label="從頭重播"
                  className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md hover:bg-white/15"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <span className="text-xs text-white/80 tabular-nums hidden sm:inline">
                  進度 {progressPct}%
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={cycleSpeed}
                  className="min-h-[36px] rounded-md px-2.5 text-xs font-medium tabular-nums hover:bg-white/15"
                >
                  {playbackRate}x
                </button>
                <button
                  type="button"
                  onClick={() => setShowCaptions((prev) => !prev)}
                  aria-pressed={showCaptions}
                  className={`inline-flex min-h-[36px] items-center gap-1 rounded-md px-2.5 text-xs font-medium ${
                    showCaptions ? 'bg-white/20 text-white' : 'text-white/70 hover:bg-white/15'
                  }`}
                >
                  <Captions className="h-4 w-4" />
                  <span>字幕</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Chapter Selector */}
      <div className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-4">
        <p className="text-xs font-semibold text-[#1C1917]">影片章節分段點選</p>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {chapters.map((chapter, index) => {
            const isActive = index === activeChapterIndex;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => handleSelectChapter(chapter.startSeconds)}
                className={`flex flex-col rounded-lg border p-3 text-left transition-colors duration-150 ${
                  isActive
                    ? 'border-[#0F5E59] bg-white'
                    : 'border-stone-200 bg-white/70 hover:border-stone-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#0F5E59] tabular-nums">
                    {chapter.timeLabel}
                  </span>
                  <span className="truncate text-[#78716C]">{chapter.speaker}</span>
                </div>
                <p className="mt-1 text-sm font-medium text-[#1C1917]">{chapter.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#57534E]">{chapter.keyTakeaway}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
