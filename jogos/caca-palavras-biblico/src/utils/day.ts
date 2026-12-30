/** Contas do modo Diário: o mesmo tabuleiro para todos, no mesmo dia. */

const pad = (n: number) => String(n).padStart(2, '0')

/** Dia local no formato 2026-12-24. */
export const dayKey = (date = new Date()) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

/** Número de dias desde 1970, para escolher o nível e a semente do dia. */
export function dayNumber(key = dayKey()): number {
  const [year, month, day] = key.split('-').map(Number)
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000)
}

/** Gerador previsível: o mesmo dia dá sempre o mesmo tabuleiro. */
export function seeded(seed: number) {
  let state = seed % 2_147_483_647
  if (state <= 0) state += 2_147_483_646
  return () => (state = (state * 16_807) % 2_147_483_647) / 2_147_483_647
}

/** Soma um dia a uma chave 2026-12-24. */
export const nextDay = (key: string) => {
  const [year, month, day] = key.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + 1))
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}
