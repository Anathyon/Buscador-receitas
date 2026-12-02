import { useCallback, useEffect, useRef, useState } from 'react';

export interface Timer {
  id: number;
  label: string;
  total: number;
  endsAt: number;
  remaining: number;
  done: boolean;
}

/** Avisa o fim do tempo: beep (Web Audio) + vibração, sem depender de arquivos de áudio. */
function alarm() {
  try {
    navigator.vibrate?.([300, 150, 300, 150, 300]);
    const Ctx =
      window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.35, 0.7].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.2, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.25);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.3);
    });
    setTimeout(() => ctx.close(), 1500);
  } catch {
    /* áudio bloqueado: o aviso visual continua */
  }
}

/** Múltiplos cronômetros simultâneos baseados em horário de término (resistem a aba em segundo plano). */
export function useTimers(onFinish?: (timer: Timer) => void) {
  const [timers, setTimers] = useState<Timer[]>([]);
  const seq = useRef(0);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  const timersRef = useRef(timers);
  timersRef.current = timers;
  const active = timers.some((t) => !t.done);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      const now = Date.now();
      const finished: Timer[] = [];
      const next = timersRef.current.map((t) => {
        if (t.done) return t;
        const remaining = Math.max(0, Math.ceil((t.endsAt - now) / 1000));
        if (remaining > 0) return { ...t, remaining };
        const doneTimer = { ...t, remaining: 0, done: true };
        finished.push(doneTimer);
        return doneTimer;
      });
      setTimers(next);
      if (finished.length) {
        alarm();
        finished.forEach((t) => finishRef.current?.(t));
      }
    }, 500);
    return () => clearInterval(id);
  }, [active]);

  const start = useCallback((label: string, seconds: number) => {
    setTimers((prev) => [
      ...prev,
      {
        id: ++seq.current,
        label,
        total: seconds,
        endsAt: Date.now() + seconds * 1000,
        remaining: seconds,
        done: false,
      },
    ]);
  }, []);

  const cancel = useCallback((id: number) => setTimers((prev) => prev.filter((t) => t.id !== id)), []);

  return { timers, start, cancel };
}
