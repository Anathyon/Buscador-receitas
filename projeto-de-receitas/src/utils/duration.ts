export interface DetectedDuration {
  /** texto como aparece no passo, ex.: "10 minutes" */
  label: string;
  seconds: number;
}

const UNIT_SECONDS: Array<[RegExp, number]> = [
  [/^(hours?|hrs?|h|horas?)$/i, 3600],
  [/^(minutes?|mins?|minutos?)$/i, 60],
  [/^(seconds?|secs?|segundos?)$/i, 1],
];

const PATTERN =
  /(\d+(?:[.,]\d+)?)(?:\s*(?:-|–|to|a|até|or|ou|o)\s*(\d+(?:[.,]\d+)?))?\s*(hours?|hrs?|horas?|minutes?|mins?|minutos?|seconds?|secs?|segundos?)\b/gi;

/**
 * Encontra durações ("cook for 10-12 minutes", "1 hora") em um passo da receita.
 * Em intervalos usa o maior valor (mais seguro para o tempo de cozimento).
 */
export function detectDurations(text: string): DetectedDuration[] {
  const found: DetectedDuration[] = [];
  for (const m of text.matchAll(PATTERN)) {
    const value = parseFloat((m[2] ?? m[1]).replace(',', '.'));
    const factor = UNIT_SECONDS.find(([re]) => re.test(m[3]))?.[1];
    if (!factor || !Number.isFinite(value) || value <= 0) continue;
    const seconds = Math.round(value * factor);
    if (seconds > 0 && seconds <= 24 * 3600 && !found.some((f) => f.seconds === seconds)) {
      found.push({ label: m[0], seconds });
    }
  }
  return found;
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
