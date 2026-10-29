// Lógica pura de Catálogo y Ajustes.
import { CONFIRMACIONES_MINIMAS } from '../import/reglas'
import type { Clasificacion, Regla } from '../lib/types'

/**
 * Cuando Tere cambia una regla a mano, es una decisión segura: queda lista
 * para sugerir desde la próxima cartola, sin esperar confirmaciones.
 */
export function reglaEditada(
  prev: Pick<Regla, 'confirmaciones'>,
  d: { clasificacion: Clasificacion; categoria_gasto_id: string | null },
): Pick<Regla, 'clasificacion' | 'categoria_gasto_id' | 'confirmaciones' | 'correcciones' | 'activa'> {
  return {
    clasificacion: d.clasificacion,
    categoria_gasto_id: d.clasificacion === 'itaca' ? d.categoria_gasto_id : null,
    confirmaciones: Math.max(prev.confirmaciones, CONFIRMACIONES_MINIMAS),
    correcciones: 0,
    activa: true,
  }
}

/** Mueve el elemento `i` una posición (−1 arriba, +1 abajo) y devuelve el nuevo orden de ids. */
export function mover<T extends { id: string }>(lista: T[], i: number, dir: -1 | 1): string[] {
  const j = i + dir
  const ids = lista.map((x) => x.id)
  if (j < 0 || j >= ids.length) return ids
  ;[ids[i], ids[j]] = [ids[j], ids[i]]
  return ids
}

/** Edición más usada del catálogo activo ("Edición 01"). */
export function edicionPrincipal(productos: { edicion: string | null; activo: boolean }[]): string | null {
  const c = new Map<string, number>()
  for (const p of productos) if (p.activo && p.edicion) c.set(p.edicion, (c.get(p.edicion) ?? 0) + 1)
  return [...c].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
}
