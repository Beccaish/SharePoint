import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  CheckCircle2,
  FileText,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import { TrainingDocItem } from '../types/portal';

interface TrainingVideoModalProps {
  doc: TrainingDocItem | null;
  completed: boolean;
  onToggleComplete: (id: string) => void;
  onClose: () => void;
}

function formatTimecode(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export const TrainingVideoModal: React.FC<TrainingVideoModalProps> = ({
  doc,
  completed,
  onToggleComplete,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState<1 | 1.25 | 1.5>(1);
  const [showCaptions, setShowCaptions] = useState(true);

  useEffect(() => {
    setCurrentTime(0);
    setPlaying(true);
  }, [doc?.id]);

  const activeChapter = useMemo(() => {
    if (!doc) return null;
    let found = doc.chapters[0];
    for (const ch of doc.chapters) {
      if (currentTime >= ch.startSec) {
        found = ch;
      }
    }
    return found;
  }, [doc, currentTime]);

  // Playback timer
  useEffect(() => {
    if (!doc || !playing) return;
    let last = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const dt = ((now - last) / 1000) * speed;
      last = now;
      setCurrentTime((prev) => {
        const next = prev + dt;
        if (next >= doc.durationSec) {
          setPlaying(false);
          return doc.durationSec;
        }
        return next;
      });
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [doc, playing, speed]);

  // Render animated walkthrough scene on 16:9 HTML5 Canvas
  useEffect(() => {
    if (!doc || !activeChapter) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const progress = currentTime / Math.max(doc.durationSec, 1);
    const localProgress = Math.min(
      1,
      Math.max(0, (currentTime - activeChapter.startSec) / 12)
    );

    // Background slate-plum workspace
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#1C172E');
    bgGrad.addColorStop(1, '#2D244A');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Mock SharePoint browser frame inside the video
    const padX = 54;
    const padY = 38;
    const frameW = w - padX * 2;
    const frameH = h - padY * 2 - 22;

    ctx.fillStyle = '#F3F2F5';
    ctx.beginPath();
    ctx.roundRect(padX, padY, frameW, frameH, 10);
    ctx.fill();

    // Top SharePoint bar inside video
    ctx.fillStyle = '#2B2846';
    ctx.beginPath();
    ctx.roundRect(padX, padY, frameW, 28, [10, 10, 0, 0]);
    ctx.fill();

    ctx.fillStyle = '#B8007E';
    ctx.fillRect(padX, padY + 28, frameW, 30);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('FRESH  |  Training Walkthrough', padX + 16, padY + 48);

    // Chapter step badge inside video
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(padX + 22, padY + 76, frameW - 44, frameH - 96, 8);
    ctx.fill();

    ctx.fillStyle = '#B8007E';
    ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(activeChapter.title, padX + 42, padY + 108);

    // Animated visual steps depending on chapter visualFocus
    const boxX = padX + 42;
    const boxY = padY + 126;
    const boxW = frameW - 84;

    if (activeChapter.visualFocus === 'checklist' || activeChapter.visualFocus === 'metadata') {
      const rows = [
        'isDomainIsolated: true',
        'requiresCustomScript: false',
        'Zero external CDNs verified',
      ];
      rows.forEach((label, idx) => {
        const y = boxY + idx * 44;
        const checked = localProgress > idx * 0.25 + 0.1;
        ctx.fillStyle = checked ? '#F8ECF4' : '#F6F6F9';
        ctx.beginPath();
        ctx.roundRect(boxX, y, boxW, 34, 6);
        ctx.fill();

        ctx.fillStyle = checked ? '#B8007E' : '#CBD5E1';
        ctx.beginPath();
        ctx.arc(boxX + 18, y + 17, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1F1D2B';
        ctx.font = '500 13px "JetBrains Mono", monospace';
        ctx.fillText(label, boxX + 38, y + 21);
      });
    } else if (activeChapter.visualFocus === 'upload') {
      // Animated package upload progress bar
      ctx.fillStyle = '#F8F7FA';
      ctx.strokeStyle = '#B8007E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, 92, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#1F1D2B';
      ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Deploying my-fresh-portal.sppkg to App Catalog...', boxX + 20, boxY + 34);

      ctx.fillStyle = '#E2E2E8';
      ctx.beginPath();
      ctx.roundRect(boxX + 20, boxY + 54, boxW - 40, 12, 6);
      ctx.fill();

      ctx.fillStyle = '#B8007E';
      ctx.beginPath();
      ctx.roundRect(
        boxX + 20,
        boxY + 54,
        Math.max(24, (boxW - 40) * Math.min(1, localProgress + 0.15)),
        12,
        6
      );
      ctx.fill();
    } else {
      // Permissions / Publish card animation
      ctx.fillStyle = '#251D3A';
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, 118, 8);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        activeChapter.visualFocus === 'permissions'
          ? 'Least-Privilege API Scope Verification'
          : 'Ready to Publish on Modern SharePoint Page',
        boxX + 22,
        boxY + 40
      );

      ctx.fillStyle = '#E58BC9';
      ctx.font = '400 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(doc.title, boxX + 22, boxY + 66);

      ctx.fillStyle = '#16A34A';
      ctx.beginPath();
      ctx.roundRect(boxX + 22, boxY + 80, 165, 24, 4);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('VERIFIED & APPROVED', boxX + 34, boxY + 96);
    }

    // Animated presenter pointer cursor gliding smoothly
    const cursorX = boxX + 120 + Math.sin(progress * Math.PI * 4) * 140;
    const cursorY = boxY + 58 + Math.cos(progress * Math.PI * 3) * 28;
    ctx.fillStyle = '#B8007E';
    ctx.beginPath();
    ctx.moveTo(cursorX, cursorY);
    ctx.lineTo(cursorX + 14, cursorY + 10);
    ctx.lineTo(cursorX + 6, cursorY + 16);
    ctx.closePath();
    ctx.fill();
  }, [doc, activeChapter, currentTime]);

  if (!doc) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-label={`Training video: ${doc.title}`}
    >
      <div className="bg-white rounded-md border border-slate-200 shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-[#251D3A] text-white px-5 py-3.5 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 rounded bg-[#B8007E] flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold truncate">{doc.title}</h3>
              <p className="text-[11px] text-slate-300 tabular-nums truncate">
                {doc.category} · {doc.author} · {doc.durationLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded hover:bg-white/10 flex items-center justify-center shrink-0"
            aria-label="Close training video modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body: Video Player + Chapter Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto">
          {/* Left 8 cols: Video Stage + Controls */}
          <div className="lg:col-span-8 bg-[#120E1E] flex flex-col">
            <div className="relative aspect-video w-full bg-[#1C172E]">
              <canvas
                ref={canvasRef}
                width={768}
                height={432}
                onClick={() => setPlaying((p) => !p)}
                className="w-full h-full object-contain cursor-pointer"
              />

              {showCaptions && activeChapter && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 max-w-[90%] bg-black/80 text-white text-xs px-3.5 py-1.5 rounded text-center pointer-events-none">
                  {activeChapter.caption}
                </div>
              )}
            </div>

            {/* Player Controls */}
            <div className="bg-[#1C172E] text-white px-4 py-3 space-y-2 border-t border-white/10">
              <input
                type="range"
                min={0}
                max={doc.durationSec}
                step={0.2}
                value={currentTime}
                onChange={(e) => setCurrentTime(Number(e.target.value))}
                aria-label="Seek training video timeline"
                className="w-full accent-[#B8007E] cursor-pointer h-1.5"
              />

              <div className="flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (currentTime >= doc.durationSec) setCurrentTime(0);
                      setPlaying((p) => !p);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#B8007E] hover:bg-[#990068] font-medium transition-colors"
                  >
                    {playing ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Play</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCurrentTime(0);
                      setPlaying(true);
                    }}
                    className="p-1.5 rounded hover:bg-white/10 text-slate-300 hover:text-white"
                    aria-label="Restart training video"
                    title="Restart"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  <span className="tabular-nums text-slate-300 ml-1">
                    {formatTimecode(currentTime)} / {formatTimecode(doc.durationSec)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCaptions((c) => !c)}
                    className={`px-2 py-1 rounded border text-[11px] flex items-center gap-1 transition-colors ${
                      showCaptions
                        ? 'bg-white/15 border-white/40 text-white'
                        : 'border-white/15 text-slate-400 hover:text-white'
                    }`}
                    aria-label="Toggle captions"
                  >
                    <Captions className="w-3.5 h-3.5" />
                    <span>CC</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : 1))
                    }
                    className="px-2.5 py-1 rounded border border-white/20 hover:bg-white/10 text-[11px] font-mono tabular-nums"
                    title="Playback speed"
                  >
                    {speed}x
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right 4 cols: Chapters + Document Notes */}
          <div className="lg:col-span-4 p-5 flex flex-col justify-between gap-4 bg-white">
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-[#1F1D2B] mb-1">About This Document</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{doc.description}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-[#1F1D2B] mb-2">Training Chapters</h4>
                <div className="space-y-1.5">
                  {doc.chapters.map((ch) => {
                    const isActive = activeChapter?.id === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          setCurrentTime(ch.startSec);
                          setPlaying(true);
                        }}
                        className={`w-full text-left px-3 py-2 rounded border text-xs flex items-center justify-between gap-2 transition-colors ${
                          isActive
                            ? 'bg-[#F8ECF4] border-[#B8007E] text-[#B8007E] font-semibold'
                            : 'bg-[#F7F7F9] border-slate-200 text-[#1F1D2B] hover:border-[#B8007E]/50'
                        }`}
                      >
                        <span className="truncate">{ch.title}</span>
                        <span className="text-[11px] tabular-nums shrink-0 opacity-80">
                          {formatTimecode(ch.startSec)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-[#1F1D2B] mb-1.5">Key Takeaways</h4>
                <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                  {doc.keyTakeaways.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggleComplete(doc.id)}
              className={`w-full py-2.5 px-4 rounded text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                completed
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-[#B8007E] hover:bg-[#990068] text-white'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{completed ? 'Completed (Click to Undo)' : 'Mark Training Complete'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
