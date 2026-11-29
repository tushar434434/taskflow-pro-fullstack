import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Timer } from 'lucide-react';
import { playNotificationChime } from '../utils/soundUtils';

const MODES = {
  focus: { label: 'Focus', minutes: 25 },
  short: { label: 'Short Break', minutes: 5 },
  long: { label: 'Long Break', minutes: 15 },
};

export default function PomodoroTimer({ soundEnabled }) {
  const [mode, setMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(MODES.focus.minutes * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (soundEnabled) playNotificationChime('timer');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, soundEnabled]);

  const switchMode = (newMode) => {
    setMode(newMode);
    setRunning(false);
    setSecondsLeft(MODES[newMode].minutes * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5">
      <Timer className="w-4 h-4 text-indigo-400 shrink-0" />
      <div className="flex items-center gap-1">
        {Object.entries(MODES).map(([key, cfg]) => (
          <button
            key={key}
            onClick={() => switchMode(key)}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition ${
              mode === key
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {cfg.minutes}m
          </button>
        ))}
      </div>
      <span className="font-mono text-sm font-bold text-slate-100 w-12 text-center">
        {mins}:{secs}
      </span>
      <button
        onClick={() => setRunning(!running)}
        className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
        title={running ? 'Pause' : 'Start Focus Timer'}
      >
        {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
      </button>
      <button
        onClick={() => switchMode(mode)}
        className="p-1 rounded-lg text-slate-400 hover:text-slate-200"
        title="Reset timer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
