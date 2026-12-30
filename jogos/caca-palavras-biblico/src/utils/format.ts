/** 95 → "1:35" */
export function formatClock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export const wordCount = (n: number) => `${n} ${n === 1 ? 'palavra' : 'palavras'}`
